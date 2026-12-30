"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useCartStore } from "@/lib/cart/store";
import { formatRupees } from "@/components/home/product-extras";
import { openMagicCheckout, MAGIC_CHECKOUT_ENABLED } from "@/lib/razorpay/magic-client";
import {
  EXIT_OFFER_ENABLED,
  exitOfferOnCooldown,
  exitOfferTotal,
  getActiveExitOffer,
  markExitOfferShown,
  saveExitOffer,
  type ExitOffer,
} from "@/lib/exit-offer-client";

const QUIET_PATHS = ["/checkout", "/order-confirmation", "/account", "/admin"];

/** Razorpay keeps its container in the page once loaded; only count it when it is showing. */
function isMagicSheetOpen() {
  return [...document.querySelectorAll<HTMLElement>(".razorpay-container, iframe.razorpay-checkout-frame")].some((el) => {
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && el.offsetHeight > 0;
  });
}

/**
 * Exit intent: when a shopper with something in the cart tries to leave
 * (mouse heads for the tab bar on desktop, or the back button on phones),
 * offer a one-time code for an extra ₹50 off, valid for 30 minutes.
 */
export default function ExitIntentOffer() {
  const pathname = usePathname();
  const router = useRouter();
  const { items, isHydrated, getSubtotal, getItemCount, closeCart } = useCartStore();
  const [offer, setOffer] = useState<ExitOffer | null>(null);
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [opening, setOpening] = useState(false);
  const firing = useRef(false);
  const guardPushed = useRef(false);

  const hasCart = isHydrated && items.length > 0;
  const quiet = QUIET_PATHS.some((p) => pathname?.startsWith(p));
  const armed = EXIT_OFFER_ENABLED && hasCart && !quiet;

  const fire = useCallback(async () => {
    if (firing.current || open || exitOfferOnCooldown() || getActiveExitOffer() || isMagicSheetOpen()) return;
    firing.current = true;
    try {
      const res = await fetch("/api/exit-offer", { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as { code?: string; expires_at?: string };
      if (!res.ok || !data.code || !data.expires_at) return;
      const next = { code: data.code, expiresAt: new Date(data.expires_at).getTime() };
      saveExitOffer(next);
      markExitOfferShown();
      setOffer(next);
      setNow(Date.now());
      closeCart();
      setOpen(true);
    } catch {
      // No popup if the network fails; never block leaving.
    } finally {
      firing.current = false;
    }
  }, [open, closeCart]);

  // Desktop: the pointer leaves through the top of the window (towards tabs or the close button).
  useEffect(() => {
    if (!armed) return;
    const onOut = (event: MouseEvent) => {
      if (event.relatedTarget === null && event.clientY <= 4) void fire();
    };
    document.addEventListener("mouseout", onOut);
    return () => document.removeEventListener("mouseout", onOut);
  }, [armed, fire]);

  // Phones: catch the first press of the back button with a guard history entry.
  useEffect(() => {
    if (!armed || guardPushed.current || exitOfferOnCooldown() || getActiveExitOffer()) return;
    const timer = window.setTimeout(() => {
      guardPushed.current = true;
      window.history.pushState({ ...(window.history.state ?? {}), __npExit: 1 }, "", window.location.href);
    }, 1500);
    const onPop = (event: PopStateEvent) => {
      if (!guardPushed.current || (event.state && event.state.__npExit)) return;
      guardPushed.current = false;
      void fire();
    };
    window.addEventListener("popstate", onPop);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("popstate", onPop);
    };
  }, [armed, fire]);

  // Countdown.
  useEffect(() => {
    if (!open) return;
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearInterval(tick);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!open || !offer) return null;

  const left = Math.max(0, offer.expiresAt - now);
  const mm = String(Math.floor(left / 60000)).padStart(2, "0");
  const ss = String(Math.floor((left % 60000) / 1000)).padStart(2, "0");
  const totals = exitOfferTotal(getSubtotal(), getItemCount());

  async function checkoutNow() {
    if (!offer) return;
    setOpening(true);
    if (!MAGIC_CHECKOUT_ENABLED) {
      setOpen(false);
      router.push("/checkout");
      return;
    }
    const opened = await openMagicCheckout({
      items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      subtotal: getSubtotal(),
      couponCode: offer.code,
      navigate: (path) => router.push(path),
      onClose: () => setOpening(false),
    });
    if (opened) setOpen(false);
    else router.push("/checkout");
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(offer!.code);
      toast.success("Code copied");
    } catch {}
  }

  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="np-exit-title">
      <div className="absolute inset-0 bg-[#121212]/55" onClick={() => setOpen(false)} />
      <div className="np-enter relative w-full max-w-[420px] rounded-t-2xl border-[1.5px] border-[#121212] bg-[#fff8e7] p-6 pb-7 sm:rounded-2xl">
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close"
          className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center text-[#121212] hover:opacity-70"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#12BC00]">Wait, your gummies are waiting</p>
        <h2 id="np-exit-title" className="np-display mt-1 text-[34px] leading-[0.95]">
          Extra ₹50 off, <em>just for you</em>
        </h2>
        <p className="mt-2 text-[14px] text-[#3d3d3d]">On top of your combo saving and best coupon. One use, ends in:</p>

        <p className="np-num mt-3 text-[40px] leading-none tabular-nums" aria-live="off">
          {mm}:{ss}
        </p>

        <button
          type="button"
          onClick={() => void copy()}
          className="mt-4 flex min-h-[52px] w-full items-center justify-between rounded-lg border-[1.5px] border-dashed border-[#121212] bg-white px-4 text-left"
        >
          <span className="np-num text-[20px] tracking-[0.06em]">{offer.code}</span>
          <span className="text-[12px] font-bold uppercase tracking-[0.08em] underline">Copy</span>
        </button>

        <div className="mt-4 flex items-baseline justify-between text-[14px]">
          <span>Your cart now</span>
          <span>
            <span className="mr-2 text-[#666] line-through">{formatRupees(totals.before)}</span>
            <span className="np-num text-[22px]">{formatRupees(totals.after)}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => void checkoutNow()}
          disabled={opening || left === 0}
          className="mt-4 flex min-h-[54px] w-full items-center justify-center rounded-full border-[1.5px] border-[#121212] bg-[#c8f25a] text-[15px] font-extrabold uppercase tracking-[0.1em] text-[#121212] hover:bg-[#b5e43f] disabled:opacity-60"
        >
          {opening ? "Opening checkout…" : "Checkout with ₹50 off"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="mt-2 min-h-[44px] w-full text-[13px] font-semibold text-[#555] underline underline-offset-4">
          No thanks
        </button>
        <p className="mt-1 text-center text-[11px] text-[#666]">The code is saved and applies automatically at checkout.</p>
      </div>
    </div>
  );
}
