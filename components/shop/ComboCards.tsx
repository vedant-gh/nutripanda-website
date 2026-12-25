'use client'

import Image from 'next/image'
import { useCartStore } from '@/lib/cart/store'
import { COMBO_SAVING } from '@/lib/utils/combo'
import { formatRupees, productExtras } from '@/components/home/product-extras'
import type { Product } from '@/types/supabase'

/** Combo packs: two packs together, ₹50 off. Coupons still apply on top. */
export default function ComboCards({ products }: { products: Product[] }) {
  const { addItem, openCart } = useCartStore()
  const inStock = products.filter((p) => !p.is_coming_soon && p.inventory_count > 0)
  const imm = inStock.find((p) => productExtras(p).kind === 'immunity')
  const skin = inStock.find((p) => productExtras(p).kind === 'skin')

  const combos: { title: string; line: string; img: string; packs: Product[] }[] = []
  if (imm && skin) combos.push({ title: 'The Duo', line: '1 Immunity + 1 Skin. Inside and out.', img: '/assets/combos/duo.webp', packs: [imm, skin] })
  if (imm && imm.inventory_count >= 2) combos.push({ title: 'Immunity, 30 days', line: '2 packs of Immunity Support.', img: '/assets/combos/immunity.webp', packs: [imm, imm] })
  if (skin && skin.inventory_count >= 2) combos.push({ title: 'Skin, 30 days', line: '2 packs of Skin Support.', img: '/assets/combos/skin.webp', packs: [skin, skin] })
  if (combos.length === 0) return null

  function add(packs: Product[]) {
    const counts = new Map<string, { p: Product; n: number }>()
    for (const p of packs) counts.set(p.id, { p, n: (counts.get(p.id)?.n ?? 0) + 1 })
    for (const { p, n } of counts.values()) addItem(p, n)
    openCart()
  }

  return (
    <section className="mt-16 sm:mt-20" aria-labelledby="combos">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h2 id="combos" className="np-display text-[36px] sm:text-[52px]">
          Combo <em>packs</em>
        </h2>
        <p className="text-[14px] font-semibold text-[#555]">Any 2 packs: ₹50 off. Your coupon still applies on top.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {combos.map((c) => {
          const full = c.packs.reduce((n, p) => n + p.price, 0)
          return (
            <div key={c.title} className="flex flex-col gap-3 rounded-xl border-[1.5px] border-[#121212] bg-white p-6">
              <div className="relative -mx-6 -mt-6 mb-1 aspect-square overflow-hidden rounded-t-[10px] bg-[#faf7f0]">
                <Image
                  src={c.img}
                  alt={`${c.title}: ${c.line}`}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover"
                />
              </div>
              <p className="np-display text-[30px] leading-none">{c.title}</p>
              <p className="text-[15px] text-[#3d3d3d]">{c.line} 30 days of gummies.</p>
              <p className="mt-auto flex items-baseline gap-2">
                <span className="np-num text-[28px]">{formatRupees(full - COMBO_SAVING)}</span>
                <span className="text-[15px] text-[#666] line-through">{formatRupees(full)}</span>
                <span className="rounded-full bg-[#c8f25a] px-2.5 py-0.5 text-[12px] font-bold">Save ₹50</span>
              </p>
              <button
                type="button"
                onClick={() => add(c.packs)}
                className="min-h-[48px] rounded-full border-[1.5px] border-[#121212] bg-[#c8f25a] px-5 text-[14px] font-extrabold uppercase tracking-[0.08em]"
              >
                Add combo
              </button>
            </div>
          )
        })}
      </div>
    </section>
  )
}
