import type { AnalyzeResult } from "./schema";

export interface AnalyzeResponse extends AnalyzeResult {
  rateLimitRemaining?: number;
  error?: string;
}

export async function analyzeMessage(message: string): Promise<AnalyzeResponse> {
  const res = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });
  const data = (await res.json()) as AnalyzeResponse;
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}
