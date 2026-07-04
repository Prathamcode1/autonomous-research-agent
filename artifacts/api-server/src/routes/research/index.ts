import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, researchSearchesTable } from "@workspace/db";
import {
  StartResearchBody,
  GetResearchHistoryItemParams,
  DeleteResearchHistoryItemParams,
  ListResearchHistoryResponseItem,
  GetResearchHistoryItemResponse,
} from "@workspace/api-zod";
import { genAI, GEMINI_MODEL } from "../../lib/gemini";
import { tavilyClient } from "../../lib/tavily";

const router: IRouter = Router();

interface SseSource {
  title: string;
  url: string;
}

function sendEvent(res: import("express").Response, event: Record<string, unknown>): void {
  res.write(`data: ${JSON.stringify(event)}\n\n`);
}

function buildSynthesisPrompt(query: string, sources: { title: string; url: string; content: string }[]): string {
  const sourceBlocks = sources
    .map(
      (s, i) =>
        `Source ${i + 1}: ${s.title}\nURL: ${s.url}\nContent:\n${s.content.slice(0, 6000)}`,
    )
    .join("\n\n---\n\n");

  return `You are an autonomous research agent. A user asked you to research the following topic:

"${query}"

Below are live web search results gathered for this topic. Read them carefully, remove duplicate or irrelevant information, and reason over what remains.

${sourceBlocks}

Produce a well-structured research summary in GitHub-flavored Markdown with EXACTLY these sections, using "##" headings in this order:
## Key Points
## Important Findings
## Actionable Insights
## References

Rules:
- "Key Points" is a concise bulleted list of the most important takeaways.
- "Important Findings" goes deeper — explain findings, context, and nuance in prose or sub-bullets.
- "Actionable Insights" gives concrete, practical next steps or recommendations the user can act on. If nothing actionable applies, say so briefly.
- "References" is a bulleted list of clean clickable markdown links in the form [Source Title](URL) for every source you actually used. Only include sources from the list above — never invent URLs.
- Do not fabricate facts. Base everything strictly on the provided source content.
- Do not include any text before "## Key Points" or after the references list.`;
}

router.post("/research", async (req, res): Promise<void> => {
  const parsed = StartResearchBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { query } = parsed.data;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  try {
    sendEvent(res, { status: "Initializing agent..." });

    sendEvent(res, { status: "Querying Tavily AI search..." });
    const searchResponse = await tavilyClient.search(query, {
      maxResults: 5,
      includeRawContent: "text",
    });

    sendEvent(res, { status: "Extracting and de-duplicating source content..." });
    const seenUrls = new Set<string>();
    const cleanedSources: { title: string; url: string; content: string }[] = [];
    for (const result of searchResponse.results ?? []) {
      const url = result.url;
      if (!url || seenUrls.has(url)) continue;
      const content = (result.rawContent as string | undefined) ?? result.content ?? "";
      if (!content.trim()) continue;
      seenUrls.add(url);
      cleanedSources.push({
        title: result.title || url,
        url,
        content,
      });
    }

    if (cleanedSources.length === 0) {
      sendEvent(res, { error: "No usable web results were found for this query. Try rephrasing it." });
      res.end();
      return;
    }

    sendEvent(res, { status: `Structuring markdown with ${GEMINI_MODEL}...` });
    const prompt = buildSynthesisPrompt(query, cleanedSources);
    const generation = await genAI.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
    });
    const markdown = generation.text?.trim();

    if (!markdown) {
      sendEvent(res, { error: "The AI model did not return a summary. Please try again." });
      res.end();
      return;
    }

    sendEvent(res, { status: "Saving results..." });
    const sources: SseSource[] = cleanedSources.map((s) => ({ title: s.title, url: s.url }));
    const [saved] = await db
      .insert(researchSearchesTable)
      .values({ query, markdown, sources })
      .returning();

    if (!saved) {
      sendEvent(res, { error: "Failed to save the research result." });
      res.end();
      return;
    }

    const result = GetResearchHistoryItemResponse.parse({
      id: saved.id,
      query: saved.query,
      markdown: saved.markdown,
      sources: saved.sources,
      createdAt: saved.createdAt,
    });

    sendEvent(res, { status: "Done." });
    sendEvent(res, { result });
    res.end();
  } catch (error) {
    req.log.error({ error }, "Research pipeline failed");
    sendEvent(res, {
      error: error instanceof Error ? error.message : "The research agent encountered an unexpected error.",
    });
    res.end();
  }
});

router.get("/research/history", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(researchSearchesTable)
    .orderBy(desc(researchSearchesTable.createdAt));

  const summaries = rows.map((r) => ({ id: r.id, query: r.query, createdAt: r.createdAt }));
  res.json(ListResearchHistoryResponseItem.array().parse(summaries));
});

router.get("/research/history/:id", async (req, res): Promise<void> => {
  const params = GetResearchHistoryItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .select()
    .from(researchSearchesTable)
    .where(eq(researchSearchesTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "Research run not found" });
    return;
  }

  res.json(GetResearchHistoryItemResponse.parse(row));
});

router.delete("/research/history/:id", async (req, res): Promise<void> => {
  const params = DeleteResearchHistoryItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .delete(researchSearchesTable)
    .where(eq(researchSearchesTable.id, params.data.id))
    .returning();

  if (!row) {
    res.status(404).json({ error: "Research run not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
