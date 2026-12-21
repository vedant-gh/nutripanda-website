"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Product } from "@/types/supabase";
import { productExtras, formatRupees } from "@/components/home/product-extras";

/**
 * Phone-only bar that keeps both gummies one tap away while someone reads.
 * Hidden on the first screen and whenever a section marked `data-buy` (which
 * already has its own buy buttons) or the footer is in view.
 */
export default function ShopBar({ products }: { products: Product[] }) {
  const [show, setShow] = useState(false);
  const items = products.filter((p) => !p.is_coming_soon && p.inventory_count > 0).slice(0, 2);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const covered = [...document.querySelectorAll("[data-buy], footer")].some((el) => {
        const r = el.getBoundingClientRect();
        return r.top < vh - 80 && r.bottom > 120;
      });
      setShow(window.scrollY > vh * 0.8 && !covered);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <nav
      aria-label="Shop gummies"
      inert={!show}
      className={`fixed inset-x-0 bottom-0 z-40 border-t-[1.5px] border-[#121212] bg-[#fff8e7] px-3 pb-[max(0.625rem,env(safe-area-inset-bottom))] pt-2.5 transition-transform duration-300 motion-reduce:transition-none lg:hidden ${show ? "translate-y-0" : "translate-y-full"}`}
    >
      <div className="mx-auto flex max-w-[640px] gap-2.5">
        {items.map((p) => {
          const { kind } = productExtras(p);
          const label = kind === "immunity" ? "Immunity" : kind === "skin" ? "Skin" : p.name;
          return (
            <Link
              key={p.id}
              href={`/products/${p.slug}`}
              className="flex min-h-[48px] min-w-0 flex-1 items-center justify-center gap-2 rounded-full border-[1.5px] border-[#121212] bg-[#c8f25a] px-3 text-[13px] font-extrabold uppercase tracking-[0.04em] text-[#121212]"
            >
              <span className="truncate">{label}</span>
              <span className="np-num text-[16px]">{formatRupees(p.price)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
