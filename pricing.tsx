"use client";

import { useState } from "react";
import { Check, Loader2, Rocket, Sparkles } from "lucide-react";

const PLANS = [
  {
    name: "Free Clipper",
    tagline: "Everything you need to start getting paid.",
    monthly: 0,
    yearly: 0,
    cta: "Start clipping free",
    highlight: false,
    features: [
      "10 clip packs per month",
      "Up to 3 hours of source video",
      "9:16 auto-reframe",
      "4 animated caption presets",
      "720p exports with watermark",
      "Community Discord access",
    ],
  },
  {
    name: "Pro Clipper",
    tagline: "For full-time clippers chasing bounties.",
    monthly: 29,
    yearly: 24,
    cta: "Go Pro",
    highlight: true,
    features: [
      "Unlimited clip packs",
      "Unlimited source length (incl. 24h streams)",
      "4K 60FPS exports · no watermark",
      "Whop bounty tracker + auto-attribution",
      "Custom caption fonts, colors & brand kit",
      "One-click export to TikTok, Reels & Shorts",
      "Priority GPU render queue",
    ],
  },
  {
    name: "Crew / Agency",
    tagline: "For teams and clipping houses on Whop.",
    monthly: 99,
    yearly: 79,
    cta: "Talk to us",
    highlight: false,
    features: [
      "5 team seats + shared clip library",
      "Whitelabel caption templates",
      "API access & webhooks",
      "Bounty payout splitting",
      "Dedicated render nodes",
      "Priority support in Discord",
    ],
  },
];

export function PricingSection() {
  const [yearly, setYearly] = useState(false);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "working" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setState("error");
      setMessage("Enter a valid email to claim your free plan.");
      return;
    }
    setState("working");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "pricing" }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (data.ok) {
        setState("done");
        setMessage("You're in. Check your inbox for the Pro trial.");
      } else {
        setState("error");
        setMessage(data.error ?? "Something went wrong.");
      }
    } catch {
      setState("error");
      setMessage("Network error — try again.");
    }
  }

  return (
    <section id="pricing" className="relative border-t border-zinc-800/70 py-16 sm:py-24">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-10 h-72 w-[560px] -translate-x-1/2 rounded-full bg-viral-600/12 blur-[120px]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/60 px-3 py-1 text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
            <Sparkles className="h-3 w-3 text-viral-400" /> Pricing
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Free until you get paid
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-zinc-400">
            Start on the free plan forever. Upgrade only when your bounties start
            clearing.
          </p>

          <div className="mt-6 inline-flex items-center gap-1 rounded-xl border border-zinc-800 bg-black/50 p-1">
            <button
              onClick={() => setYearly(false)}
              className={`rounded-lg px-3.5 py-1.5 text-[12.5px] font-semibold transition ${
                !yearly ? "bg-white text-ink" : "text-zinc-400 hover:text-white"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setYearly(true)}
              className={`rounded-lg px-3.5 py-1.5 text-[12.5px] font-semibold transition ${
                yearly ? "bg-white text-ink" : "text-zinc-400 hover:text-white"
              }`}
            >
              Yearly
              <span className="ml-1.5 rounded bg-mint-400/20 px-1.5 py-0.5 text-[10px] font-bold text-mint-300">
                −18%
              </span>
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {PLANS.map((plan) => {
            const price = yearly ? plan.yearly : plan.monthly;
            return (
              <div
                key={plan.name}
                className={`relative overflow-hidden rounded-2xl border p-5 transition hover:-translate-y-1 ${
                  plan.highlight
                    ? "border-viral-500/50 bg-ink-2/90 ring-glow"
                    : "border-zinc-800/80 bg-ink-2/60"
                }`}
              >
                {plan.highlight && (
                  <>
                    <div className="pointer-events-none absolute -top-24 left-1/2 h-40 w-56 -translate-x-1/2 rounded-full bg-viral-500/25 blur-3xl" />
                    <span className="absolute right-4 top-4 rounded-full border border-viral-500/40 bg-viral-500/15 px-2 py-0.5 text-[10px] font-bold tracking-wide text-viral-200 uppercase">
                      Most popular
                    </span>
                  </>
                )}
                <h3 className="relative font-display text-lg font-semibold text-white">
                  {plan.name}
                </h3>
                <p className="relative mt-1 text-[12.5px] text-zinc-500">{plan.tagline}</p>
                <div className="relative mt-4 flex items-end gap-1">
                  <span className="font-display text-4xl font-bold text-white tabular-nums">
                    ${price}
                  </span>
                  <span className="pb-1 text-[12px] text-zinc-500">
                    {price === 0 ? "forever" : "/mo"}
                  </span>
                </div>
                <ul className="relative mt-5 space-y-2.5">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check
                        className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                          plan.highlight ? "text-viral-400" : "text-mint-400"
                        }`}
                        strokeWidth={3}
                      />
                      <span className="text-[12.5px] leading-relaxed text-zinc-300">
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
                <button
                  className={`relative mt-6 w-full rounded-lg py-2.5 text-[13.5px] font-bold transition ${
                    plan.highlight
                      ? "bg-linear-to-r from-viral-600 to-viral-400 text-white hover:brightness-110"
                      : "border border-zinc-700 bg-zinc-900/60 text-zinc-200 hover:border-zinc-600 hover:bg-zinc-800/60"
                  }`}
                >
                  {plan.cta}
                </button>
              </div>
            );
          })}
        </div>

        <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-zinc-800 bg-ink-2/70 p-4">
          <p className="font-display text-[14px] font-semibold text-white">
            Want 14 days of Pro for free?
          </p>
          <p className="mt-1 text-[12.5px] text-zinc-500">
            Drop your email — no card, cancel anytime.
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (state !== "idle") setState("idle");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") submit();
              }}
              type="email"
              placeholder="you@clips.gg"
              className="flex-1 rounded-lg border border-zinc-800 bg-black/60 px-3 py-2.5 text-[13px] text-white outline-none transition placeholder:text-zinc-600 focus:border-viral-500/60 focus:ring-2 focus:ring-viral-500/20"
            />
            <button
              onClick={submit}
              disabled={state === "working"}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-white px-4 py-2.5 text-[13px] font-bold text-ink transition hover:bg-zinc-200 disabled:opacity-70"
            >
              {state === "working" ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Claiming…
                </>
              ) : state === "done" ? (
                <>
                  <Check className="h-3.5 w-3.5" /> Claimed
                </>
              ) : (
                <>
                  <Rocket className="h-3.5 w-3.5" /> Claim trial
                </>
              )}
            </button>
          </div>
          {message && (
            <p
              className={`mt-2 text-[12px] font-medium ${
                state === "error" ? "text-red-400" : "text-mint-300"
              }`}
            >
              {message}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
