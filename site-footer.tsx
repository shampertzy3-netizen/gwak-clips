import Link from "next/link";
import type { ReactNode } from "react";
import {
  AtSign,
  BookOpen,
  Camera,
  Code2,
  Gamepad2,
  MessageCircle,
  Video,
  Zap,
} from "lucide-react";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/#features" },
      { label: "Whop Bounties", href: "/#bounties" },
      { label: "Pricing", href: "/#pricing" },
      { label: "Leaderboard", href: "/leaderboard" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "API Docs", href: "/#api" },
      { label: "Caption presets", href: "/#features" },
      { label: "Clipper handbook", href: "/#how" },
      { label: "Changelog", href: "/#api" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Discord community", href: "/#community" },
      { label: "Careers", href: "/#community" },
      { label: "Terms", href: "/#api" },
      { label: "Privacy", href: "/#api" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative border-t border-zinc-800/80 bg-black/60">
      <div className="pointer-events-none absolute inset-x-0 -top-px h-px bg-linear-to-r from-transparent via-viral-500/50 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-viral-500 to-viral-700 shadow-[0_0_22px_-4px_rgba(139,92,246,0.9)]">
                <Zap className="h-4.5 w-4.5 text-white" strokeWidth={2.6} />
              </span>
              <span className="font-display text-[17px] font-semibold tracking-tight text-white">
                GwakMula<span className="text-viral-400">.yt</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-zinc-500">
              The viral clip engine for Whop clippers. Paste a long video, get
              hook-driven vertical clips, get paid.
            </p>

            <div className="mt-5 flex items-center gap-2">
              <Social href="https://discord.com" label="Discord">
                <Gamepad2 className="h-4 w-4" />
              </Social>
              <Social href="https://x.com" label="X">
                <AtSign className="h-4 w-4" />
              </Social>
              <Social href="https://youtube.com" label="YouTube">
                <Video className="h-4 w-4" />
              </Social>
              <Social href="https://instagram.com" label="Instagram">
                <Camera className="h-4 w-4" />
              </Social>
              <Social href="https://github.com" label="GitHub">
                <Code2 className="h-4 w-4" />
              </Social>
              <Social href="https://gwakmulayt.com/community" label="Community chat">
                <MessageCircle className="h-4 w-4" />
              </Social>
            </div>

            <a
              href="https://discord.com"
              className="mt-5 inline-flex items-center gap-2 rounded-lg border border-viral-500/30 bg-viral-500/10 px-3.5 py-2 text-[12.5px] font-semibold text-viral-200 transition hover:bg-viral-500/20"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Join 182,000 clippers on Discord
            </a>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h4 className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
                {column.title}
              </h4>
              <ul className="mt-3 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-[13px] text-zinc-500 transition hover:text-viral-300"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-zinc-800/70 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] text-zinc-600">
            © {new Date().getFullYear()} GwakMula.yt — built for clippers, by
            clippers. Not affiliated with YouTube or Whop.
          </p>
          <div className="flex items-center gap-4 text-[12px] text-zinc-600">
            <a
              href="/api/health"
              className="inline-flex items-center gap-1.5 transition hover:text-zinc-300"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-mint-400" />
              All systems operational
            </a>
            <a
              href="/api/health"
              className="inline-flex items-center gap-1.5 transition hover:text-zinc-300"
            >
              <BookOpen className="h-3.5 w-3.5" /> API v4.2
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function Social({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/50 text-zinc-400 transition hover:border-viral-500/40 hover:text-viral-300"
    >
      {children}
    </a>
  );
}
