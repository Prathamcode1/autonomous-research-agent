import { pgTable, serial, text, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const researchSearchesTable = pgTable("research_searches", {
  id: serial("id").primaryKey(),
  query: text("query").notNull(),
  markdown: text("markdown").notNull(),
  sources: jsonb("sources").notNull().$type<{ title: string; url: string }[]>(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertResearchSearchSchema = createInsertSchema(researchSearchesTable).omit({
  id: true,
  createdAt: true,
});
export type InsertResearchSearch = z.infer<typeof insertResearchSearchSchema>;
export type ResearchSearch = typeof researchSearchesTable.$inferSelect;
