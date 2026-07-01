import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { Toaster } from "@/components/ui/sonner";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Voice Keyword Extractor",
  description:
    "Browser voice activity detection with Groq speech-to-text and keyword extraction.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-[100dvh] bg-[#0F172A] font-sans text-white">
        {children}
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
      </body>
    </html>
  );
}
