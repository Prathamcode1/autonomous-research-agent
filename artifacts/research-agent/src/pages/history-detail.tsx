import { useRoute, Link } from "wouter";
import { Loader2, ArrowLeft, Trash2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useGetResearchHistoryItem, 
  getGetResearchHistoryItemQueryKey,
  useDeleteResearchHistoryItem,
  getListResearchHistoryQueryKey
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { ResearchReport } from "@/components/research-report";

export default function HistoryDetail() {
  const [, params] = useRoute("/history/:id");
  const id = params?.id ? parseInt(params.id, 10) : null;
  const queryClient = useQueryClient();

  const { data: report, isLoading, isError } = useGetResearchHistoryItem(
    id as number,
    { 
      query: { 
        enabled: !!id, 
        queryKey: id ? getGetResearchHistoryItemQueryKey(id) : ["unknown"] 
      } 
    }
  );

  const deleteRun = useDeleteResearchHistoryItem();

  const handleDelete = () => {
    if (!id) return;
    deleteRun.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListResearchHistoryQueryKey() });
          window.location.href = "/history"; // Force navigation back
        }
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-muted-foreground">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="font-mono text-sm tracking-wider uppercase">Loading Archive...</p>
        </div>
      </div>
    );
  }

  if (isError || !report) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md text-center space-y-6">
          <h2 className="text-2xl font-bold text-destructive">Report Not Found</h2>
          <p className="text-muted-foreground">This research run may have been deleted or does not exist.</p>
          <Link href="/history">
            <Button variant="outline">Return to History</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-8">
      <div className="max-w-4xl mx-auto mb-6 flex justify-between items-center animate-in fade-in duration-500">
        <Link href="/history">
          <Button variant="ghost" className="font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Archive
          </Button>
        </Link>
        <Button 
          variant="ghost" 
          onClick={handleDelete}
          disabled={deleteRun.isPending}
          className="text-destructive hover:text-destructive hover:bg-destructive/10 gap-2 font-mono text-xs uppercase"
        >
          {deleteRun.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
          Delete
        </Button>
      </div>
      
      <ResearchReport result={report} />
    </div>
  );
}
