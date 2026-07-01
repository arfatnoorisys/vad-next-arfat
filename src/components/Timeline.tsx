"use client";

import { motion } from "framer-motion";
import { Check, Circle, Loader2 } from "lucide-react";
import { memo } from "react";

import type { TimelineStep, TimelineStepId } from "@/types/audio";
import { cn } from "@/lib/utils";

export const TIMELINE_STEPS: TimelineStep[] = [
  { id: "listening", label: "Listening" },
  { id: "voice_detected", label: "Voice Detected" },
  { id: "uploading", label: "Uploading" },
  { id: "ai_processing", label: "AI Processing" },
  { id: "keywords_generated", label: "Keywords Generated" },
  { id: "speaking_results", label: "Speaking Results" },
];

interface TimelineProps {
  activeStep: TimelineStepId | null;
  completedSteps: TimelineStepId[];
}

function TimelineComponent({ activeStep, completedSteps }: TimelineProps) {
  return (
    <ol className="grid gap-3" aria-label="Processing timeline">
      {TIMELINE_STEPS.map((step, index) => {
        const isComplete = completedSteps.includes(step.id);
        const isActive = activeStep === step.id && !isComplete;

        return (
          <motion.li
            key={step.id}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05, duration: 0.35 }}
            className="flex items-center gap-3"
          >
            <span
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-full border transition-colors",
                isComplete && "border-blue-500/40 bg-blue-500/20 text-blue-300",
                isActive && "border-blue-400 bg-blue-500/30 text-blue-200",
                !isComplete && !isActive && "border-slate-700 bg-slate-800/80 text-slate-500",
              )}
              aria-hidden
            >
              {isComplete ? (
                <Check className="size-3.5" strokeWidth={2.5} />
              ) : isActive ? (
                <Loader2 className="size-3.5 animate-spin" strokeWidth={2.5} />
              ) : (
                <Circle className="size-3 fill-current" strokeWidth={0} />
              )}
            </span>
            <span
              className={cn(
                "text-sm transition-colors",
                isComplete && "text-white",
                isActive && "text-blue-200",
                !isComplete && !isActive && "text-slate-500",
              )}
            >
              {step.label}
            </span>
          </motion.li>
        );
      })}
    </ol>
  );
}

export const Timeline = memo(TimelineComponent);
