import { cookies } from 'next/headers'
import Link from 'next/link'
import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { verifySessionToken, SESSION_COOKIE } from '@/lib/customer-auth'
import { getOrdersByEmail } from '@/lib/supabase/queries'
import { formatPrice } from '@/lib/utils/format'
import LoginForm from './LoginForm'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'My Orders',
  robots: { index: false, follow: false },
}

const STATUS_STYLES: Record<string, string> = {
  confirmed: 'bg-blue-50 text-blue-700',
  processing: 'bg-amber-50 text-amber-700',
  shipped: 'bg-indigo-50 text-indigo-700',
  delivered: 'bg-green-50 text-green-700',
  cancelled: 'bg-red-50 text-red-700',
}

export default async function AccountPage() {
  const cookieStore = await cookies()
  const email = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value)

  return (
    <div className="min-h-screen bg-[#fff8e7] text-[#121212]">
      <Navbar />
      <main className="mx-auto min-h-[60vh] max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {email ? <OrdersView email={email} /> : <LoginForm />}
      </main>
      <Footer />
    </div>
  )
}

async function OrdersView({ email }: { email: string }) {
  const orders = await getOrdersByEmail(email)

  return (
    <>
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="np-display text-[44px] sm:text-[60px] lg:text-[72px]">
            My Orders
          </h1>
          <p className="mt-1 text-sm text-[#555]">{email}</p>
        </div>
        <form action="/api/account/logout" method="post">
          <button
            type="submit"
            className="shrink-0 rounded-full border border-[#121212]/40 px-4 py-2 text-sm font-medium text-[#3d3d3d] transition-colors hover:border-gray-400 hover:text-[#121212]"
          >
            Log out
          </button>
        </form>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#121212]/15 bg-[#fff1cf] py-16 text-center">
          <p className="text-sm text-[#555]">No orders found for this email yet.</p>
          <Link
            href="/products"
            className="mt-4 inline-flex min-h-[48px] items-center rounded-full border-[1.5px] border-[#121212] bg-[#c8f25a] font-extrabold uppercase tracking-[0.08em] text-[#121212] hover:bg-[#b5e43f] px-6 text-sm"
          >
            Shop now
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const itemCount = order.items.reduce((n, i) => n + i.quantity, 0)
            const date = new Date(order.created_at).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })
            return (
              <article
                key={order.id}
                className="rounded-lg border-[1.5px] border-[#121212] bg-white p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-[#121212]">#{order.order_number}</p>
                    <p className="mt-0.5 text-xs text-[#555]">
                      {date} · {itemCount} {itemCount === 1 ? 'item' : 'items'}
                      {order.payment_method === 'cod' ? ' · COD' : ''}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold capitalize ${
                      STATUS_STYLES[order.order_status] ?? 'bg-gray-100 text-[#2b2b2b]'
                    }`}
                  >
                    {order.order_status}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#121212]/10 pt-3">
                  <span className="truncate text-xs text-[#555]">
                    {order.items.map((i) => i.name).join(', ')}
                  </span>
                  <span className="shrink-0 text-sm font-bold text-[#121212]">
                    {formatPrice(order.total_amount)}
                  </span>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}
