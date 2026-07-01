export interface AnalyzeResponse {
  transcript: string;
  keywords: string[];
}

export interface AnalyzeErrorResponse {
  message: string;
  code?: string;
}
