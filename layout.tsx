import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "GwakMula.yt — Turn Any Long YouTube Video Into 10+ Viral Clips",
  description:
    "AI-powered YouTube to viral clips generator built for Whop clippers and short-form creators. Auto-detect viral hooks, reframe to 9:16, add animated captions, get paid.",
  metadataBase: new URL("https://gwakmulayt.com"),
  openGraph: {
    title: "GwakMula.yt — Viral clips from any long YouTube video",
    description:
      "Paste a YouTube link. Get 10+ hook-driven vertical clips in seconds. Free.",
    url: "https://gwakmulayt.com",
    siteName: "GwakMula.yt",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-ink text-zinc-100 antialiased selection:bg-viral-500/40">
        {children}
      </body>
    </html>
  );
}
