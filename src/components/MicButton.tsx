"use client";

import { motion } from "framer-motion";
import { AlertCircle, Check, Loader2, Mic, Square } from "lucide-react";
import { memo } from "react";

import type { RecorderState } from "@/types/audio";
import { cn } from "@/lib/utils";

interface MicButtonProps {
  state: RecorderState;
  onPress: () => void;
  onStop?: () => void;
  disabled?: boolean;
}

function MicButtonComponent({
  state,
  onPress,
  onStop,
  disabled = false,
}: MicButtonProps) {
  const isListening = state === "listening" || state === "voice_detected";
  const isProcessing = state === "processing";
  const isCompleted = state === "completed";
  const isError = state === "error";

  const handleClick = () => {
    if (isListening && onStop) {
      onStop();
      return;
    }

    onPress();
  };

  const label = isListening
    ? "Stop listening"
    : isProcessing
      ? "Processing audio"
      : isCompleted || isError
        ? "Start new recording"
        : "Start listening";

  return (
    <div className="relative flex items-center justify-center">
      {isListening && (
        <>
          <motion.span
            className="absolute size-28 rounded-full bg-blue-500/20"
            animate={{ scale: [1, 1.35, 1], opacity: [0.5, 0.15, 0.5] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            aria-hidden
          />
          <motion.span
            className="absolute size-36 rounded-full bg-blue-500/10"
            animate={{ scale: [1, 1.25, 1], opacity: [0.35, 0.08, 0.35] }}
            transition={{
              duration: 2.4,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.2,
            }}
            aria-hidden
          />
        </>
      )}

      <motion.button
        type="button"
        onClick={handleClick}
        disabled={disabled || isProcessing}
        aria-label={label}
        whileTap={{ scale: 0.96 }}
        animate={
          state === "voice_detected"
            ? { scale: [1, 1.04, 1] }
            : { scale: 1 }
        }
        transition={
          state === "voice_detected"
            ? { duration: 0.8, repeat: Infinity }
            : { duration: 0.2 }
        }
        className={cn(
          "relative z-10 flex size-24 items-center justify-center rounded-full border-2 shadow-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-60",
          isListening && "border-blue-400 bg-blue-500 text-white shadow-blue-500/30",
          isProcessing && "border-blue-400/60 bg-slate-800 text-blue-300",
          isCompleted && "border-emerald-400/60 bg-emerald-500/20 text-emerald-300",
          isError && "border-red-400/60 bg-red-500/15 text-red-300",
          state === "idle" && "border-slate-600 bg-slate-800 text-white hover:border-blue-400/60 hover:bg-slate-700",
        )}
      >
        {isProcessing && (
          <Loader2 className="size-10 animate-spin" strokeWidth={1.75} />
        )}
        {isListening && (
          <Square className="size-9 fill-current" strokeWidth={0} />
        )}
        {isCompleted && <Check className="size-10" strokeWidth={2} />}
        {isError && <AlertCircle className="size-10" strokeWidth={1.75} />}
        {state === "idle" && <Mic className="size-10" strokeWidth={1.75} />}
      </motion.button>
    </div>
  );
}

export const MicButton = memo(MicButtonComponent);
