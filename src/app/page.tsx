import { ClientOnly } from "@/components/ClientOnly";
import { VoiceKeywordExtractor } from "@/components/VoiceKeywordExtractor";
import { VoiceKeywordExtractorSkeleton } from "@/components/VoiceKeywordExtractorSkeleton";

export default function HomePage() {
  return (
    <main className="relative min-h-[100dvh] overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.16),transparent_42%),radial-gradient(circle_at_bottom_right,rgba(96,165,250,0.08),transparent_35%)]"
      />
      <ClientOnly fallback={<VoiceKeywordExtractorSkeleton />}>
        <VoiceKeywordExtractor />
      </ClientOnly>
    </main>
  );
}
