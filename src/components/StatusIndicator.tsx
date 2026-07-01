"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Loader2, Mic, Radio } from "lucide-react";
import { memo } from "react";

import type { RecorderState } from "@/types/audio";
import { cn } from "@/lib/utils";

const STATE_COPY: Record<
  RecorderState,
  { label: string; description: string }
> = {
  idle: {
    label: "Ready",
    description: "Tap the microphone to begin",
  },
  listening: {
    label: "Listening",
    description: "Waiting for your voice",
  },
  voice_detected: {
    label: "Voice Detected",
    description: "Recording your speech",
  },
  processing: {
    label: "Processing",
    description: "Sending audio to AI",
  },
  completed: {
    label: "Completed",
    description: "Keywords extracted successfully",
  },
  error: {
    label: "Error",
    description: "Something went wrong",
  },
};

interface StatusIndicatorProps {
  state: RecorderState;
}

function StatusIndicatorComponent({ state }: StatusIndicatorProps) {
  const copy = STATE_COPY[state];

  return (
    <div
      className="flex items-center gap-3 rounded-2xl border border-slate-700/80 bg-slate-900/50 px-4 py-3"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={state}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className={cn(
            "flex size-10 items-center justify-center rounded-xl",
            state === "error" && "bg-red-500/15 text-red-400",
            state === "completed" && "bg-emerald-500/15 text-emerald-400",
            (state === "listening" || state === "voice_detected") &&
              "bg-blue-500/15 text-blue-300",
            state === "processing" && "bg-blue-500/15 text-blue-300",
            state === "idle" && "bg-slate-800 text-slate-400",
          )}
        >
          {state === "error" && <AlertCircle className="size-5" aria-hidden />}
          {state === "completed" && (
            <CheckCircle2 className="size-5" aria-hidden />
          )}
          {state === "processing" && (
            <Loader2 className="size-5 animate-spin" aria-hidden />
          )}
          {state === "listening" && <Mic className="size-5" aria-hidden />}
          {state === "voice_detected" && (
            <Radio className="size-5 animate-pulse" aria-hidden />
          )}
          {state === "idle" && <Mic className="size-5" aria-hidden />}
        </motion.span>
      </AnimatePresence>

      <div>
        <p className="text-sm font-medium text-white">{copy.label}</p>
        <p className="text-xs text-slate-400">{copy.description}</p>
      </div>
    </div>
  );
}

export const StatusIndicator = memo(StatusIndicatorComponent);
