import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import type { ReactNode } from "react";

export default function LegalLayout({
  title,
  lastUpdated,
  intro,
  children,
}: {
  title: string;
  lastUpdated: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#fff8e7] text-[#121212]">
      <Navbar />
      <main className="mx-auto max-w-3xl px-5 py-12 sm:px-6 sm:py-16">
        <header className="mb-10 border-b-[1.5px] border-[#121212] pb-8 sm:mb-12">
          <p className="inline-block rounded-full bg-[#121212] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#c8f25a]">
            Legal
          </p>
          <h1 className="np-display mt-4 text-[40px] sm:text-[56px]">
            {title}
          </h1>
          <p className="mt-3 text-sm text-[#555]">Last updated: {lastUpdated}</p>
          {intro && (
            <p className="mt-5 text-sm leading-relaxed text-[#3d3d3d] sm:text-base">
              {intro}
            </p>
          )}
        </header>

        <article
          className="space-y-8
            [&_h2]:mb-3 [&_h2]:font-heading [&_h2]:text-[22px] [&_h2]:font-extrabold [&_h2]:uppercase [&_h2]:text-[#121212] sm:[&_h2]:text-[26px]
            [&_p]:mb-3 [&_p]:text-sm [&_p]:leading-relaxed [&_p]:text-[#3d3d3d] sm:[&_p]:text-base
            [&_ul]:mb-3 [&_ul]:ml-5 [&_ul]:list-disc [&_ul]:space-y-1.5
            [&_li]:text-sm [&_li]:leading-relaxed [&_li]:text-[#3d3d3d] sm:[&_li]:text-base
            [&_a]:font-bold [&_a]:text-[#121212] [&_a]:underline [&_a]:underline-offset-2"
        >
          {children}
        </article>
      </main>
      <Footer />
    </div>
  );
}
