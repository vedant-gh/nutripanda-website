import Image from 'next/image'
import Link from 'next/link'
import type { Order } from '@/types/supabase'
import { formatPrice } from '@/lib/utils/format'
import { whatsappLink } from '@/lib/contact'
import { MailIcon, WhatsAppIcon } from '@/components/ContactIcons'

const STEPS = ['Order placed', 'Packing', 'Shipped', 'Delivered'] as const
const STEP_INDEX: Record<string, number> = { confirmed: 0, processing: 1, shipped: 2, delivered: 3 }

function fmtDate(value?: string | null) {
  if (!value) return null
  return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function safeUrl(value?: string | null) {
  if (!value) return null
  try {
    const u = new URL(value)
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : null
  } catch {
    return null
  }
}

function headline(order: Order) {
  if (order.order_status === 'cancelled') {
    return order.payment_status === 'refunded'
      ? 'This order was cancelled and your payment has been refunded.'
      : 'This order was cancelled.'
  }
  if (order.payment_method === 'prepaid' && order.payment_status === 'pending') {
    return 'We are waiting for your payment to be confirmed.'
  }
  if (order.payment_method === 'prepaid' && order.payment_status === 'failed') {
    return 'Your payment did not go through, so this order was not placed.'
  }
  switch (order.order_status) {
    case 'confirmed':
      return 'We have your order and will start packing it soon.'
    case 'processing':
      return 'Your gummies are being packed.'
    case 'shipped':
      return order.courier_name ? `On its way with ${order.courier_name}.` : 'On its way to you.'
    case 'delivered':
      return 'Delivered. Two gummies a day, and enjoy!'
    default:
      return ''
  }
}

function paymentLabel(order: Order) {
  if (order.payment_status === 'refunded') return 'Refunded'
  if (order.payment_method === 'cod') return order.payment_status === 'paid' ? 'Paid on delivery' : 'Pay on delivery'
  if (order.payment_status === 'paid') return 'Paid online'
  if (order.payment_status === 'failed') return 'Payment failed'
  return 'Payment pending'
}

export default function OrderCard({ order, defaultOpen }: { order: Order; defaultOpen?: boolean }) {
  const cancelled = order.order_status === 'cancelled'
  const current = STEP_INDEX[order.order_status] ?? 0
  const stepDates = [
    fmtDate(order.created_at),
    null,
    fmtDate(order.shipped_at),
    fmtDate(order.shipment_delivered_at),
  ]
  const itemCount = order.items.reduce((n, i) => n + i.quantity, 0)
  const trackUrl = safeUrl(order.tracking_url)
  const addr = order.shipping_address
  const helpHref = `mailto:contact@nutripanda.in?subject=${encodeURIComponent(`Help with order #${order.order_number}`)}`

  return (
    <details open={defaultOpen} className="group rounded-xl border-[1.5px] border-[#121212] bg-white">
      <summary className="flex min-h-[44px] cursor-pointer list-none items-start justify-between gap-3 p-5 sm:p-6 [&::-webkit-details-marker]:hidden">
        <div>
          <p className="text-[15px] font-extrabold">Order #{order.order_number}</p>
          <p className="mt-0.5 text-[13px] text-[#555]">
            {fmtDate(order.created_at)} · {itemCount} {itemCount === 1 ? 'item' : 'items'} · {formatPrice(order.total_amount)}
            {order.payment_method === 'cod' ? ' · Cash on delivery' : ''}
          </p>
          <p className="mt-2 text-[14px] font-semibold text-[#121212]">{headline(order)}</p>
        </div>
        <span className="flex shrink-0 items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 text-[12px] font-bold capitalize ${
              cancelled
                ? 'bg-red-50 text-red-700'
                : order.order_status === 'delivered'
                  ? 'bg-[#c8f25a] text-[#121212]'
                  : 'bg-[#fff1cf] text-[#121212]'
            }`}
          >
            {order.order_status === 'confirmed' ? 'Placed' : order.order_status === 'processing' ? 'Packing' : order.order_status}
          </span>
          <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="transition-transform group-open:rotate-180">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </summary>

      <div className="border-t border-[#121212]/10 px-5 pb-6 pt-5 sm:px-6">
        {!cancelled && (
          <ol className="relative mb-6 grid grid-cols-4 gap-1" aria-label="Order progress">
            {STEPS.map((label, i) => {
              const done = i <= current
              return (
                <li key={label} className="relative flex flex-col items-center text-center">
                  {i > 0 && (
                    <span
                      aria-hidden
                      className={`absolute right-1/2 top-[13px] h-[3px] w-full ${i <= current ? 'bg-[#15803d]' : 'bg-[#121212]/15'}`}
                    />
                  )}
                  <span
                    className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full text-[12px] font-bold ${
                      done ? 'bg-[#15803d] text-white' : 'border-2 border-[#121212]/20 bg-white text-[#999]'
                    } ${i === current ? 'ring-4 ring-[#c8f25a]' : ''}`}
                  >
                    {done ? (
                      <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    ) : (
                      i + 1
                    )}
                  </span>
                  <span className={`mt-2 text-[12px] font-semibold sm:text-[13px] ${done ? 'text-[#121212]' : 'text-[#888]'}`}>{label}</span>
                  {stepDates[i] && done && <span className="text-[11px] text-[#666]">{stepDates[i]}</span>}
                  <span className="sr-only">{done ? (i === current ? '(current step)' : '(done)') : '(not yet)'}</span>
                </li>
              )
            })}
          </ol>
        )}

        {(order.awb_number || trackUrl) && !cancelled && (
          <div className="mb-6 flex flex-col gap-3 rounded-lg bg-[#fff8e7] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-[14px]">
              {order.courier_name && <p className="font-bold">{order.courier_name}</p>}
              {order.awb_number && <p className="text-[#555]">Tracking number: <span className="font-mono font-semibold text-[#121212]">{order.awb_number}</span></p>}
              {order.shipment_status && <p className="text-[#555]">Latest update: {order.shipment_status}</p>}
            </div>
            {trackUrl && (
              <a
                href={trackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#121212] px-5 text-[14px] font-bold text-white"
              >
                Track package
              </a>
            )}
          </div>
        )}

        <ul className="divide-y divide-[#121212]/10">
          {order.items.map((item) => (
            <li key={item.productId + item.name} className="flex items-center gap-4 py-3">
              {item.image ? (
                <Image src={item.image} alt="" width={56} height={56} className="h-14 w-14 rounded-md bg-[#fff8e7] object-contain" />
              ) : (
                <span className="h-14 w-14 rounded-md bg-[#fff8e7]" />
              )}
              <span className="flex-1 text-[14px]">
                <span className="font-semibold">{item.name}</span>
                <span className="block text-[#555]">Qty {item.quantity}</span>
              </span>
              <span className="text-[14px] font-semibold">{formatPrice(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>

        <dl className="mt-3 space-y-1 border-t border-[#121212]/10 pt-3 text-[14px]">
          <div className="flex justify-between"><dt className="text-[#555]">Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
          {order.discount > 0 && <div className="flex justify-between"><dt className="text-[#555]">Discount{order.coupon_code ? ` (${order.coupon_code})` : ''}</dt><dd>-{formatPrice(order.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-[#555]">Shipping</dt><dd>{order.shipping_cost > 0 ? formatPrice(order.shipping_cost) : 'Free'}</dd></div>
          {order.cod_fee > 0 && <div className="flex justify-between"><dt className="text-[#555]">COD fee</dt><dd>{formatPrice(order.cod_fee)}</dd></div>}
          <div className="flex justify-between pt-1 text-[15px] font-extrabold"><dt>Total</dt><dd>{formatPrice(order.total_amount)}</dd></div>
          <div className="flex justify-between text-[13px] text-[#555]">
            <dt>Payment</dt>
            <dd>{paymentLabel(order)}</dd>
          </div>
        </dl>

        {addr && (
          <div className="mt-4 rounded-lg bg-[#fff8e7] p-4 text-[14px]">
            <p className="font-bold">Delivering to</p>
            <p className="mt-1 text-[#3d3d3d]">
              {order.customer_name}, {addr.line1}
              {addr.line2 ? `, ${addr.line2}` : ''}, {addr.city}, {addr.state} {addr.pincode}
            </p>
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-3">
          {order.items[0]?.slug && (
            <Link
              href={`/products/${order.items[0].slug}`}
              className="inline-flex min-h-[44px] items-center rounded-full border-[1.5px] border-[#121212] bg-[#c8f25a] px-5 text-[14px] font-extrabold"
            >
              Buy again
            </Link>
          )}
          <a
            href={whatsappLink(`Hi NutriPanda, I need help with order #${order.order_number}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center rounded-full border-[1.5px] border-[#121212] px-5 text-[14px] font-bold"
          >
            <WhatsAppIcon size={18} className="mr-2" />
            Need help? WhatsApp us
          </a>
          <a href={helpHref} className="inline-flex min-h-[44px] items-center px-2 text-[14px] font-semibold underline underline-offset-4">
            <MailIcon className="mr-1.5" />
            Email instead
          </a>
        </div>
      </div>
    </details>
  )
}
