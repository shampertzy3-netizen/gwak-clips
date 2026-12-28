"use client";

import { useEffect, useState } from "react";
import { Check, Link2, Loader2, ShieldCheck, X } from "lucide-react";

type Mode = null | "signin" | "whop";

export function AuthModal({
  mode,
  onClose,
  onDone,
}: {
  mode: Mode;
  onClose: () => void;
  onDone: () => void;
}) {
  const [stage, setStage] = useState<"form" | "working" | "done">("form");
  const [email, setEmail] = useState("");

  useEffect(() => {
    setStage("form");
    setEmail("");
  }, [mode]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!mode) return null;

  const isWhop = mode === "whop";
  const title = isWhop ? "Connect your Whop account" : "Sign in to GwakMula.yt";
  const subtitle = isWhop
    ? "Link your Whop storefront so completed bounties are tracked and paid out automatically."
    : "Your clip packs, exports and bounty earnings in one place.";

  function submit() {
    setStage("working");
    window.setTimeout(() => setStage("done"), 1400);
  }

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div className="relative w-full max-w-md animate-rise overflow-hidden rounded-2xl border border-zinc-800 bg-ink-2 shadow-2xl">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-viral-500/30 blur-3xl" />
        <div className="relative p-6">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-800 hover:text-zinc-200"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="mb-5 flex items-center gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                isWhop
                  ? "border-mint-400/30 bg-mint-400/10 text-mint-300"
                  : "border-viral-500/30 bg-viral-500/10 text-viral-300"
              }`}
            >
              {isWhop ? <Link2 className="h-5 w-5" /> : <ShieldCheck className="h-5 w-5" />}
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
              <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">{subtitle}</p>
            </div>
          </div>

          {stage === "done" ? (
            <div className="rounded-xl border border-mint-400/25 bg-mint-400/5 p-5 text-center">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-mint-400/15 text-mint-300">
                <Check className="h-5 w-5" />
              </div>
              <p className="font-display text-base font-semibold text-white">
                {isWhop ? "Whop account linked" : "Signed in"}
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                {isWhop
                  ? "Bounty tracker is now live — payouts appear on your dashboard."
                  : "Welcome back, clipper. Your packs are waiting."}
              </p>
              <button
                onClick={onDone}
                className="mt-4 w-full rounded-lg bg-white py-2.5 text-sm font-semibold text-ink transition hover:bg-zinc-200"
              >
                Done
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-zinc-400">
                  {isWhop ? "Whop email" : "Email"}
                </span>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  placeholder="you@clips.gg"
                  className="w-full rounded-lg border border-zinc-800 bg-black/60 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-viral-500/60 focus:ring-2 focus:ring-viral-500/20"
                />
              </label>
              {!isWhop && (
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-zinc-400">
                    Password
                  </span>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-zinc-800 bg-black/60 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-viral-500/60 focus:ring-2 focus:ring-viral-500/20"
                  />
                </label>
              )}
              <button
                onClick={submit}
                disabled={stage === "working"}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-linear-to-r from-viral-600 to-viral-400 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-70"
              >
                {stage === "working" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Authenticating…
                  </>
                ) : (
                  <>{isWhop ? "Authorize & connect" : "Sign in"}</>
                )}
              </button>
              <p className="pt-1 text-center text-[11px] text-zinc-600">
                Demo environment — no real credentials are stored.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function useAuthModal() {
  const [mode, setMode] = useState<Mode>(null);
  return {
    mode,
    open: (m: Exclude<Mode, null>) => setMode(m),
    close: () => setMode(null),
    setMode,
  };
}
