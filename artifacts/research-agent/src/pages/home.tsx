import { useState } from "react";
import { ArrowRight, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useResearch } from "@/hooks/use-research";
import { ResearchReport } from "@/components/research-report";

export default function Home() {
  const [query, setQuery] = useState("");
  const { status, startResearch, reset } = useResearch();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || status.type === "streaming") return;
    startResearch(query.trim());
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto">
      {status.type === "idle" && (
        <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12 animate-in fade-in zoom-in-95 duration-500">
          <div className="w-full max-w-2xl text-center space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl sm:text-6xl font-serif font-bold tracking-tight text-foreground">
                Synthesize the Web
              </h1>
              <p className="text-lg text-muted-foreground font-sans max-w-xl mx-auto">
                Ask a complex question. The agent will read multiple sources and compile a structured report in real time.
              </p>
            </div>
            
            <form onSubmit={handleSubmit} className="relative mt-8 max-w-xl mx-auto group">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary/30 to-primary/10 rounded-lg blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
              <div className="relative flex items-center bg-card rounded-md border-2 border-primary/20 shadow-sm focus-within:border-primary focus-within:shadow-md transition-all overflow-hidden">
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. Latest developments in solid state batteries..."
                  className="border-0 shadow-none focus-visible:ring-0 text-lg h-14 rounded-none bg-transparent placeholder:text-muted-foreground/60"
                  autoFocus
                />
                <Button 
                  type="submit" 
                  size="icon"
                  className="mr-2 h-10 w-10 shrink-0" 
                  disabled={!query.trim()}
                >
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {status.type === "streaming" && (
        <div className="flex-1 flex flex-col items-center justify-center p-6">
          <div className="w-full max-w-lg space-y-12 text-center animate-in fade-in duration-500">
            <div className="relative">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-32 h-32 rounded-full border-2 border-primary/20 animate-[spin_3s_linear_infinite]" />
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-24 h-24 rounded-full border-2 border-t-primary border-r-transparent border-b-primary/40 border-l-transparent animate-[spin_1.5s_ease-in-out_infinite_reverse]" />
              </div>
              <div className="h-32 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-primary animate-pulse" />
              </div>
            </div>
            
            <div className="space-y-4">
              <h2 className="text-2xl font-serif font-semibold text-foreground">
                Agent is working
              </h2>
              <div className="h-10 bg-accent/50 rounded-md border border-border inline-flex items-center px-6">
                <span className="font-mono text-sm tracking-tight text-muted-foreground animate-pulse">
                  &gt; {status.message}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {status.type === "error" && (
        <div className="flex-1 flex flex-col items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="w-full max-w-md bg-destructive/10 border border-destructive/20 p-8 rounded-lg text-center space-y-6">
            <div className="w-12 h-12 bg-destructive/20 text-destructive rounded-full flex items-center justify-center mx-auto">
              <RefreshCw className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-destructive mb-2">Research Failed</h3>
              <p className="text-muted-foreground">{status.error}</p>
            </div>
            <Button onClick={reset} variant="outline" className="w-full">
              Try Again
            </Button>
          </div>
        </div>
      )}

      {status.type === "success" && (
        <div className="flex-1 overflow-y-auto p-4 sm:p-8">
          <div className="max-w-4xl mx-auto mb-6 flex justify-between items-center">
            <Button variant="ghost" onClick={reset} className="font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground">
              ← New Research
            </Button>
          </div>
          <ResearchReport result={status.result} />
        </div>
      )}
    </div>
  );
}
