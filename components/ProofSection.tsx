import { QUALITY_FACTS } from "@/lib/product-content";

// "Don't take our word for it" section. Every number here is a declared,
// lab-checked figure from the pack label (per serving of two gummies).

const NUMBERS = [
  { value: "99 mg", label: "hyaluronic acid per serving of Skin Support" },
  { value: "300 mg", label: "spirulina per serving of Immunity Support" },
  { value: "0 g", label: "added sugar in any gummy" },
  { value: "1", label: "independent lab report for every batch" },
];

const STEPS = [
  {
    title: "Find the QR on your pack",
    body: "Every NutriPanda pack has a 'Scan for the report' QR code on the back panel.",
  },
  {
    title: "Open your batch's lab report",
    body: "It opens the Certificate of Analysis from an independent NABL-accredited lab. We do not test ourselves.",
  },
  {
    title: "Compare it with the label",
    body: "The lab's numbers sit next to the doses we print. If they ever don't match, we want to hear about it.",
  },
];

export default function ProofSection() {
  return (
    <section id="proof" className="w-full scroll-mt-20 bg-[#f7fdf6] px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-3xl font-bold tracking-tight text-gray-900 sm:text-5xl">
            Numbers on the pack.
            <br />
            <span className="text-[#12BC00]">Checked in the lab.</span>
          </h2>
        </div>

        <dl className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:mt-16 lg:grid-cols-4">
          {NUMBERS.map((n) => (
            <div key={n.label} className="text-center">
              <dt className="sr-only">{n.label}</dt>
              <dd>
                <span className="block font-heading text-4xl font-bold text-gray-900 sm:text-5xl">
                  {n.value}
                </span>
                <span className="mx-auto mt-2 block max-w-[12rem] text-xs leading-snug text-gray-600 sm:text-sm">
                  {n.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-14 rounded-3xl bg-white p-6 ring-1 ring-gray-200 sm:mt-20 sm:p-10">
          <h3 className="text-center font-heading text-2xl font-bold text-gray-900 sm:text-3xl">
            Don&apos;t take our word for it. Check your pack.
          </h3>
          <ol className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-8">
            {STEPS.map((step, i) => (
              <li key={step.title} className="flex gap-4 sm:flex-col sm:gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-900 font-heading text-lg font-bold text-white">
                  {i + 1}
                </span>
                <div>
                  <p className="text-base font-bold text-gray-900">{step.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-gray-600">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-8 border-t border-gray-100 pt-6 text-center text-xs text-gray-500 sm:text-sm">
            Made in a GMP-certified facility in India · FSSAI licence no.{" "}
            {QUALITY_FACTS.fssaiLicence}
          </p>
        </div>
      </div>
    </section>
  );
}
