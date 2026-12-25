import type { ProductContent } from '@/lib/product-content'

/** "How to use": three plain steps, like the bigger D2C brands show right under the buy box. */
export function ProductHowToUse({ kind }: { kind: 'immunity' | 'skin' | 'other' }) {
  const steps = [
    { n: 1, title: 'Take 2 gummies a day', body: 'Adults: 2 gummies a day. Children above 12: 1 gummy a day. Not for children under 12.' },
    { n: 2, title: 'Chew, any time that suits you', body: 'With breakfast or after a meal works well. Keep it at the same time so it becomes a habit.' },
    {
      n: 3,
      title: 'Stay with it',
      body:
        kind === 'skin'
          ? 'Skin care from the inside is a daily habit. Take it every day along with water, sleep and sunscreen.'
          : 'Daily support works best when it is daily. One pack lasts 15 days; two packs cover a month.',
    },
  ]
  return (
    <section aria-labelledby="how-to-use" className="border-t-[1.5px] border-[#121212] px-4 py-14 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-[1280px]">
        <h2 id="how-to-use" className="np-display text-[36px] sm:text-[52px]">How to use</h2>
        <ol className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="rounded-xl border-[1.5px] border-[#121212] bg-white p-5">
              <span className="np-num text-[32px] leading-none text-[#12BC00]">{s.n}</span>
              <h3 className="mt-2 text-[17px] font-extrabold">{s.title}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-[#3d3d3d]">{s.body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-[13px] text-[#555]">Store in a cool, dry place. This is a nutraceutical, not a medicine. Ask your doctor if you are pregnant, nursing or on medication.</p>
      </div>
    </section>
  )
}

/** "The numbers": the lab-verified figures in big type. Only shows results from the lab report. */
export function ProductLabNumbers({ content }: { content: ProductContent }) {
  const rows = (content.labResults ?? []).filter((r) => /\d/.test(r.label) || /not detected/i.test(r.result)).slice(0, 3)
  if (rows.length === 0) return null
  return (
    <section aria-labelledby="lab-numbers" className="border-t-[1.5px] border-[#121212] bg-[#121212] px-4 py-14 text-[#fff8e7] sm:px-6 sm:py-16">
      <div className="mx-auto max-w-[1280px]">
        <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-[#c8f25a]">Numbers don&apos;t lie</p>
        <h2 id="lab-numbers" className="np-display mt-2 text-[36px] sm:text-[52px]">Checked by an independent lab</h2>
        <ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {rows.map((r) => (
            <li key={r.test} className="border-t border-[#fff8e7]/25 pt-5">
              <div className="np-num text-[44px] leading-none text-[#c8f25a] sm:text-[56px]">
                {/not detected/i.test(r.result) ? '0' : r.label.replace(/\s+/g, ' ')}
              </div>
              <p className="mt-2 text-[16px] font-bold">{r.test}</p>
              <p className="mt-1 text-[14px] text-[#fff8e7]/75">Lab result: {r.result}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[12px] text-[#fff8e7]/60">Per serving of 2 gummies, as reported in an independent lab&apos;s Certificate of Analysis.</p>
      </div>
    </section>
  )
}
