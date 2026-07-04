import { Link, useLocation } from "wouter";
import { Search, History, Zap } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row bg-background">
      {/* Sidebar */}
      <aside className="w-full md:w-64 border-r border-border bg-card flex flex-col shrink-0">
        <div className="p-6">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-primary transition-opacity hover:opacity-80">
            <Zap className="w-6 h-6" fill="currentColor" />
            <span>Agent</span>
          </Link>
          <p className="mt-2 text-xs text-muted-foreground uppercase tracking-widest font-mono">Autonomous Research</p>
        </div>
        
        <nav className="flex-1 px-4 py-2 space-y-2">
          <Link href="/">
            <div className={`flex items-center gap-3 px-4 py-3 rounded-md transition-colors cursor-pointer ${location === "/" ? "bg-primary text-primary-foreground font-medium" : "hover:bg-accent text-foreground"}`}>
              <Search className="w-4 h-4" />
              <span>New Research</span>
            </div>
          </Link>
          <Link href="/history">
            <div className={`flex items-center gap-3 px-4 py-3 rounded-md transition-colors cursor-pointer ${location.startsWith("/history") ? "bg-primary text-primary-foreground font-medium" : "hover:bg-accent text-foreground"}`}>
              <History className="w-4 h-4" />
              <span>Past Runs</span>
            </div>
          </Link>
        </nav>
        
        <div className="p-6 border-t border-border mt-auto">
          <div className="text-xs text-muted-foreground">
            Replit Agent · Synthesis Engine v1
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {children}
      </main>
    </div>
  );
}
