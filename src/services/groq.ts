import Groq from "groq-sdk";

import { keywordsResponseSchema } from "@/schemas/keywords";

function getGroqClient(): Groq {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not configured");
  }

  return new Groq({ apiKey });
}

export async function transcribeAudio(audioBlob: Blob): Promise<string> {
  const groq = getGroqClient();
  const file = new File([audioBlob], "recording.webm", {
    type: audioBlob.type || "audio/webm",
  });

  const transcription = await groq.audio.transcriptions.create({
    file,
    model: "whisper-large-v3",
    language: "en",
    response_format: "json",
    temperature: 0,
  });

  const text = transcription.text?.trim();

  if (!text) {
    throw new Error("No speech detected in the recording");
  }

  return text;
}

const KEYWORD_SYSTEM_PROMPT = `Extract the important keywords from the user's transcript.

Rules:
- Return ONLY valid JSON in this exact shape: {"keywords":["keyword1","keyword2"]}
- Maximum 8 keywords
- Use lowercase single words or short phrases when appropriate
- No explanations
- No markdown
- No extra keys`;

export async function extractKeywords(transcript: string): Promise<string[]> {
  const groq = getGroqClient();

  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: KEYWORD_SYSTEM_PROMPT },
      { role: "user", content: transcript },
    ],
  });

  const content = completion.choices[0]?.message?.content;

  if (!content) {
    throw new Error("No keyword response from the language model");
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error("Invalid JSON returned from keyword extraction");
  }

  const validated = keywordsResponseSchema.safeParse(parsed);

  if (!validated.success) {
    throw new Error("Keyword response failed validation");
  }

  return validated.data.keywords;
}
