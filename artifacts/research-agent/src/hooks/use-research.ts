import { useState, useCallback, useRef } from "react";
import type { ResearchResult } from "@workspace/api-client-react";

export type ResearchStatus = 
  | { type: "idle" }
  | { type: "streaming", message: string }
  | { type: "success", result: ResearchResult }
  | { type: "error", error: string };

export function useResearch() {
  const [status, setStatus] = useState<ResearchStatus>({ type: "idle" });
  const abortControllerRef = useRef<AbortController | null>(null);

  const startResearch = useCallback(async (query: string) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    setStatus({ type: "streaming", message: "Initializing research..." });

    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
        signal: abortController.signal,
      });

      if (!response.ok) {
        throw new Error(`Failed to start research: ${response.statusText}`);
      }

      if (!response.body) {
        throw new Error("No response body");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        
        const lines = buffer.split("\n");
        buffer = lines.pop() || ""; // Keep the last incomplete line in the buffer

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const dataStr = line.slice(6).trim();
            if (!dataStr) continue;
            
            try {
              const data = JSON.parse(dataStr);
              if (typeof data.status === "string") {
                setStatus({ type: "streaming", message: data.status });
              } else if (data.result) {
                setStatus({ type: "success", result: data.result });
                return; // We are done!
              } else if (typeof data.error === "string") {
                setStatus({ type: "error", error: data.error });
                return;
              }
            } catch (err) {
              console.error("Failed to parse SSE message:", line, err);
            }
          }
        }
      }

      // If we exit the loop without a result, something went wrong with the stream
      setStatus((current) => {
        if (current.type === "success") return current;
        return { type: "error", error: "Stream ended unexpectedly before result arrived." };
      });
      
    } catch (err: any) {
      if (err.name === "AbortError") {
        setStatus({ type: "idle" });
      } else {
        setStatus({ type: "error", error: err.message || "An error occurred" });
      }
    }
  }, []);

  const reset = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setStatus({ type: "idle" });
  }, []);

  return {
    status,
    startResearch,
    reset
  };
}
