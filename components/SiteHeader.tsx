"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { NEW_YEAR, isNewYearSeason } from "@/lib/seasonal";
import Link from "next/link";
import { whatsappLink, WHATSAPP_DISPLAY } from "@/lib/contact";
import Image from "next/image";
import { useCartStore } from "@/lib/cart/store";
import { getActivePublicCoupons } from "@/lib/utils/coupons";
import { InstagramIcon, MailIcon, WhatsAppIcon } from "@/components/ContactIcons";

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

const noopSubscribe = () => () => {};
const isNewYearSeasonNow = () => isNewYearSeason();

function TickerItems() {
  // New Year greeting at the front of the ticker while the season is on (client only, avoids a hydration mismatch).
  const newYear = useSyncExternalStore(noopSubscribe, isNewYearSeasonNow, () => false);
  const items = [
    ...(newYear ? [`🎆 Happy New Year ${NEW_YEAR.year} from NutriPanda`, "New year, new routine · start yours today"] : []),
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
              onClick={(event) => {
                // Origin-aware menu: remember where the MENU button is, so the drawer grows from it.
                const r = event.currentTarget.getBoundingClientRect();
                document.documentElement.style.setProperty("--np-menu-x", `${Math.round(r.left + r.width / 2)}px`);
                document.documentElement.style.setProperty("--np-menu-y", `${Math.round(r.top + r.height / 2)}px`);
                setOpen(true);
              }}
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
        data-open={open ? "true" : "false"}
        className="np-menu fixed inset-y-0 left-0 z-[90] flex w-[88vw] max-w-[400px] flex-col border-r-[1.5px] border-[#121212] bg-[#fff8e7]"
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
            {MAIN_LINKS.map((n, i) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={close}
                style={{ animationDelay: `${60 + i * 35}ms` }}
                className="np-menu-item flex min-h-[52px] items-center justify-between border-b border-[#121212]/15 text-[15px] font-bold uppercase tracking-[0.05em] hover:opacity-70"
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
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-2 text-[14px] font-semibold"><WhatsAppIcon size={20} /> WhatsApp {WHATSAPP_DISPLAY}</a>
          <a href="mailto:contact@nutripanda.in" className="inline-flex min-h-[44px] items-center gap-2 text-[14px] font-semibold"><MailIcon size={20} />contact@nutripanda.in</a>
        </div>

        <div className="border-t-[1.5px] border-[#121212] bg-[#c8f25a] px-4 py-3">
          <a href="https://instagram.com/nutripanda_og" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-2 text-[14px] font-bold uppercase tracking-[0.05em]">
            <InstagramIcon size={18} />
            Follow @nutripanda_og →
          </a>
        </div>
      </aside>
    </>
  );
}
