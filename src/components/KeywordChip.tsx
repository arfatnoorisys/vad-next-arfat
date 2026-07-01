"use client";

import { motion } from "framer-motion";
import { memo } from "react";

import { getKeywordPresentation } from "@/services/keyword";
import { cn } from "@/lib/utils";

interface KeywordChipProps {
  keyword: string;
  index: number;
}

function KeywordChipComponent({ keyword, index }: KeywordChipProps) {
  const { icon: Icon, emoji, label } = getKeywordPresentation(keyword);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        delay: index * 0.12,
        duration: 0.45,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={cn(
        "inline-flex items-center gap-2 rounded-2xl border border-blue-400/25 bg-gradient-to-br from-blue-500/15 to-slate-800/80 px-4 py-2.5 text-sm font-medium text-white shadow-[0_8px_30px_rgba(59,130,246,0.12)]",
      )}
    >
      {emoji ? (
        <span className="text-base leading-none" aria-hidden>
          {emoji}
        </span>
      ) : (
        <Icon className="size-4 text-blue-300" strokeWidth={2} aria-hidden />
      )}
      <span className="capitalize">{label}</span>
    </motion.div>
  );
}

export const KeywordChip = memo(KeywordChipComponent);
