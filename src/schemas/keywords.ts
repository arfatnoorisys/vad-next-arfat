import { z } from "zod";

export const keywordsResponseSchema = z.object({
  keywords: z.array(z.string().min(1)).max(8),
});

export type KeywordsResponse = z.infer<typeof keywordsResponseSchema>;
