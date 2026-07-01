import { NextResponse } from "next/server";

import { analyzeResponseSchema } from "@/schemas/analysis";
import { extractKeywords, transcribeAudio } from "@/services/groq";
import { isSilentBlob } from "@/utils/audio";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const audio = formData.get("audio");

    if (!audio || !(audio instanceof Blob)) {
      return NextResponse.json(
        { message: "No audio file provided", code: "MISSING_AUDIO" },
        { status: 400 },
      );
    }

    if (isSilentBlob(audio)) {
      return NextResponse.json(
        { message: "Recording was empty or too short", code: "EMPTY_RECORDING" },
        { status: 400 },
      );
    }

    const transcript = await transcribeAudio(audio);
    const keywords = await extractKeywords(transcript);

    const payload = analyzeResponseSchema.parse({ transcript, keywords });

    return NextResponse.json(payload);
  } catch (error) {
    console.error("[api/audio/analyze]", error);

    if (error instanceof Error) {
      if (error.message.includes("GROQ_API_KEY")) {
        return NextResponse.json(
          { message: "Server is missing Groq API configuration", code: "CONFIG_ERROR" },
          { status: 500 },
        );
      }

      return NextResponse.json(
        { message: error.message, code: "ANALYSIS_FAILED" },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { message: "An unexpected error occurred", code: "UNKNOWN_ERROR" },
      { status: 500 },
    );
  }
}
