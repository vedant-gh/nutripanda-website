"use client";

import { useState } from "react";
import { InstagramIcon, MailIcon, WhatsAppIcon } from "@/components/ContactIcons";

export default function HomeNewsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setStatus("error");
      setMsg("Please enter a valid email.");
      return;
    }
    setStatus("loading");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value }),
      });
      if (!res.ok) throw new Error();
      setStatus("done");
      setMsg("You're in the pack. Watch your inbox.");
      setEmail("");
    } catch {
      setStatus("error");
      setMsg("Something went wrong. Please try again.");
    }
  }

  return (
    <section id="contact" className="scroll-mt-20 border-t-[1.5px] border-[#121212] bg-[#15803d] px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 flex-col gap-4 lg:max-w-[560px] lg:flex-1">
          <h2 className="np-display text-[40px] text-[#fff8e7] sm:text-[60px]">
            Join the <em className="text-[#121212]">panda pack</em>
          </h2>
          <p className="text-[17px] leading-relaxed text-[#fff8e7]">New launches and offers, first. No spam, promise.</p>
          <form onSubmit={submit} noValidate className="flex flex-wrap gap-2.5">
            <label htmlFor="np-news-email" className="sr-only">Email address</label>
            <input
              id="np-news-email"
              type="email"
              autoComplete="email"
              placeholder="you@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-[52px] min-w-0 flex-[1_1_240px] rounded-full border-[1.5px] border-[#121212] bg-[#fff8e7] px-5 text-[16px] text-[#121212] outline-none focus:ring-2 focus:ring-[#121212]"
            />
            <button
              type="submit"
              disabled={status === "loading"}
              className="min-h-[52px] rounded-full bg-[#121212] px-7 text-[14px] font-extrabold uppercase tracking-[0.1em] text-[#c8f25a] disabled:opacity-60"
            >
              {status === "loading" ? "Joining…" : "Join"}
            </button>
          </form>
          {msg && (
            <p role="status" className={`text-[14px] font-semibold ${status === "error" ? "text-[#121212]" : "text-[#fff8e7]"}`}>
              {msg}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-3.5 rounded-lg border-[1.5px] border-[#121212] bg-[#fff8e7] p-6 sm:p-7 lg:w-[420px]">
          <h3 className="np-display text-[30px]">
            Questions? <em>We reply.</em>
          </h3>
          <a href="https://wa.me/919119134341" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-[16px] font-bold underline underline-offset-4"><WhatsAppIcon size={18} />+91 91191 34341</a>
          <a href="mailto:contact@nutripanda.in" className="inline-flex items-center gap-2 text-[16px] font-bold underline underline-offset-4"><MailIcon size={18} />contact@nutripanda.in</a>
          <a href="https://instagram.com/nutripanda_og" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-[16px] font-bold underline underline-offset-4">
            <InstagramIcon size={18} />@nutripanda_og
          </a>
        </div>
      </div>
    </section>
  );
}
