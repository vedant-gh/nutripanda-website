"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { comboCount, comboDiscount } from "@/lib/utils/combo";
import { useCartStore } from "@/lib/cart/store";
import { formatPrice } from "@/lib/utils/format";
import { X, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { trackCartOpened, trackRemoveFromCart } from "@/lib/posthog/events";
import { getActivePublicCoupons } from "@/lib/utils/coupons";
import { formatRupees } from "@/components/home/product-extras";
import { MAGIC_CHECKOUT_ENABLED, loadMagicScript, openMagicCheckout } from "@/lib/razorpay/magic-client";
import { useHoldToConfirm, useMagnetic } from "@/lib/motion/hooks";
import { getActiveExitOffer, type ExitOffer } from "@/lib/exit-offer-client";
import toast from "react-hot-toast";

export default function CartDrawer() {
  const { items, isOpen, isHydrated, closeCart, removeItem, updateQuantity, getItemCount, getSubtotal } =
    useCartStore();
  const router = useRouter();
  const [opening, setOpening] = useState(false);
  const checkoutMagnet = useMagnetic<HTMLButtonElement>();
  const [exitOffer, setExitOffer] = useState<ExitOffer | null>(null);

  // Show (and auto-apply) an unexpired exit-popup code.
  useEffect(() => {
    const sync = () => setExitOffer(getActiveExitOffer());
    sync();
    window.addEventListener("np-exit-offer", sync);
    return () => window.removeEventListener("np-exit-offer", sync);
  }, [isOpen]);

  // Warm up Razorpay's checkout script as soon as the cart opens.
  useEffect(() => {
    if (isOpen && MAGIC_CHECKOUT_ENABLED) loadMagicScript().catch(() => {});
  }, [isOpen]);

  async function startCheckout() {
    if (opening) return;
    setOpening(true);
    const opened = await openMagicCheckout({
      items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      subtotal: getSubtotal(),
      couponCode: getActiveExitOffer()?.code,
      navigate: (path) => {
        closeCart();
        router.push(path);
      },
      onClose: () => setOpening(false),
    });
    if (!opened) {
      closeCart();
      router.push("/checkout");
    }
  }

  // Lock body scroll when drawer is open + track cart opened
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      trackCartOpened(getItemCount(), getSubtotal());
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen, getItemCount, getSubtotal]);

  const hydratedItems = isHydrated ? items : [];
  const itemCount = isHydrated ? getItemCount() : 0;
  const grossSubtotal = isHydrated ? getSubtotal() : 0;
  const combo = Math.min(comboDiscount(itemCount), grossSubtotal);
  // Coupon tiers are checked against the price after the combo saving.
  const subtotal = grossSubtotal - combo;

  // Offer progress: the next public coupon tier the cart hasn't reached yet.
  const tiers = getActivePublicCoupons().slice().sort((a, b) => a.minSubtotal - b.minSubtotal);
  const unlocked = tiers.filter((c) => subtotal >= c.minSubtotal).pop();
  const next = tiers.find((c) => subtotal < c.minSubtotal);
  const progress = next ? Math.min(100, Math.round((subtotal / next.minSubtotal) * 100)) : 100;

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div className="fixed inset-0 z-[60] bg-[#121212]/50" onClick={closeCart} aria-hidden />
      )}

      {/* Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Cart"
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`fixed right-0 top-0 z-[70] flex h-full w-full max-w-md flex-col border-l-[1.5px] border-[#121212] bg-[#fff8e7] text-[#121212] transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b-[1.5px] border-[#121212] px-5 py-4">
          <h2 className="np-display text-[30px]">
            Your <em>cart</em> {itemCount > 0 && <span className="text-[20px]">({itemCount})</span>}
          </h2>
          <button
            type="button"
            onClick={closeCart}
            className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[#121212]/5"
            aria-label="Close cart"
          >
            <X size={22} />
          </button>
        </div>

        {/* Offer progress */}
        {hydratedItems.length > 0 && tiers.length > 0 && (
          <div className="border-b-[1.5px] border-[#121212] bg-[#c8f25a] px-5 py-3">
            <p className="text-[13px] font-semibold leading-snug">
              {next ? (
                <>
                  Add <strong>{formatPrice(next.minSubtotal - subtotal)}</strong> more for{" "}
                  <strong>{formatRupees(next.amountOff)} off</strong> with code <strong>{next.code}</strong>
                </>
              ) : (
                <>Unlocked: <strong>{formatRupees(unlocked!.amountOff)} off</strong> with code <strong>{unlocked!.code}</strong></>
              )}
            </p>
            {next && unlocked && (
              <p className="mt-0.5 text-[12px]">
                {formatRupees(unlocked.amountOff)} off unlocked now with <strong>{unlocked.code}</strong>
              </p>
            )}
            <div className="mt-2 h-2 overflow-hidden rounded-full border border-[#121212] bg-[#fff8e7]">
              <div className="h-full bg-[#121212] transition-[width] duration-500" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        {/* Items */}
        {hydratedItems.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-5 text-center">
            <ShoppingBag size={44} strokeWidth={1.5} className="text-[#121212]/30" aria-hidden />
            <p className="np-display text-[30px]">Your cart is <em>empty</em></p>
            <p className="text-[15px] text-[#555]">Add some gummies to get started.</p>
            <Link
              href="/products"
              onClick={closeCart}
              className="mt-2 inline-flex min-h-[50px] items-center rounded-full bg-[#121212] px-7 text-[14px] font-extrabold uppercase tracking-[0.08em] text-[#c8f25a]"
            >
              Shop gummies
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <ul className="space-y-3">
                {hydratedItems.map((item) => (
                  <li key={item.productId} className="flex gap-4 rounded-lg border-[1.5px] border-[#121212] bg-white p-3">
                    <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-md bg-[#f6f4ee]">
                      {item.image ? (
                        <Image src={item.image} alt={item.name} fill className="object-contain p-1" sizes="80px" />
                      ) : null}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeCart}
                          className="line-clamp-2 text-[14px] font-extrabold uppercase leading-tight hover:underline"
                        >
                          {item.name}
                        </Link>
                        <HoldToRemove
                          label={`Remove ${item.name}`}
                          onRemove={() => {
                            removeItem(item.productId);
                            trackRemoveFromCart({ product_id: item.productId, product_name: item.name });
                          }}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center rounded-full border-[1.5px] border-[#121212]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                            className="flex h-9 w-9 items-center justify-center"
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            <Minus size={14} />
                          </button>
                          <span className="w-6 text-center text-[14px] font-bold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                            disabled={item.quantity >= item.maxStock}
                            className="flex h-9 w-9 items-center justify-center disabled:cursor-not-allowed disabled:opacity-30"
                            aria-label={`Increase quantity of ${item.name}`}
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <span className="np-num text-[18px]">{formatPrice(item.price * item.quantity)}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Footer */}
            <div className="border-t-[1.5px] border-[#121212] px-5 pb-5 pt-4">
              {exitOffer && (
                <p className="mb-2 rounded-md border-[1.5px] border-dashed border-[#121212] bg-white px-3 py-2 text-[13px] font-bold">
                  Extra ₹50 code <span className="np-num tracking-[0.04em]">{exitOffer.code}</span> applies at checkout
                </p>
              )}
              {combo > 0 ? (
                <p className="mb-2 rounded-md bg-[#c8f25a] px-3 py-2 text-[13px] font-bold">
                  Combo applied: ₹{combo / 100} off{comboCount(itemCount) > 1 ? ` (${comboCount(itemCount)} combos)` : ""}
                </p>
              ) : itemCount === 1 ? (
                <p className="mb-2 rounded-md bg-[#fff1cf] px-3 py-2 text-[13px] font-semibold">
                  Add 1 more pack and save ₹50 as a combo.
                </p>
              ) : null}
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[15px] font-semibold">Subtotal</span>
                <span className="flex items-baseline gap-2">
                  {combo > 0 && <span className="text-[14px] text-[#666] line-through">{formatPrice(grossSubtotal)}</span>}
                  <span className="np-num text-[24px]">{formatPrice(subtotal)}</span>
                </span>
              </div>
              {MAGIC_CHECKOUT_ENABLED ? (
                <button
                  ref={checkoutMagnet}
                  type="button"
                  onClick={() => void startCheckout()}
                  disabled={opening}
                  className="flex min-h-[54px] w-full items-center justify-center rounded-full border-[1.5px] border-[#121212] bg-[#c8f25a] text-[15px] font-extrabold uppercase tracking-[0.1em] text-[#121212] hover:bg-[#b5e43f] disabled:opacity-70"
                >
                  {opening ? "Opening checkout…" : `Checkout · ${formatPrice(subtotal)}`}
                </button>
              ) : (
                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="flex min-h-[54px] w-full items-center justify-center rounded-full border-[1.5px] border-[#121212] bg-[#c8f25a] text-[15px] font-extrabold uppercase tracking-[0.1em] text-[#121212] hover:bg-[#b5e43f]"
                >
                  Checkout
                </Link>
              )}
              <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[12px] font-semibold text-[#3d3d3d]">
                <li>Arrives in 5–9 business days</li>
                <li aria-hidden>·</li>
                <li>Free shipping on prepaid</li>
                <li aria-hidden>·</li>
                <li>Cash on delivery available (+₹20)</li>
                <li aria-hidden>·</li>
                <li>Lab tested every batch</li>
              </ul>
            </div>
          </>
        )}
      </div>
    </>
  );
}

/** Hold to confirm: press and hold the bin to remove an item, so a stray tap never empties the cart. */
function HoldToRemove({ label, onRemove }: { label: string; onRemove: () => void }) {
  const hold = useHoldToConfirm(onRemove, () => toast("Press and hold to remove", { id: "hold-remove", duration: 1800 }));
  return (
    <button
      type="button"
      {...hold}
      className="relative -mr-1 -mt-1 flex h-11 w-11 shrink-0 touch-none select-none items-center justify-center rounded-full text-[#555] hover:bg-[#121212]/5 hover:text-[#b91c1c]"
      aria-label={`${label} (press and hold)`}
      title="Press and hold to remove"
    >
      <svg viewBox="0 0 36 36" className="pointer-events-none absolute inset-0.5 -rotate-90" aria-hidden>
        <circle cx="18" cy="18" r="15.9" fill="none" stroke="#b91c1c" strokeWidth="2.2" pathLength={100} className="np-hold-ring" />
      </svg>
      <Trash2 size={16} />
    </button>
  );
}
