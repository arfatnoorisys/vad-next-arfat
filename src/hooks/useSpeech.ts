"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { cancelSpeech, speakKeywords } from "@/features/audio/speech";

interface UseSpeechReturn {
  isSpeaking: boolean;
  speak: (keywords: string[]) => Promise<void>;
  cancel: () => void;
}

export function useSpeech(): UseSpeechReturn {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const speakingRef = useRef(false);

  const cancel = useCallback(() => {
    cancelSpeech();
    speakingRef.current = false;
    setIsSpeaking(false);
  }, []);

  const speak = useCallback(async (keywords: string[]) => {
    cancel();
    speakingRef.current = true;
    setIsSpeaking(true);

    try {
      await speakKeywords(keywords);
    } finally {
      speakingRef.current = false;
      setIsSpeaking(false);
    }
  }, [cancel]);

  useEffect(() => {
    return () => {
      cancelSpeech();
    };
  }, []);

  return { isSpeaking, speak, cancel };
}
