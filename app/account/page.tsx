import { cookies } from 'next/headers'
import Link from 'next/link'
import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { verifySessionToken, SESSION_COOKIE } from '@/lib/customer-auth'
import { getOrdersByEmail } from '@/lib/supabase/queries'
import OrderCard from './OrderCard'
import LoginForm from './LoginForm'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'My Orders',
  robots: { index: false, follow: false },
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
  const all = await getOrdersByEmail(email)
  // Hide checkouts that never got paid; they were never real orders.
  const orders = all.filter((o) => !(o.payment_method === 'prepaid' && o.payment_status === 'failed'))
  const isActive = (o: (typeof orders)[number]) =>
    o.order_status === 'confirmed' || o.order_status === 'processing' || o.order_status === 'shipped'
  const active = orders.filter(isActive)
  const past = orders.filter((o) => !isActive(o))

  return (
    <>
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="np-display text-[44px] sm:text-[60px] lg:text-[72px]">
            My orders
          </h1>
          <p className="mt-1 text-sm text-[#555]">Signed in as {email}</p>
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
        <div className="rounded-xl border border-dashed border-[#121212]/25 bg-[#fff1cf] px-6 py-16 text-center">
          <p className="text-[15px] text-[#555]">No orders found for this email yet.</p>
          <p className="mt-1 text-[13px] text-[#777]">Ordered with a different email? Log out and use that one.</p>
          <Link
            href="/products"
            className="mt-5 inline-flex min-h-[48px] items-center rounded-full border-[1.5px] border-[#121212] bg-[#c8f25a] px-6 text-sm font-extrabold uppercase tracking-[0.08em] text-[#121212]"
          >
            Shop now
          </Link>
        </div>
      ) : (
        <>
          {active.length > 0 && (
            <section aria-labelledby="active-orders" className="mb-10">
              <h2 id="active-orders" className="mb-3 text-[13px] font-bold uppercase tracking-[0.08em] text-[#555]">
                On the way
              </h2>
              <div className="space-y-4">
                {active.map((order, i) => (
                  <OrderCard key={order.id} order={order} defaultOpen={i === 0} />
                ))}
              </div>
            </section>
          )}
          {past.length > 0 && (
            <section aria-labelledby="past-orders">
              <h2 id="past-orders" className="mb-3 text-[13px] font-bold uppercase tracking-[0.08em] text-[#555]">
                Order history
              </h2>
              <div className="space-y-4">
                {past.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </>
  )
}
