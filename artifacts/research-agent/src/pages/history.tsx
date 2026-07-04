import { Link } from "wouter";
import { format } from "date-fns";
import { Search, FileText, Trash2, Loader2, ArrowRight } from "lucide-react";
import { useListResearchHistory, useDeleteResearchHistoryItem, getListResearchHistoryQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function History() {
  const { data: runs, isLoading, isError } = useListResearchHistory();
  const deleteRun = useDeleteResearchHistoryItem();
  const queryClient = useQueryClient();

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    deleteRun.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListResearchHistoryQueryKey() });
        }
      }
    );
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 sm:p-12">
      <div className="max-w-4xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl font-serif font-bold text-foreground mb-2">Past Reports</h1>
          <p className="text-muted-foreground">Archive of your previously generated research runs.</p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        ) : isError ? (
          <div className="p-8 text-center bg-destructive/10 border border-destructive/20 rounded-md text-destructive">
            Failed to load research history.
          </div>
        ) : runs?.length === 0 ? (
          <div className="p-16 text-center border border-dashed border-border rounded-lg bg-card">
            <Search className="w-12 h-12 text-muted mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No research yet</h3>
            <p className="text-muted-foreground mb-6">Start a new query to generate your first report.</p>
            <Link href="/">
              <Button>Start Research</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {runs?.map((run) => (
              <Link key={run.id} href={`/history/${run.id}`}>
                <Card className="group cursor-pointer hover:border-primary/50 transition-colors bg-card hover:bg-accent/30 overflow-hidden">
                  <CardContent className="p-6 flex items-center justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-1">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-serif font-semibold text-foreground truncate pr-4 group-hover:text-primary transition-colors">
                          {run.query}
                        </h3>
                        <p className="text-sm font-mono text-muted-foreground mt-1">
                          {format(new Date(run.createdAt), "MMM d, yyyy · h:mm a")}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => handleDelete(run.id, e)}
                        disabled={deleteRun.isPending}
                      >
                        {deleteRun.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      </Button>
                      <div className="w-10 h-10 flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors">
                        <ArrowRight className="w-5 h-5" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
