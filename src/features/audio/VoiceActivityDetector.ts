import { calculateRMS, normalizeRMS } from "@/utils/audio";
import type { AudioLevelSnapshot, VADConfig } from "@/types/audio";

export interface VoiceActivityDetectorCallbacks {
  onLevelChange?: (snapshot: AudioLevelSnapshot) => void;
  onSpeechStart?: () => void;
  onSpeechEnd?: () => void;
}

const DEFAULT_CONFIG: VADConfig = {
  threshold: 0.018,
  silenceDurationMs: 800,
  fftSize: 2048,
};

export class VoiceActivityDetector {
  private config: VADConfig;
  private callbacks: VoiceActivityDetectorCallbacks;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private stream: MediaStream | null = null;
  private animationFrameId: number | null = null;
  private isMonitoring = false;
  private isSpeaking = false;
  private silenceStartedAt: number | null = null;

  constructor(
    callbacks: VoiceActivityDetectorCallbacks,
    config: Partial<VADConfig> = {},
  ) {
    this.callbacks = callbacks;
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  get threshold(): number {
    return this.config.threshold;
  }

  setThreshold(value: number): void {
    this.config.threshold = value;
  }

  async start(stream: MediaStream): Promise<void> {
    this.stop();
    this.stream = stream;
    this.audioContext = new AudioContext();
    await this.audioContext.resume();

    this.analyser = this.audioContext.createAnalyser();
    this.analyser.fftSize = this.config.fftSize;
    this.analyser.smoothingTimeConstant = 0.8;

    this.source = this.audioContext.createMediaStreamSource(stream);
    this.source.connect(this.analyser);

    this.isMonitoring = true;
    this.isSpeaking = false;
    this.silenceStartedAt = null;
    this.monitor();
  }

  stop(): void {
    this.isMonitoring = false;

    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    this.source?.disconnect();
    this.source = null;
    this.analyser = null;

    if (this.audioContext && this.audioContext.state !== "closed") {
      void this.audioContext.close();
    }
    this.audioContext = null;
    this.stream = null;
    this.isSpeaking = false;
    this.silenceStartedAt = null;
  }

  private monitor = (): void => {
    if (!this.isMonitoring || !this.analyser) return;

    const buffer = new Float32Array(this.analyser.fftSize);
    this.analyser.getFloatTimeDomainData(buffer);

    const rms = calculateRMS(buffer);
    const normalized = normalizeRMS(rms);
    const speech = rms > this.config.threshold;

    this.callbacks.onLevelChange?.({
      rms,
      normalized,
      isSpeech: speech,
    });

    const now = performance.now();

    if (speech) {
      this.silenceStartedAt = null;
      if (!this.isSpeaking) {
        this.isSpeaking = true;
        this.callbacks.onSpeechStart?.();
      }
    } else if (this.isSpeaking) {
      if (this.silenceStartedAt === null) {
        this.silenceStartedAt = now;
      } else if (now - this.silenceStartedAt >= this.config.silenceDurationMs) {
        this.isSpeaking = false;
        this.silenceStartedAt = null;
        this.callbacks.onSpeechEnd?.();
      }
    }

    this.animationFrameId = requestAnimationFrame(this.monitor);
  };
}
