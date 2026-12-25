import Navbar from '@/components/Navbar'

// Instant placeholder shown the moment a visitor taps a link, while the next
// page's data arrives (route-level loading.tsx). It mirrors each page's layout
// so nothing jumps when the real content replaces it. Purely decorative: the
// live region tells screen readers the page is loading.

function Bar({ className = '' }: { className?: string }) {
  return <div className={`rounded-full bg-[#121212]/[0.08] motion-safe:animate-pulse ${className}`} />
}

function Block({ className = '' }: { className?: string }) {
  return <div className={`rounded-[24px] bg-[#121212]/[0.06] motion-safe:animate-pulse ${className}`} />
}

export default function PageSkeleton({ variant }: { variant: 'product' | 'grid' | 'article' }) {
  return (
    <>
      <Navbar />
      <main aria-busy="true" className="px-4 py-6 sm:px-6 sm:py-10">
        <p role="status" className="sr-only">Loading…</p>
        <div aria-hidden className="mx-auto max-w-[1280px]">
          {variant === 'product' && (
            <>
              <Bar className="mb-5 h-3 w-48" />
              <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
                <Block className="aspect-square w-full" />
                <div className="flex flex-col gap-4">
                  <div className="flex gap-2">
                    <Bar className="h-7 w-36" />
                    <Bar className="h-7 w-40" />
                  </div>
                  <Bar className="h-12 w-4/5" />
                  <Bar className="h-12 w-3/5" />
                  <Bar className="mt-2 h-4 w-full" />
                  <Bar className="h-4 w-11/12" />
                  <Bar className="mt-3 h-9 w-28" />
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    <Block className="h-20" />
                    <Block className="h-20" />
                  </div>
                  <Bar className="mt-3 h-14 w-full" />
                </div>
              </div>
            </>
          )}

          {variant === 'grid' && (
            <>
              <Bar className="mb-4 h-3 w-24" />
              <Bar className="h-14 w-72 max-w-full" />
              <Bar className="mt-4 h-4 w-96 max-w-full" />
              <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((n) => (
                  <div key={n} className="flex flex-col gap-3">
                    <Block className="aspect-[4/5] w-full" />
                    <Bar className="h-6 w-3/4" />
                    <Bar className="h-4 w-1/2" />
                  </div>
                ))}
              </div>
            </>
          )}

          {variant === 'article' && (
            <div className="mx-auto max-w-[760px]">
              <Bar className="h-3 w-28" />
              <Bar className="mt-5 h-12 w-full" />
              <Bar className="mt-3 h-12 w-2/3" />
              <Block className="mt-8 aspect-[16/9] w-full" />
              <div className="mt-8 flex flex-col gap-3">
                <Bar className="h-4 w-full" />
                <Bar className="h-4 w-11/12" />
                <Bar className="h-4 w-full" />
                <Bar className="h-4 w-4/5" />
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  )
}
