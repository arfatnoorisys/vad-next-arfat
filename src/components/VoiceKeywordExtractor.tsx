"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useCallback } from "react";
import { toast } from "sonner";

import { AudioVisualizer } from "@/components/AudioVisualizer";
import { KeywordChip } from "@/components/KeywordChip";
import { MicButton } from "@/components/MicButton";
import { StatusIndicator } from "@/components/StatusIndicator";
import { Timeline } from "@/components/Timeline";
import { TranscriptCard } from "@/components/TranscriptCard";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useRecorder } from "@/hooks/useRecorder";
import type { RecorderState } from "@/types/audio";

function AnimatedMicIcon() {
  return (
    <motion.div
      className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-blue-400/30 bg-blue-500/10 text-blue-300"
      initial={false}
      animate={{ y: [0, -4, 0] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      aria-hidden
    >
      <motion.span
        initial={false}
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      >
        <Sparkles className="size-7" strokeWidth={1.75} />
      </motion.span>
    </motion.div>
  );
}

export function VoiceKeywordExtractor() {
  const handleError = useCallback((message: string) => {
    toast.error(message);
  }, []);

  const {
    state,
    level,
    isSpeech,
    activeTimelineStep,
    completedTimelineSteps,
    result,
    threshold,
    setThreshold,
    start,
    stop,
    reset,
  } = useRecorder({ onError: handleError });

  const isActive =
    state === "listening" || state === "voice_detected" || state === "processing";

  const handleMicPress = useCallback(async () => {
    if (state === "completed" || state === "error") {
      reset();
      await start();
      return;
    }

    if (state === "idle") {
      await start();
    }
  }, [reset, start, state]);

  const showTimeline = state !== "idle";
  const showKeywords = Boolean(result?.keywords.length);
  const isProcessing = state === "processing";

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10 md:py-14">
      <Card className="overflow-hidden border-slate-700/80 bg-[#1E293B] py-0 shadow-[0_24px_80px_rgba(15,23,42,0.55)]">
        <CardHeader className="space-y-5 px-6 pt-8 pb-2 text-center sm:px-8">
          <AnimatedMicIcon />
          <div className="space-y-2">
            <CardTitle className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              AI Voice Keyword Extractor
            </CardTitle>
            <CardDescription className="mx-auto max-w-md text-base text-slate-400">
              Speak naturally. Only speech is detected. AI extracts important
              keywords instantly.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-8 px-6 pb-8 sm:px-8">
          <StatusIndicator state={state} />

          <AudioVisualizer
            level={level}
            isActive={isActive}
            isSpeech={isSpeech}
          />

          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <label htmlFor="vad-threshold">Sensitivity</label>
              <span>{Math.round(threshold * 1000) / 1000}</span>
            </div>
            <input
              id="vad-threshold"
              type="range"
              min={0.005}
              max={0.06}
              step={0.001}
              value={threshold}
              onChange={(event) => setThreshold(Number(event.target.value))}
              disabled={state === "processing"}
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-800 accent-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Voice detection sensitivity"
            />
          </div>

          <div className="flex flex-col items-center gap-4">
            <MicButton
              state={state}
              onPress={() => void handleMicPress()}
              onStop={stop}
              disabled={state === "processing"}
            />
            <p className="text-center text-xs text-slate-500">
              {getMicHint(state)}
            </p>
          </div>

          {showTimeline && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
            >
              <Timeline
                activeStep={activeTimelineStep}
                completedSteps={completedTimelineSteps}
              />
            </motion.div>
          )}

          <TranscriptCard
            transcript={result?.transcript ?? null}
            isLoading={isProcessing}
          />

          {showKeywords && (
            <motion.section
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
              aria-label="Extracted keywords"
              className="space-y-4"
            >
              <h2 className="text-sm font-medium text-white">Keywords</h2>
              <div className="flex flex-wrap gap-3">
                {result?.keywords.map((keyword, index) => (
                  <KeywordChip key={keyword} keyword={keyword} index={index} />
                ))}
              </div>
            </motion.section>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function getMicHint(state: RecorderState): string {
  switch (state) {
    case "idle":
      return "Press to enable your microphone and start listening.";
    case "listening":
      return "Speak clearly. Recording starts when voice is detected.";
    case "voice_detected":
      return "Keep talking or pause briefly to finish this chunk.";
    case "processing":
      return "Hold on while Groq transcribes and extracts keywords.";
    case "completed":
      return "Press again to capture another phrase.";
    case "error":
      return "Press to try again.";
    default:
      return "";
  }
}
