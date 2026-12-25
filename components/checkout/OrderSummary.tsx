'use client'

import { useState } from 'react'
import Image from 'next/image'
import type { CartItem } from '@/lib/cart/store'
import { formatPrice } from '@/lib/utils/format'
import { SHIPPING_COST } from '@/lib/utils/constants'

interface OrderSummaryProps {
  items: CartItem[]
  subtotal: number
  discount?: number
  comboDiscount?: number
  couponCode?: string
  codFee?: number
}

export default function OrderSummary({ items, subtotal, discount = 0, comboDiscount = 0, couponCode, codFee = 0 }: OrderSummaryProps) {
  const total = subtotal + SHIPPING_COST + codFee - comboDiscount - discount
  const [open, setOpen] = useState(false)
  const count = items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <div className="rounded-lg border-[1.5px] border-[#121212] bg-white p-4 sm:p-6">
      {/* Phones: one line with the total, so the form is on the first screen */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="order-summary"
        className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left lg:hidden"
      >
        <span className="text-[14px] font-bold">
          Your order · {count} {count === 1 ? 'item' : 'items'}
          <span className="ml-2 text-[13px] font-semibold underline underline-offset-4">{open ? 'Hide' : 'View'}</span>
        </span>
        <span className="text-[17px] font-extrabold">{formatPrice(total)}</span>
      </button>

      <div id="order-summary" className={`${open ? 'block pt-4' : 'hidden'} lg:block lg:pt-0`}>
      <h2 className="mb-4 hidden lg:block text-[20px] font-extrabold uppercase tracking-[0.02em]">Order Summary</h2>

      <div className="space-y-3 mb-5">
        {items.map((item) => (
          <div key={item.productId} className="flex items-center gap-3">
            <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-white border border-[#121212]/10">
              {item.image ? (
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-contain p-1"
                  sizes="56px"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs text-[#666]">
                  No img
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[#121212] truncate">{item.name}</p>
              <p className="text-xs text-[#555]">Qty: {item.quantity}</p>
            </div>
            <span className="text-sm font-semibold text-[#121212] flex-shrink-0">
              {formatPrice(item.price * item.quantity)}
            </span>
          </div>
        ))}
      </div>

      <div className="border-t border-[#121212]/15 pt-4 space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-[#555]">Subtotal</span>
          <span className="font-medium text-[#121212]">{formatPrice(subtotal)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-[#555]">Shipping</span>
          <span className="font-medium text-brand-green">
            {SHIPPING_COST === 0 ? 'Free' : formatPrice(SHIPPING_COST)}
          </span>
        </div>
        {comboDiscount > 0 && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#555]">Combo saving</span>
            <span className="font-medium text-brand-green">-{formatPrice(comboDiscount)}</span>
          </div>
        )}
        {discount > 0 && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#555]">
              Discount{couponCode ? ` (${couponCode})` : ''}
            </span>
            <span className="font-medium text-brand-green">
              -{formatPrice(discount)}
            </span>
          </div>
        )}
        {codFee > 0 && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#555]">COD fee</span>
            <span className="font-medium text-[#121212]">{formatPrice(codFee)}</span>
          </div>
        )}
        <div className="flex items-center justify-between border-t border-[#121212]/15 pt-3 mt-3">
          <span className="text-base font-bold text-[#121212]">Total</span>
          <span className="text-lg font-bold text-[#121212]">{formatPrice(total)}</span>
        </div>
      </div>
      </div>
    </div>
  )
}
