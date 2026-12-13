"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCartStore } from "@/lib/cart/store";
import { getActivePublicCoupon } from "@/lib/utils/coupons";

const NAV = [
  { href: "/products", label: "Shop all" },
  { href: "/#immunity", label: "Immunity" },
  { href: "/#skin", label: "Skin" },
  { href: "/#lab-reports", label: "Lab reports" },
  { href: "/about", label: "Our story" },
];

function TickerItems() {
  const coupon = getActivePublicCoupon();
  const items = [
    coupon ? `${coupon.label} · code ${coupon.code}` : null,
    "Free shipping on all prepaid orders",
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
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          <nav aria-label="Main" className="hidden flex-1 items-center gap-5 whitespace-nowrap text-[13px] font-semibold uppercase tracking-[0.05em] lg:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="inline-flex min-h-[44px] items-center hover:opacity-70">
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex flex-1 lg:hidden">
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="flex h-11 w-11 items-center justify-center"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
          </div>

          <Link href="/" aria-label="NutriPanda home" className="flex shrink-0 justify-center lg:flex-1">
            <Image src="/assets/logo-main.png" alt="NutriPanda" width={160} height={57} priority className="h-10 w-auto sm:h-11" />
          </Link>

          <div className="flex flex-1 items-center justify-end">
            <Link href="/products" aria-label="Shop all gummies" className="hidden h-11 w-11 items-center justify-center sm:flex">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-4-4" />
              </svg>
            </Link>
            <button type="button" onClick={toggleCart} aria-label={`Cart, ${count} items`} className="relative flex h-11 w-11 items-center justify-center">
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

        {open && (
          <nav aria-label="Mobile" className="border-t-[1.5px] border-[#121212] lg:hidden">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className="block border-b border-[#121212]/15 px-5 py-4 text-[15px] font-bold uppercase tracking-[0.05em]"
              >
                {n.label}
              </Link>
            ))}
          </nav>
        )}
      </header>
    </>
  );
}
