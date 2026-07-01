import type { AnalyzeErrorResponse, AnalyzeResponse } from "@/types/analysis";

export async function analyzeAudio(blob: Blob): Promise<AnalyzeResponse> {
  const formData = new FormData();
  formData.append("audio", blob, "recording.webm");

  const response = await fetch("/api/audio/analyze", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    let message = "Failed to analyze audio";

    try {
      const errorBody = (await response.json()) as AnalyzeErrorResponse;
      message = errorBody.message ?? message;
    } catch {
      // Keep default message when response is not JSON.
    }

    throw new Error(message);
  }

  return (await response.json()) as AnalyzeResponse;
}
