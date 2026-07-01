import { z } from "zod";

import { keywordsResponseSchema } from "@/schemas/keywords";

export const analyzeResponseSchema = z.object({
  transcript: z.string(),
  keywords: keywordsResponseSchema.shape.keywords,
});
