export type RecorderState =
  | "idle"
  | "listening"
  | "voice_detected"
  | "processing"
  | "completed"
  | "error";

export type TimelineStepId =
  | "listening"
  | "voice_detected"
  | "uploading"
  | "ai_processing"
  | "keywords_generated"
  | "speaking_results";

export interface TimelineStep {
  id: TimelineStepId;
  label: string;
}

export interface VADConfig {
  threshold: number;
  silenceDurationMs: number;
  fftSize: number;
}

export interface AudioLevelSnapshot {
  rms: number;
  normalized: number;
  isSpeech: boolean;
}
