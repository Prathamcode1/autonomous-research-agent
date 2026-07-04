import { format } from "date-fns";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Download, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { ResearchResult } from "@workspace/api-client-react";

interface ResearchReportProps {
  result: ResearchResult;
}

export function ResearchReport({ result }: ResearchReportProps) {
  const downloadMarkdown = () => {
    const blob = new Blob([result.markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${result.query.replace(/[^a-z0-9]/gi, '_').toLowerCase()}-research.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pt-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-foreground mb-2 leading-tight">
            {result.query}
          </h1>
          <p className="text-sm text-muted-foreground font-mono">
            Synthesized on {format(new Date(result.createdAt), "MMMM d, yyyy 'at' h:mm a")}
          </p>
        </div>
        <Button onClick={downloadMarkdown} className="shrink-0 gap-2 font-mono uppercase tracking-wider text-xs">
          <Download className="w-4 h-4" />
          Download Summary
        </Button>
      </div>

      <div className="bg-card border border-card-border rounded-lg overflow-hidden shadow-sm">
        <div className="p-8 sm:p-12 prose prose-stone prose-orange max-w-none prose-headings:font-serif prose-h1:text-3xl prose-h2:text-2xl prose-h3:text-xl prose-a:text-primary hover:prose-a:text-primary/80">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {result.markdown}
          </ReactMarkdown>
        </div>
      </div>

      {result.sources.length > 0 && (
        <div className="mt-12">
          <h3 className="text-xl font-serif font-bold mb-6 flex items-center gap-2">
            <span className="w-2 h-2 bg-primary inline-block"></span>
            Sources Referenced
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {result.sources.map((source: { title: string; url: string }, idx: number) => (
              <a 
                key={idx} 
                href={source.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="block group"
              >
                <Card className="h-full transition-colors hover:border-primary/50 hover:bg-accent/50 group-hover:shadow-md">
                  <CardHeader className="py-4">
                    <CardTitle className="text-base flex items-start gap-2">
                      <ExternalLink className="w-4 h-4 mt-1 text-primary shrink-0 opacity-50 group-hover:opacity-100 transition-opacity" />
                      <span className="line-clamp-2 leading-snug">{source.title}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0 pb-4">
                    <p className="text-xs text-muted-foreground truncate font-mono">{source.url}</p>
                  </CardContent>
                </Card>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
