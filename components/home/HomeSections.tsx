import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/supabase";
import { SpotlightBuy } from "@/components/home/HomeProducts";
import { FAQS } from "@/lib/faq-data";

function Check() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#12BC00" strokeWidth="2.6" aria-hidden>
      <path d="M5 12l5 5 9-10" />
    </svg>
  );
}

export function HomeHero() {
  return (
    <section className="relative overflow-hidden border-b-[1.5px] border-[#121212] bg-[#c8f25a]">
      {/* Studio photo: tall crop on phones, wide crop from lg up */}
      <Image
        src="/assets/home/hero-studio-desktop.webp"
        alt="Skin Support and Immunity Support Gummies boxes on a lime studio set with green gummy bears"
        fill
        priority
        sizes="100vw"
        className="hidden object-cover object-right lg:block"
      />
      <div className="relative mx-auto flex max-w-[1280px] flex-col px-4 pt-8 sm:px-6 lg:min-h-[640px] lg:justify-center lg:pb-16 lg:pt-14 xl:min-h-[700px]">
        <div className="flex w-full min-w-0 flex-col gap-5 lg:max-w-[560px] lg:gap-6">
          <p className="self-start rounded-full bg-[#121212] px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[#c8f25a] sm:text-[12px]">
            Vegan immunity &amp; skin gummies · Made in India
          </p>
          <h1 className="np-display text-[54px] sm:text-[80px] lg:text-[96px]">
            Gummies with <em className="text-[#15803d]">nothing</em> to hide.
          </h1>
          <p className="max-w-[520px] text-[17px] leading-relaxed sm:text-[20px]">
            Real doses, <strong>printed on every pack.</strong> Every batch is tested by an NABL-accredited lab, so you can scan the QR and read the report yourself.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="#shop" className="inline-flex min-h-[54px] items-center rounded-full bg-[#121212] px-8 text-[14px] font-extrabold uppercase tracking-[0.08em] text-[#c8f25a] hover:opacity-90">
              Shop gummies
            </Link>
            <Link href="#lab-reports" className="inline-flex min-h-[54px] items-center rounded-full border-[1.5px] border-[#121212] bg-[#fff8e7]/70 px-7 text-[14px] font-extrabold uppercase tracking-[0.08em] hover:bg-[#fff8e7]">
              See the lab reports
            </Link>
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-[14px] font-semibold">
            {["100% vegan", "No added sugar", "FSSAI licensed", "Made in India"].map((t) => (
              <li key={t} className="inline-flex items-center gap-1.5">
                <Check />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative -mx-4 mt-6 aspect-[1080/1250] sm:-mx-6 lg:hidden">
          <Image
            src="/assets/home/hero-studio-mobile.webp"
            alt="Skin Support and Immunity Support Gummies boxes on a lime studio set with green gummy bears"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div aria-hidden className="absolute inset-x-0 top-0 h-[22%] bg-gradient-to-b from-[#c8f25a] to-transparent" />
        </div>
      </div>
    </section>
  );
}

export function HomeBand() {
  const words = ["no gelatin", "no added sugar", "no angel dusting", "no hidden doses", "100% vegan"];
  const row = (
    <>
      {words.map((w) => (
        <span key={w} className="flex items-center">
          <span className="px-5">{w}</span>
          <span aria-hidden className="text-[#c8f25a]">■</span>
        </span>
      ))}
    </>
  );
  return (
    <div className="overflow-hidden pb-14 pt-6 sm:pb-16">
      <div className="-mx-10 -rotate-[2.5deg] border-y-[1.5px] border-[#121212] bg-[#15803d] py-3">
        <div
          className="flex w-max animate-marquee whitespace-nowrap text-[24px] font-extrabold lowercase italic text-[#fff8e7] [animation-duration:55s] sm:text-[30px]"
          style={{ fontFamily: "'Archivo Variable', sans-serif", fontStretch: "80%" }}
        >
          {row}
          {row}
        </div>
      </div>
    </div>
  );
}

const PLAYBOOK = [
  { t: "Doses on the pack", d: "Every active ingredient and its exact mg is printed on the box. No “proprietary blends”.", icon: <><rect x="10" y="6" width="28" height="36" rx="3" /><path d="M16 16h16M16 23h16M16 30h10" /></> },
  { t: "Lab tested, every batch", d: "An independent NABL-accredited lab checks each batch. The QR on your pack opens its report.", icon: <><path d="M19 6h10M21 6v12L10 38a3 3 0 0 0 2.6 4.5h22.8A3 3 0 0 0 38 38L27 18V6" /><path d="M14 30h20" /></> },
  { t: "100% vegan", d: "A fruit-pectin base, never gelatin. Plant-based from the first ingredient to the last.", icon: <><path d="M10 38C10 20 22 10 40 8c-2 18-12 30-30 30z" /><path d="M10 38l16-16" /></> },
  { t: "No added sugar", d: "Sweetened with monk fruit, so a daily gummy doesn't turn into a daily candy.", icon: <><circle cx="24" cy="26" r="14" /><path d="M24 12c0-4 3-6 6-6M14 16l20 20" /></> },
  { t: "GMP made, FSSAI licensed", d: "Made in a GMP-certified facility in India. FSSAI licence no. 17722026000232.", icon: <><path d="M24 5l15 6v11c0 10-6.5 17-15 21C15.5 39 9 32 9 22V11z" /><path d="M17 24l5 5 9-10" /></> },
  { t: "No angel dusting", d: "We don't add a pinch of an ingredient just so it can sit on the label. It's in at a real dose, or it's not in.", icon: <><circle cx="24" cy="24" r="17" /><path d="M12 12l24 24" /></> },
];

export function HomePlaybook() {
  return (
    <section className="bg-[#121212] px-4 py-20 text-[#fff8e7] sm:px-6 sm:py-24">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-10 sm:gap-12">
        <h2 className="np-display text-center text-[44px] sm:text-[64px] lg:text-[76px]">
          Our panda <em className="text-[#c8f25a]">playbook</em>
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {PLAYBOOK.map((c) => (
            <div key={c.t} className="flex flex-col gap-3 rounded-md border-[1.5px] border-[#fff8e7] p-6 sm:p-7">
              <svg width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="#FFFFFF" strokeWidth="2.5" aria-hidden>
                {c.icon}
              </svg>
              <h3 className="text-[19px] font-extrabold uppercase tracking-[0.02em]">{c.t}</h3>
              <p className="text-[15px] leading-relaxed text-[#e6e0d0]">{c.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HomeGoals() {
  return (
    <section className="px-4 pb-6 pt-20 sm:px-6 sm:pt-24">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-8">
        <h2 className="np-display text-center text-[44px] sm:text-[64px] lg:text-[76px]">
          What are you <em>working on?</em>
        </h2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Link href="#immunity" className="flex min-h-[220px] items-stretch justify-between overflow-hidden rounded-lg border-[1.5px] border-[#121212] bg-[#F15A22]">
            <span className="flex flex-col justify-center gap-2.5 p-6 sm:p-8">
              <span className="text-[12px] font-bold uppercase tracking-[0.1em]">Immunity</span>
              <span className="np-display text-[36px] text-[#fff8e7] sm:text-[44px]">Sick every<br />season change?</span>
              <span className="text-[14px] font-extrabold uppercase tracking-[0.08em]">Shop immunity →</span>
            </span>
            <span className="relative w-[40%] shrink-0 border-l-[1.5px] border-[#121212]"><Image src="/assets/home/portrait-catch.webp" alt="" aria-hidden fill sizes="(max-width: 768px) 40vw, 260px" className="object-cover" /></span>
          </Link>
          <Link href="#skin" className="flex min-h-[220px] items-stretch justify-between overflow-hidden rounded-lg border-[1.5px] border-[#121212] bg-[#15803d]">
            <span className="flex flex-col justify-center gap-2.5 p-6 sm:p-8">
              <span className="text-[12px] font-bold uppercase tracking-[0.1em]">Skin</span>
              <span className="np-display text-[36px] text-[#fff8e7] sm:text-[44px]">Skin feeling<br />dull and dry?</span>
              <span className="text-[14px] font-extrabold uppercase tracking-[0.08em]">Shop skin →</span>
            </span>
            <span className="relative w-[40%] shrink-0 border-l-[1.5px] border-[#121212]"><Image src="/assets/home/portrait-smile.webp" alt="" aria-hidden fill sizes="(max-width: 768px) 40vw, 260px" className="object-cover object-[center_30%]" /></span>
          </Link>
        </div>
      </div>
    </section>
  );
}

function DoseTile({ amount, label }: { amount: string; label: string }) {
  return (
    <div className="rounded-md border-[1.5px] border-[#121212] bg-white p-3 sm:p-4">
      <div className="np-num text-[22px] sm:text-[30px]">{amount}</div>
      <div className="text-[13px] font-semibold sm:text-[14px]">{label}</div>
    </div>
  );
}

export function HomeSpotlights({ immunity, skin }: { immunity?: Product; skin?: Product }) {
  return (
    <>
      {immunity && (
        <section id="immunity" className="scroll-mt-20 px-4 py-14 sm:px-6 sm:py-16">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-8 lg:flex-row lg:items-stretch lg:gap-10">
            <div className="relative aspect-[4/5] overflow-hidden rounded-lg border-[1.5px] border-[#121212] bg-[#ff8a3d] lg:aspect-auto lg:min-h-[560px] lg:flex-1">
              <Image src="/assets/home/spot-immunity.webp" alt="Immunity Support Gummies box on an orange set with dark green spirulina gummy bears" fill sizes="(max-width: 1024px) 100vw, 600px" className="object-cover" />
            </div>
            <div className="flex flex-col justify-center gap-5 lg:flex-1">
              <span className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#C2410C]">Immunity Support Gummies</span>
              <h2 className="np-display text-[40px] sm:text-[56px] lg:text-[64px]">Your daily <em>immunity</em> habit</h2>
              <p className="max-w-[540px] text-[17px] leading-relaxed">Spirulina, giloy and zinc in one tasty, vegan gummy that supports your immune system every day. For teens and adults.</p>
              <div className="grid max-w-[560px] grid-cols-3 gap-2.5 sm:gap-3">
                <DoseTile amount="300mg" label="Spirulina" />
                <DoseTile amount="200mg" label="Giloy extract" />
                <DoseTile amount="10mg" label="Elemental zinc" />
              </div>
              <p className="text-[13px] text-[#555]">Per serving, as printed on the pack.</p>
              <SpotlightBuy product={immunity} />
            </div>
          </div>
        </section>
      )}
      {skin && (
        <section id="skin" className="scroll-mt-20 px-4 pb-20 pt-14 sm:px-6 sm:pb-24 sm:pt-16">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-8 lg:flex-row-reverse lg:items-stretch lg:gap-10">
            <div className="relative aspect-[4/5] overflow-hidden rounded-lg border-[1.5px] border-[#121212] bg-[#cfeedd] lg:aspect-auto lg:min-h-[560px] lg:flex-1">
              <Image src="/assets/home/spot-skin.webp" alt="Skin Support Gummies box on a mint set with lime-green gummy bears" fill sizes="(max-width: 1024px) 100vw, 600px" className="object-cover" />
            </div>
            <div className="flex flex-col justify-center gap-5 lg:flex-1">
              <span className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#15803D]">Skin Support Gummies</span>
              <h2 className="np-display text-[40px] sm:text-[56px] lg:text-[64px]">Hydration support, <em>from within</em></h2>
              <p className="max-w-[540px] text-[17px] leading-relaxed">99mg of hyaluronic acid with sea buckthorn, vitamin C, rosehip and grapeseed. Monk-fruit sweet, with natural colours and flavours.</p>
              <div className="grid max-w-[560px] grid-cols-3 gap-2.5 sm:gap-3">
                <DoseTile amount="99mg" label="Hyaluronic acid" />
                <DoseTile amount="100mg" label="Sea buckthorn" />
                <DoseTile amount="+ Vit C" label="Rosehip, grapeseed" />
              </div>
              <p className="text-[13px] text-[#555]">Per serving, as printed on the pack.</p>
              <SpotlightBuy product={skin} />
            </div>
          </div>
        </section>
      )}
    </>
  );
}

export function HomeFounder() {
  return (
    <section className="px-4 pb-20 sm:px-6 sm:pb-24">
      <div className="mx-auto flex max-w-[1280px] flex-col items-center gap-8 overflow-hidden rounded-xl bg-[#121212] px-6 py-12 text-[#fff8e7] sm:px-12 sm:py-16 lg:flex-row lg:gap-10">
        <div className="flex min-w-0 flex-col gap-5 lg:flex-1">
          <span className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#c8f25a]">Why we exist</span>
          <h2 className="np-display text-[36px] sm:text-[52px] lg:text-[60px]">
            We started NutriPanda because a gummy label <em className="text-[#c8f25a]">didn&apos;t add up.</em>
          </h2>
          <p className="max-w-[600px] text-[17px] leading-relaxed text-[#e6e0d0]">
            The ingredient list on a multivitamin gummy didn&apos;t match its nutrition chart. That&apos;s angel dusting: a sprinkle of an ingredient, just enough to print its name. So we print every dose on the front, and let a lab check every batch.
          </p>
          <Link href="/about" className="inline-flex min-h-[50px] items-center self-start rounded-full bg-[#c8f25a] px-6 text-[14px] font-extrabold uppercase tracking-[0.08em] text-[#121212]">
            Read our story
          </Link>
        </div>
        <Image src="/assets/home/panda-upside.webp" alt="Panda mascot hanging upside down holding a gummy" width={700} height={534} className="h-auto w-full max-w-[340px]" />
      </div>
    </section>
  );
}

export function HomeProof() {
  const steps = [
    { n: "01", t: "Find the QR", d: "It's on the back of every NutriPanda pack, next to the batch code." },
    { n: "02", t: "Scan it", d: "Use your phone camera. No app, no sign-up." },
    { n: "03", t: "Read the report", d: "See what the NABL-accredited lab found in your exact batch." },
  ];
  return (
    <section id="lab-reports" className="scroll-mt-20 border-y-[1.5px] border-[#121212] bg-[#c8f25a] px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-10">
        <h2 className="np-display text-center text-[44px] sm:text-[64px] lg:text-[76px]">
          Don&apos;t trust us. <em>Scan us.</em>
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
          {steps.map((s) => (
            <div key={s.n} className="flex flex-col gap-2.5 rounded-lg border-[1.5px] border-[#121212] bg-[#fff8e7] p-6 sm:p-7">
              <span className="np-num text-[48px] leading-none">{s.n}</span>
              <h3 className="text-[19px] font-extrabold uppercase">{s.t}</h3>
              <p className="text-[15px] leading-relaxed">{s.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HomeGram() {
  return (
    <section className="px-4 pt-20 sm:px-6 sm:pt-24">
      <a
        href="https://instagram.com/nutripanda_og"
        target="_blank"
        rel="noopener noreferrer"
        className="mx-auto flex max-w-[1280px] flex-col overflow-hidden rounded-lg border-[1.5px] border-[#121212] bg-[#fff1cf] sm:flex-row"
      >
        <span className="relative aspect-square w-full shrink-0 border-b-[1.5px] border-[#121212] sm:aspect-auto sm:w-[38%] sm:border-b-0 sm:border-r-[1.5px]">
          <Image src="/assets/home/gummy-texture.webp" alt="A pile of lime and spirulina-green NutriPanda gummy bears" fill sizes="(max-width: 640px) 100vw, 480px" className="object-cover" />
        </span>
        <span className="flex flex-1 flex-col items-start justify-center gap-5 p-7 sm:p-10">
        <span className="flex flex-col gap-3">
          <span className="np-display text-[44px] sm:text-[60px]">On the <em>#gram</em></span>
          <span className="text-[16px] leading-relaxed">Panda memes, ingredient breakdowns and the odd lab report. Come say hi.</span>
        </span>
        <span className="inline-flex min-h-[52px] shrink-0 items-center rounded-full bg-[#121212] px-7 text-[14px] font-extrabold uppercase tracking-[0.08em] text-[#c8f25a]">
          Follow @nutripanda_og
        </span>
        </span>
      </a>
    </section>
  );
}

export function HomeFAQ() {
  return (
    <section id="faq" className="scroll-mt-20 px-4 pb-20 pt-20 sm:px-6 sm:pb-24 sm:pt-24">
      <div className="mx-auto flex max-w-[860px] flex-col gap-7">
        <h2 className="np-display text-center text-[40px] sm:text-[60px]">
          Got <em>questions?</em>
        </h2>
        <div className="border-t-[1.5px] border-[#121212]">
          {FAQS.map((f) => (
            <details key={f.question} className="border-b-[1.5px] border-[#121212] px-1 py-5">
              <summary className="flex min-h-[44px] items-center justify-between gap-4 text-[17px] font-bold sm:text-[18px]">
                {f.question}
                <span aria-hidden className="np-plus text-[26px] leading-none transition-transform">+</span>
              </summary>
              <p className="pt-3 text-[16px] leading-relaxed text-[#3d3d3d]">{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

const POLICIES = [
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/shipping", label: "Shipping Policy" },
  { href: "/returns", label: "Returns & Refunds" },
  { href: "/grievance", label: "Grievance Redressal" },
];

export function HomeFooter() {
  return (
    <footer className="bg-[#121212] px-4 pb-8 pt-14 text-[#e6e0d0] sm:px-6">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-10">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 flex flex-col gap-3 md:col-span-1">
            <span className="np-display text-[40px] text-[#fff8e7]">Nutri<em className="text-[#c8f25a]">panda</em></span>
            <p className="max-w-[300px] text-[14px] leading-relaxed">Clean nutrition gummies with real doses, made in India.</p>
          </div>
          <nav aria-label="Shop" className="flex flex-col gap-2.5 text-[14px]">
            <span className="font-bold uppercase tracking-[0.08em] text-[#fff8e7]">Shop</span>
            <Link href="/products" className="hover:text-white">All gummies</Link>
            <Link href="/#immunity" className="hover:text-white">Immunity Support</Link>
            <Link href="/#skin" className="hover:text-white">Skin Support</Link>
            <Link href="/blog" className="hover:text-white">Blog</Link>
          </nav>
          <nav aria-label="Policies" className="flex flex-col gap-2.5 text-[14px]">
            <span className="font-bold uppercase tracking-[0.08em] text-[#fff8e7]">Help</span>
            {POLICIES.map((p) => (
              <Link key={p.href} href={p.href} className="hover:text-white">{p.label}</Link>
            ))}
          </nav>
          <div className="flex flex-col gap-2.5 text-[14px]">
            <span className="font-bold uppercase tracking-[0.08em] text-[#fff8e7]">Company</span>
            <Link href="/about" className="hover:text-white">Our story</Link>
            <a href="mailto:contact@nutripanda.in" className="hover:text-white">contact@nutripanda.in</a>
            <a href="https://instagram.com/nutripanda_og" target="_blank" rel="noopener noreferrer" className="hover:text-white">@nutripanda_og</a>
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-3 border-t border-[#3a3a3a] pt-5 text-[13px]">
          <span>© {new Date().getFullYear()} Nutripanda Lifecare LLP</span>
          <span>FSSAI Lic. No. 17722026000232</span>
        </div>
      </div>
    </footer>
  );
}

