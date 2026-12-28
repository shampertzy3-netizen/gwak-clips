"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, Sparkles, X, Zap } from "lucide-react";
import { AuthModal, useAuthModal } from "./auth-modal";

const LINKS = [
  { label: "Features", href: "/#features" },
  { label: "Whop Bounties", href: "/#bounties" },
  { label: "Pricing", href: "/#pricing" },
  { label: "Leaderboard", href: "/leaderboard" },
];

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [connected, setConnected] = useState(false);
  const auth = useAuthModal();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full transition-all duration-300 ${
          scrolled
            ? "border-b border-zinc-800/80 bg-ink/85 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="group flex items-center gap-2.5">
            <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-viral-500 to-viral-700 shadow-[0_0_22px_-4px_rgba(139,92,246,0.9)]">
              <Zap className="h-4.5 w-4.5 text-white" strokeWidth={2.6} />
              <span className="absolute inset-0 rounded-xl bg-viral-500/40 blur-md transition group-hover:blur-lg" />
            </span>
            <span className="font-display text-[17px] font-semibold tracking-tight text-white">
              GwakMula
              <span className="text-viral-400">.yt</span>
            </span>
            <span className="hidden rounded-full border border-viral-500/30 bg-viral-500/10 px-2 py-0.5 text-[9px] font-bold tracking-widest text-viral-300 uppercase sm:inline-block">
              beta
            </span>
          </Link>

          <nav className="ml-4 hidden items-center gap-1 lg:flex">
            {LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="rounded-lg px-3 py-2 text-[13px] font-medium text-zinc-400 transition hover:bg-zinc-800/60 hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto hidden items-center gap-2 sm:flex">
            <button
              onClick={() => auth.open("whop")}
              className={`group relative hidden items-center gap-1.5 rounded-lg border px-3 py-2 text-[13px] font-semibold transition sm:inline-flex ${
                connected
                  ? "border-mint-400/30 bg-mint-400/10 text-mint-300"
                  : "border-mint-400/25 bg-mint-400/8 text-mint-300 hover:bg-mint-400/15"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {connected ? "Whop Connected" : "Connect Whop Account"}
            </button>
            <button
              onClick={() => auth.open("signin")}
              className="inline-flex items-center rounded-lg bg-white px-3.5 py-2 text-[13px] font-semibold text-ink transition hover:bg-zinc-200"
            >
              Sign In
            </button>
          </div>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="ml-auto rounded-lg border border-zinc-800 p-2 text-zinc-400 transition hover:text-white sm:hidden"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-zinc-800/80 bg-ink/95 px-4 pb-5 pt-3 backdrop-blur-xl sm:hidden">
            <div className="flex flex-col gap-1">
              {LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800/60"
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="mt-3 flex flex-col gap-2">
              <button
                onClick={() => {
                  setMobileOpen(false);
                  auth.open("whop");
                }}
                className="rounded-lg border border-mint-400/25 bg-mint-400/10 py-2.5 text-sm font-semibold text-mint-300"
              >
                Connect Whop Account
              </button>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  auth.open("signin");
                }}
                className="rounded-lg bg-white py-2.5 text-sm font-semibold text-ink"
              >
                Sign In
              </button>
            </div>
          </div>
        )}
      </header>

      <AuthModal
        mode={auth.mode}
        onClose={auth.close}
        onDone={() => {
          setConnected(true);
          auth.close();
        }}
      />
    </>
  );
}
