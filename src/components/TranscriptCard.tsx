"use client";

import { motion } from "framer-motion";
import { FileText } from "lucide-react";
import { memo } from "react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface TranscriptCardProps {
  transcript: string | null;
  isLoading?: boolean;
}

function TranscriptCardComponent({
  transcript,
  isLoading = false,
}: TranscriptCardProps) {
  return (
    <Card className="border-slate-700/80 bg-slate-900/50 py-0 shadow-none">
      <CardHeader className="border-b border-slate-800/80 px-5 py-4">
        <CardTitle className="flex items-center gap-2 text-base font-medium text-white">
          <FileText className="size-4 text-blue-400" aria-hidden />
          Transcript
        </CardTitle>
      </CardHeader>
      <CardContent className="px-5 py-4">
        {isLoading ? (
          <div className="space-y-2" aria-busy="true" aria-label="Loading transcript">
            <Skeleton className="h-4 w-full bg-slate-800" />
            <Skeleton className="h-4 w-11/12 bg-slate-800" />
            <Skeleton className="h-4 w-4/5 bg-slate-800" />
          </div>
        ) : transcript ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="max-h-40 overflow-y-auto pr-1 text-sm leading-relaxed text-slate-300"
          >
            <p>{transcript}</p>
          </motion.div>
        ) : (
          <p className="text-sm text-slate-500">
            Your spoken words will appear here after processing.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export const TranscriptCard = memo(TranscriptCardComponent);
