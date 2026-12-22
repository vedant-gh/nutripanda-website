"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { whatsappLink, WHATSAPP_DISPLAY } from "@/lib/contact";
import Image from "next/image";
import { useCartStore } from "@/lib/cart/store";
import { getActivePublicCoupons } from "@/lib/utils/coupons";

const MAIN_LINKS = [
  { href: "/products", label: "Shop all" },
  { href: "/#lab-reports", label: "Lab reports" },
  { href: "/about", label: "Our story" },
  { href: "/blog", label: "Blog" },
  { href: "/guides/vegan-gummies-india", label: "Vegan gummies guide" },
  { href: "/account", label: "My account" },
];

const HELP_LINKS = [
  { href: "/shipping", label: "Shipping" },
  { href: "/returns", label: "Returns" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
];

function TickerItems() {
  const items = [
    ...getActivePublicCoupons().map((c) => `${c.label} · code ${c.code}`),
    "Any 2 packs: ₹50 off as a combo",
    "Free shipping on all prepaid orders",
    "Cash on delivery available",
    "Every batch lab tested · scan the QR on your pack",
    "100% vegan · no gelatin · no added sugar",
  ].filter(Boolean) as string[];
  return (
    <>
      {items.map((t) => (
        <span key={t} className="flex items-center">
          <span className="px-7">{t}</span>
          <span aria-hidden>●</span>
        </span>
      ))}
    </>
  );
}

export default function HomeHeader() {
  const [open, setOpen] = useState(false);
  const { toggleCart, getItemCount, isHydrated } = useCartStore();
  const count = isHydrated ? getItemCount() : 0;
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      {/* Offer ticker */}
      <div className="overflow-hidden border-b-[1.5px] border-[#121212] bg-[#c8f25a]">
        <div className="flex h-9 w-max animate-marquee items-center whitespace-nowrap text-[12px] font-bold uppercase tracking-[0.06em] sm:text-[13px]">
          <TickerItems />
          <TickerItems />
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b-[1.5px] border-[#121212] bg-[#fff8e7]">
        <div className="mx-auto grid max-w-[1280px] grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 py-2.5 sm:px-6">
          {/* Left: menu */}
          <div className="flex items-center">
            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen(true)}
              className="-ml-1 flex h-11 items-center gap-2 rounded-full px-2 text-[13px] font-semibold uppercase tracking-[0.05em] hover:opacity-70"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
              <span className="hidden sm:inline">Menu</span>
            </button>
          </div>

          {/* Centre: logo */}
          <Link href="/" aria-label="NutriPanda home" className="flex justify-center">
            <Image src="/assets/logo-main.png" alt="NutriPanda" width={160} height={57} priority className="h-11 w-auto sm:h-12" />
          </Link>

          {/* Right: account + cart */}
          <div className="flex items-center justify-end">
            <Link href="/account" aria-label="My account" className="hidden h-11 w-11 items-center justify-center hover:opacity-70 sm:flex">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
              </svg>
            </Link>
            <button type="button" onClick={toggleCart} aria-label={`Cart, ${count} items`} className="relative flex h-11 w-11 items-center justify-center hover:opacity-70">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M3 4h2l2.4 11h11L21 7H6.2" />
                <circle cx="9" cy="20" r="1.4" />
                <circle cx="18" cy="20" r="1.4" />
              </svg>
              {count > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#121212] px-1 text-[11px] font-bold text-[#c8f25a]">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Slide-in menu (left) */}
      <div
        className={`fixed inset-0 z-[80] bg-[#121212]/40 transition-opacity duration-300 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={close}
        aria-hidden
      />
      <aside
        id="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!open}
        className={`fixed inset-y-0 left-0 z-[90] flex w-[88vw] max-w-[400px] flex-col border-r-[1.5px] border-[#121212] bg-[#fff8e7] transition-transform duration-300 ease-out ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b-[1.5px] border-[#121212] px-4 py-2.5">
          <Image src="/assets/logo-main.png" alt="NutriPanda" width={160} height={57} className="h-9 w-auto" />
          <button type="button" aria-label="Close menu" onClick={close} className="flex h-11 w-11 items-center justify-center hover:opacity-70">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-6 pt-5">
          <nav aria-label="Main" className="border-t-[1.5px] border-[#121212]">
            {MAIN_LINKS.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={close}
                className="flex min-h-[52px] items-center justify-between border-b border-[#121212]/15 text-[15px] font-bold uppercase tracking-[0.05em] hover:opacity-70"
              >
                {n.label}
                <span aria-hidden>→</span>
              </Link>
            ))}
          </nav>

          <p className="mb-2 mt-6 text-[12px] font-bold uppercase tracking-[0.08em] text-[#121212]/60">Help</p>
          <div className="flex flex-wrap gap-x-5">
            {HELP_LINKS.map((n) => (
              <Link key={n.href} href={n.href} onClick={close} className="inline-flex min-h-[44px] items-center text-[14px] underline-offset-4 hover:underline">
                {n.label}
              </Link>
            ))}
          </div>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-2 text-[14px] font-semibold"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden className="shrink-0"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z"/></svg> WhatsApp {WHATSAPP_DISPLAY}</a>
          <a href="mailto:contact@nutripanda.in" className="inline-flex min-h-[44px] items-center text-[14px] font-semibold">contact@nutripanda.in</a>
        </div>

        <div className="border-t-[1.5px] border-[#121212] bg-[#c8f25a] px-4 py-3">
          <a href="https://instagram.com/nutripanda_og" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center text-[14px] font-bold uppercase tracking-[0.05em]">
            Follow @nutripanda_og →
          </a>
        </div>
      </aside>
    </>
  );
}
