export function speakKeywords(keywords: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      reject(new Error("Speech synthesis is not available"));
      return;
    }

    if (keywords.length === 0) {
      resolve();
      return;
    }

    window.speechSynthesis.cancel();

    const phrase =
      keywords.length === 1
        ? `Detected keyword is ${keywords[0]}`
        : `Detected keywords are ${keywords.join(", ")}`;

    const utterance = new SpeechSynthesisUtterance(phrase);
    utterance.rate = 0.95;
    utterance.pitch = 1;

    utterance.onend = () => resolve();
    utterance.onerror = (event) => {
      reject(new Error(event.error ?? "Speech synthesis failed"));
    };

    window.speechSynthesis.speak(utterance);
  });
}

export function cancelSpeech(): void {
  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}
