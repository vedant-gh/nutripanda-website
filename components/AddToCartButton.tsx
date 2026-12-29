"use client";

import { useCartStore } from "@/lib/cart/store";
import type { Product } from "@/types/supabase";
import type { ReactNode } from "react";
import toast from "react-hot-toast";
import { trackAddToCart } from "@/lib/posthog/events";
import { Check } from "lucide-react";
import { useMagnetic } from "@/lib/motion/hooks";
import { useProgressAction } from "@/lib/motion/useProgressAction";

interface AddToCartButtonProps {
  product: Product;
  className?: string;
  children?: ReactNode;
  ariaLabel?: string;
}

export default function AddToCartButton({ product, className, children, ariaLabel }: AddToCartButtonProps) {
  const { addItem, openCart } = useCartStore();
  const outOfStock = product.inventory_count <= 0;
  const magnet = useMagnetic<HTMLButtonElement>();
  const progress = useProgressAction();

  function handleClick() {
    if (outOfStock) return;
    addItem(product);
    openCart();
    toast.success(`${product.name} added to cart`);
    trackAddToCart({
      product_id: product.id,
      product_name: product.name,
      price: product.price,
      quantity: 1,
      color_theme: product.color_theme,
    });
  }

  return (
    <button
      type="button"
      ref={magnet}
      onClick={() => progress.run(handleClick)}
      disabled={outOfStock}
      aria-label={ariaLabel}
      aria-live="polite"
      className={`relative overflow-hidden ${
        className ??
        "inline-flex items-center justify-center rounded-full bg-brand-green px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
      }`}
    >
      {/* Button to progress: fill sweeps across, then a tick. */}
      {progress.state !== "idle" && <span aria-hidden className="np-fill absolute inset-0 bg-[#121212]" />}
      <span className={`relative inline-flex items-center justify-center gap-1.5 ${progress.state !== "idle" ? "text-[#c8f25a]" : ""}`}>
        {progress.state === "done" ? (
          <>
            <Check className="np-pop h-4 w-4" strokeWidth={3} aria-hidden /> Added
          </>
        ) : progress.state === "working" ? (
          "Adding…"
        ) : (
          children ?? (outOfStock ? "Out of Stock" : "Add to Cart")
        )}
      </span>
    </button>
  );
}
