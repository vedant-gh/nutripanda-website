"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { getActivePublicCoupons } from "@/lib/utils/coupons";
import { NEW_YEAR, isNewYearSeason } from "@/lib/seasonal";

const CONFETTI_COLORS = ["#c8f25a", "#f5c542", "#fff8e7", "#12BC00", "#ffffff"];
const CONFETTI_KEY = "np-ny-confetti";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

/** Homepage New Year banner: countdown to midnight IST, then a greeting. Shows only in season. */
// A once-a-second clock that renders nothing on the server (no hydration mismatch).
function subscribeClock(onChange: () => void) {
  const tick = window.setInterval(onChange, 1000);
  return () => window.clearInterval(tick);
}
const clockSnapshot = () => Math.floor(Date.now() / 1000) * 1000;
const serverSnapshot = () => null;

export default function NewYearBanner() {
  const now = useSyncExternalStore(subscribeClock, clockSnapshot, serverSnapshot);
  const [confetti, setConfetti] = useState(false);

  // One light confetti burst per visit.
  useEffect(() => {
    const start = window.setTimeout(() => {
      try {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!reduced && isNewYearSeason() && !sessionStorage.getItem(CONFETTI_KEY)) {
          sessionStorage.setItem(CONFETTI_KEY, "1");
          setConfetti(true);
        }
      } catch {}
    }, 400);
    const stop = window.setTimeout(() => setConfetti(false), 3800);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(stop);
    };
  }, []);

  if (now === null || !isNewYearSeason(now)) return null;

  const left = NEW_YEAR.midnight - now;
  const before = left > 0;
  const d = Math.floor(left / 86_400_000);
  const h = Math.floor((left % 86_400_000) / 3_600_000);
  const m = Math.floor((left % 3_600_000) / 60_000);
  const s = Math.floor((left % 60_000) / 1000);
  const bigCoupon = getActivePublicCoupons().sort((a, b) => b.minSubtotal - a.minSubtotal)[0];

  return (
    <section className="np-ny relative overflow-hidden border-b-[1.5px] border-[#121212] bg-[#121212] text-[#fff8e7]" aria-label="New Year">
      {/* Gold sparkles in the background */}
      <div aria-hidden className="np-ny-sparkles pointer-events-none absolute inset-0" />

      <div className="relative mx-auto flex max-w-[1200px] flex-col items-center gap-4 px-4 py-6 text-center sm:flex-row sm:justify-between sm:gap-6 sm:py-7 sm:text-left">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#f5c542]">
            {before ? "Countdown to" : "Happy New Year"} · {NEW_YEAR.year}
          </p>
          <h2 className="np-display mt-1 text-[30px] leading-[0.95] sm:text-[44px]">
            {before ? (
              <>New year, <em className="text-[#c8f25a]">new routine.</em></>
            ) : (
              <>Hello {NEW_YEAR.year}. <em className="text-[#c8f25a]">Same honest labels.</em></>
            )}
          </h2>
          <p className="mt-2 text-[14px] text-[#fff8e7]/80">
            Two gummies a day is the easiest resolution you&apos;ll keep.
            {bigCoupon ? <> Use <strong className="text-[#f5c542]">{bigCoupon.code}</strong>: {bigCoupon.label.toLowerCase()}.</> : null}
          </p>
        </div>

        <div className="flex flex-col items-center gap-3 sm:items-end">
          {before && (
            <div className="flex gap-2" role="timer" aria-label="Time until 1 January">
              {[
                ...(d > 0 ? [[d, "days"] as const] : []),
                [h, "hrs"] as const,
                [m, "min"] as const,
                [s, "sec"] as const,
              ].map(([value, label]) => (
                <div key={label} className="min-w-[58px] rounded-lg border-[1.5px] border-[#f5c542]/70 px-2 py-1.5 text-center">
                  <div className="np-num text-[24px] leading-none tabular-nums text-[#fff8e7]">{pad(value)}</div>
                  <div className="mt-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#f5c542]">{label}</div>
                </div>
              ))}
            </div>
          )}
          <Link
            href="/products"
            className="inline-flex min-h-[48px] items-center justify-center rounded-full border-[1.5px] border-[#c8f25a] bg-[#c8f25a] px-6 text-[14px] font-extrabold uppercase tracking-[0.1em] text-[#121212] hover:bg-[#b5e43f]"
          >
            Start your {NEW_YEAR.year} routine
          </Link>
        </div>
      </div>

      {confetti && (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-[110] overflow-hidden">
          {Array.from({ length: 36 }, (_, i) => (
            <span
              key={i}
              className="np-confetti absolute top-[-12px] block h-[10px] w-[6px] rounded-[1px]"
              style={{
                left: `${(i * 2.77 + (i % 5) * 7) % 100}%`,
                background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                animationDelay: `${(i % 9) * 0.09}s`,
                animationDuration: `${2.1 + (i % 6) * 0.18}s`,
                ["--np-drift" as string]: `${((i % 7) - 3) * 22}px`,
                ["--np-spin" as string]: `${360 + (i % 4) * 180}deg`,
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}
