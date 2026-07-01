"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { cancelSpeech, speakKeywords } from "@/features/audio/speech";
import { AudioRecorder } from "@/features/audio/AudioRecorder";
import { VoiceActivityDetector } from "@/features/audio/VoiceActivityDetector";
import { analyzeAudio } from "@/actions/analyzeAudio";
import type { AudioLevelSnapshot, RecorderState, TimelineStepId } from "@/types/audio";
import type { AnalyzeResponse } from "@/types/analysis";

interface UseRecorderOptions {
  threshold?: number;
  onError?: (message: string) => void;
}

interface UseRecorderReturn {
  state: RecorderState;
  level: number;
  isSpeech: boolean;
  activeTimelineStep: TimelineStepId | null;
  completedTimelineSteps: TimelineStepId[];
  result: AnalyzeResponse | null;
  threshold: number;
  setThreshold: (value: number) => void;
  start: () => Promise<void>;
  stop: () => void;
  reset: () => void;
}

const INITIAL_TIMELINE: TimelineStepId[] = [
  "listening",
  "voice_detected",
  "uploading",
  "ai_processing",
  "keywords_generated",
  "speaking_results",
];

export function useRecorder({
  threshold: initialThreshold = 0.018,
  onError,
}: UseRecorderOptions = {}): UseRecorderReturn {
  const [state, setState] = useState<RecorderState>("idle");
  const [level, setLevel] = useState(0);
  const [isSpeech, setIsSpeech] = useState(false);
  const [threshold, setThresholdState] = useState(initialThreshold);
  const [activeTimelineStep, setActiveTimelineStep] =
    useState<TimelineStepId | null>(null);
  const [completedTimelineSteps, setCompletedTimelineSteps] = useState<
    TimelineStepId[]
  >([]);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const vadRef = useRef<VoiceActivityDetector | null>(null);
  const recorderRef = useRef<AudioRecorder | null>(null);
  const processingRef = useRef(false);

  const markStep = useCallback((step: TimelineStepId) => {
    setActiveTimelineStep(step);
    setCompletedTimelineSteps((prev) =>
      prev.includes(step) ? prev : [...prev, step],
    );
  }, []);

  const releaseStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  const cleanup = useCallback(() => {
    vadRef.current?.stop();
    vadRef.current = null;
    recorderRef.current?.release();
    recorderRef.current = null;
    releaseStream();
    cancelSpeech();
  }, [releaseStream]);

  const handleError = useCallback(
    (message: string) => {
      setState("error");
      onError?.(message);
      cleanup();
    },
    [cleanup, onError],
  );

  const processRecording = useCallback(
    async (blob: Blob) => {
      if (processingRef.current) return;
      processingRef.current = true;

      try {
        markStep("uploading");
        setState("processing");

        markStep("ai_processing");
        const analysis = await analyzeAudio(blob);

        setResult(analysis);
        markStep("keywords_generated");
        setState("completed");

        markStep("speaking_results");
        await speakKeywords(analysis.keywords);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to process audio";
        handleError(message);
      } finally {
        processingRef.current = false;
        vadRef.current?.stop();
        releaseStream();
      }
    },
    [handleError, markStep, releaseStream],
  );

  const start = useCallback(async () => {
    if (state === "listening" || state === "voice_detected") return;

    try {
      cleanup();
      setResult(null);
      setCompletedTimelineSteps([]);
      setActiveTimelineStep(null);
      processingRef.current = false;

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Microphone is not supported in this browser");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      streamRef.current = stream;
      recorderRef.current = new AudioRecorder();

      const vad = new VoiceActivityDetector(
        {
          onLevelChange: (snapshot: AudioLevelSnapshot) => {
            setLevel(snapshot.normalized);
            setIsSpeech(snapshot.isSpeech);
          },
          onSpeechStart: () => {
            if (!streamRef.current || !recorderRef.current) return;
            if (recorderRef.current.isRecording()) return;

            markStep("voice_detected");
            setState("voice_detected");
            recorderRef.current.start(streamRef.current);
          },
          onSpeechEnd: () => {
            void (async () => {
              vadRef.current?.stop();

              const blob = await recorderRef.current?.stop();
              if (!blob) {
                handleError("No speech captured. Try speaking louder.");
                return;
              }

              await processRecording(blob);
            })();
          },
        },
        { threshold },
      );

      vadRef.current = vad;
      await vad.start(stream);

      markStep("listening");
      setState("listening");
    } catch (error) {
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        handleError("Microphone permission denied");
        return;
      }

      if (error instanceof DOMException && error.name === "NotFoundError") {
        handleError("No microphone found on this device");
        return;
      }

      const message =
        error instanceof Error ? error.message : "Could not access microphone";
      handleError(message);
    }
  }, [
    cleanup,
    handleError,
    markStep,
    processRecording,
    state,
    threshold,
  ]);

  const stop = useCallback(() => {
    cleanup();
    setState("idle");
    setLevel(0);
    setIsSpeech(false);
    setActiveTimelineStep(null);
  }, [cleanup]);

  const reset = useCallback(() => {
    stop();
    setResult(null);
    setCompletedTimelineSteps([]);
    setActiveTimelineStep(null);
  }, [stop]);

  const setThreshold = useCallback((value: number) => {
    setThresholdState(value);
    vadRef.current?.setThreshold(value);
  }, []);

  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  return {
    state,
    level,
    isSpeech,
    activeTimelineStep,
    completedTimelineSteps:
      state === "completed"
        ? INITIAL_TIMELINE
        : completedTimelineSteps,
    result,
    threshold,
    setThreshold,
    start,
    stop,
    reset,
  };
}
