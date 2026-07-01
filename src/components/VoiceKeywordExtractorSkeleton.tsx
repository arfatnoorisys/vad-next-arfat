import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";

export function VoiceKeywordExtractorSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10 md:py-14">
      <Card className="overflow-hidden border-slate-700/80 bg-[#1E293B] py-0 shadow-none">
        <CardHeader className="space-y-5 px-6 pt-8 pb-2 text-center sm:px-8">
          <Skeleton className="mx-auto size-16 rounded-2xl bg-slate-800" />
          <div className="space-y-2">
            <Skeleton className="mx-auto h-8 w-64 max-w-full bg-slate-800" />
            <Skeleton className="mx-auto h-4 w-80 max-w-full bg-slate-800" />
          </div>
        </CardHeader>
        <CardContent className="space-y-8 px-6 pb-8 sm:px-8">
          <Skeleton className="h-16 w-full rounded-2xl bg-slate-800" />
          <Skeleton className="h-24 w-full rounded-2xl bg-slate-800" />
          <Skeleton className="mx-auto size-24 rounded-full bg-slate-800" />
        </CardContent>
      </Card>
    </div>
  );
}
