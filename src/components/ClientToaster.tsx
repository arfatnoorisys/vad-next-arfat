"use client";

import { Toaster } from "@/components/ui/sonner";

export function ClientToaster() {
  return (
    <Toaster
      position="top-center"
      toastOptions={{
        classNames: {
          toast:
            "border-slate-700 bg-slate-900 text-white shadow-lg rounded-2xl",
          description: "text-slate-400",
        },
      }}
    />
  );
}
