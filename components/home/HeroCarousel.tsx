"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

type Slide = {
  key: string;
  bg: string; // matches the photo's backdrop so text sits on the same colour
  desktop: string;
  mobile: string;
  mobileRatio: string;
  alt: string;
  eyebrow: string;
  title: React.ReactNode;
  body: React.ReactNode;
  primary: { href: string; label: string };
  secondary: { href: string; label: string };
  accent: string;
};

const SLIDES: Slide[] = [
  {
    key: "both",
    bg: "#c1da66",
    desktop: "/assets/home/hero-studio-desktop.webp",
    mobile: "/assets/home/hero-studio-mobile.webp",
    mobileRatio: "aspect-[3/2]",
    alt: "Skin Support and Immunity Support Gummies boxes on a lime studio set with green gummy bears",
    eyebrow: "Vegan immunity & skin gummies · Made in India",
    title: (
      <>
        Gummies with <em className="text-[#15803d]">nothing</em> to hide.
      </>
    ),
    body: (
      <>
        Real doses, <strong>every one disclosed.</strong> Every batch is tested by an NABL-accredited lab, so you can scan the QR and read the report yourself.
      </>
    ),
    primary: { href: "#shop", label: "Shop gummies" },
    secondary: { href: "#lab-reports", label: "See the lab reports" },
    accent: "#15803d",
  },
  {
    key: "skin",
    bg: "#a9c8b7",
    desktop: "/assets/home/hero-skin-desktop.webp",
    mobile: "/assets/home/hero-skin-mobile.webp",
    mobileRatio: "aspect-[3/2]",
    alt: "Skin Support Gummies box on a mint studio set with lime-green gummy bears",
    eyebrow: "Skin Support Gummies",
    title: (
      <>
        Hydration support, <em className="text-[#0f5e2c]">from within.</em>
      </>
    ),
    body: (
      <>
        <strong>99mg hyaluronic acid</strong> with sea buckthorn and vitamin C, in 2 vegan gummies a day.
      </>
    ),
    primary: { href: "/products/skin-support", label: "Shop Skin" },
    secondary: { href: "#skin", label: "What's inside" },
    accent: "#0f5e2c",
  },
  {
    key: "immunity",
    bg: "#d97736",
    desktop: "/assets/home/hero-immunity-desktop.webp",
    mobile: "/assets/home/hero-immunity-mobile.webp",
    mobileRatio: "aspect-[3/2]",
    alt: "Immunity Support Gummies box on an orange studio set with dark green spirulina gummy bears",
    eyebrow: "Immunity Support Gummies",
    title: (
      <>
        Your daily <em className="text-[#fff8e7]">immunity</em> habit.
      </>
    ),
    body: (
      <>
        <strong>Spirulina 600mg, giloy 400mg and zinc 10mg</strong> in 2 vegan gummies. Zinc contributes to normal immune function.
      </>
    ),
    primary: { href: "/products/immunity-support", label: "Shop Immunity" },
    secondary: { href: "#immunity", label: "What's inside" },
    accent: "#fff8e7",
  },
];

const INTERVAL = 6000;

function Check() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#121212" strokeWidth="2.6" aria-hidden>
      <path d="M5 12l5 5 9-10" />
    </svg>
  );
}

export default function HeroCarousel() {
  const [i, setI] = useState(0);
  // Slides 2 and 3 sit invisibly under slide 1, so their images would download
  // at the same time as the first hero and slow it down. Load them only after
  // the page has settled, or as soon as the carousel moves.
  const [loadRest, setLoadRest] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setLoadRest(true), 2500);
    return () => window.clearTimeout(t);
  }, []);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setReduced(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  const go = useCallback((n: number) => setI((n + SLIDES.length) % SLIDES.length), []);

  useEffect(() => {
    if (paused || reduced) return;
    timer.current = setTimeout(() => go(i + 1), INTERVAL);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [i, paused, reduced, go]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured gummies"
      className="relative overflow-hidden border-b-[1.5px] border-[#121212]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="grid">
        {SLIDES.map((s, n) => {
          const active = n === i;
          return (
            <div
              key={s.key}
              role="group"
              aria-roledescription="slide"
              aria-label={`${n + 1} of ${SLIDES.length}`}
              aria-hidden={!active}
              inert={!active}
              className={`relative [grid-area:1/1] transition-opacity duration-700 ease-out ${active ? "z-10 opacity-100" : "z-0 opacity-0"}`}
              style={{ backgroundColor: s.bg }}
            >
              {(n === 0 || loadRest || i !== 0) && (
                <Image
                  src={s.desktop}
                  alt={s.alt}
                  fill
                  priority={n === 0}
                  // Shown only on large screens; smaller screens fetch a tiny stub.
                  sizes="(min-width: 1024px) 100vw, 1px"
                  className="hidden object-cover object-right lg:block"
                />
              )}
              <div className="relative mx-auto flex h-full max-w-[1280px] flex-col px-4 pt-5 sm:px-6 sm:pt-8 lg:min-h-[640px] lg:justify-center lg:pb-20 lg:pt-14 xl:min-h-[700px]">
                <div className="flex w-full min-w-0 flex-col gap-3.5 sm:gap-5 lg:max-w-[560px] lg:gap-6">
                  <p className="self-start rounded-full bg-[#121212] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.06em] sm:px-3.5 sm:py-2 sm:tracking-[0.1em] text-[#c8f25a] sm:text-[12px]">
                    {s.eyebrow}
                  </p>
                  {n === 0 ? (
                    <h1 className="np-display text-[46px] sm:text-[80px] lg:text-[96px]">{s.title}</h1>
                  ) : (
                    <p className="np-display text-[46px] leading-[0.92] sm:text-[80px] lg:text-[96px]">{s.title}</p>
                  )}
                  <p className="max-w-[520px] text-[15px] leading-normal text-[#121212] sm:leading-relaxed sm:text-[20px]">{s.body}</p>
                  <div className="flex flex-wrap gap-2 sm:gap-3">
                    <Link href={s.primary.href} className="inline-flex min-h-[48px] items-center rounded-full bg-[#121212] px-5 text-[12px] font-extrabold uppercase tracking-[0.04em] sm:min-h-[54px] sm:px-8 sm:text-[14px] sm:tracking-[0.08em] text-[#c8f25a] hover:opacity-90">
                      {s.primary.label}
                    </Link>
                    <Link href={s.secondary.href} className="inline-flex min-h-[48px] items-center rounded-full border-[1.5px] border-[#121212] bg-[#fff8e7]/70 px-4 text-[12px] font-extrabold uppercase tracking-[0.04em] sm:min-h-[54px] sm:px-7 sm:text-[14px] sm:tracking-[0.08em] text-[#121212] hover:bg-[#fff8e7]">
                      {s.secondary.label}
                    </Link>
                  </div>
                  <ul className="hidden flex-wrap gap-x-5 gap-y-2 pt-1 text-[14px] font-semibold text-[#121212] sm:flex">
                    {["100% vegan", "No added sugar", "FSSAI licensed", "Made in India"].map((t) => (
                      <li key={t} className="inline-flex items-center gap-1.5">
                        <Check />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-1 flex-1 sm:mt-6 lg:hidden" aria-hidden />
                <div className={`relative -mx-4 sm:-mx-6 lg:hidden ${s.mobileRatio}`}>
                  {(n === 0 || loadRest || i !== 0) && (
                    <Image
                      src={s.mobile}
                      alt={s.alt}
                      fill
                      priority={n === 0}
                      // Shown below 1024px only; large screens fetch a tiny stub.
                      sizes="(max-width: 1023px) 100vw, 1px"
                      className="object-cover object-[50%_60%]"
                    />
                  )}
                  <div aria-hidden className="absolute inset-x-0 top-0 h-[22%]" style={{ background: `linear-gradient(to bottom, ${s.bg}, transparent)` }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="absolute inset-x-0 bottom-3 z-20 flex items-center justify-center gap-1 lg:bottom-6">
        <button type="button" aria-label="Previous slide" onClick={() => go(i - 1)} className="hidden h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-[#121212] bg-[#fff8e7] lg:flex">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M15 6l-6 6 6 6" /></svg>
        </button>
        {SLIDES.map((s, n) => (
          <button
            key={s.key}
            type="button"
            aria-label={`Show slide ${n + 1}`}
            aria-current={n === i}
            onClick={() => go(n)}
            className="flex h-11 w-11 items-center justify-center"
          >
            <span className={`block h-2.5 rounded-full border-[1.5px] border-[#121212] transition-all ${n === i ? "w-7 bg-[#121212]" : "w-2.5 bg-[#fff8e7]"}`} />
          </button>
        ))}
        <button type="button" aria-label="Next slide" onClick={() => go(i + 1)} className="hidden h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-[#121212] bg-[#fff8e7] lg:flex">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M9 6l6 6-6 6" /></svg>
        </button>
      </div>
    </section>
  );
}
