// A tilted, scrolling band of what is never in a NutriPanda gummy.
// Decorative: the same facts are stated in text elsewhere on the page.

const ITEMS = [
  "no angel dusting",
  "no gelatin",
  "no added sugar",
  "no hidden doses",
  "no self-certified tests",
];

export default function PromiseRibbon() {
  const loop = [...ITEMS, ...ITEMS, ...ITEMS, ...ITEMS];

  return (
    <div className="relative w-full overflow-hidden bg-white py-10 sm:py-14" aria-hidden>
      <div className="-mx-4 -rotate-2 bg-[#12BC00] py-3 sm:py-4">
        <div className="flex w-max animate-marquee">
          {loop.map((item, i) => (
            <span
              key={`${item}-${i}`}
              className="flex shrink-0 items-center whitespace-nowrap px-4 font-heading text-xl font-bold text-black sm:px-6 sm:text-3xl"
            >
              {item}
              <span className="ml-8 inline-block h-2.5 w-2.5 bg-black sm:ml-12 sm:h-3 sm:w-3" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
