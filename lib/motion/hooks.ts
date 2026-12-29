"use client";

import { useCallback, useEffect, useRef } from "react";

function reducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function finePointer(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

/**
 * Magnetic button: on desktop, the button drifts a few pixels toward the
 * cursor and springs back when it leaves. Does nothing on touch screens.
 */
export function useMagnetic<T extends HTMLElement>(strength = 0.18, max = 7) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !finePointer() || reducedMotion()) return;
    el.classList.add("np-magnetic");
    let frame = 0;
    const move = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      const x = Math.max(-max, Math.min(max, dx * strength));
      const y = Math.max(-max, Math.min(max, dy * strength));
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      el.style.transform = "";
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.style.transform = "";
    };
  }, [strength, max]);

  return ref;
}

/**
 * Velocity tilt: sets --np-tilt on the element from how fast the page is
 * scrolling, so cards inside with class "np-tilt" lean and settle back.
 */
export function useVelocityTilt<T extends HTMLElement>(maxDeg = 2.5) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    let lastY = window.scrollY;
    let lastT = performance.now();
    let settle = 0;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const now = performance.now();
        const velocity = (window.scrollY - lastY) / Math.max(16, now - lastT); // px per ms
        lastY = window.scrollY;
        lastT = now;
        const deg = Math.max(-maxDeg, Math.min(maxDeg, velocity * 1.6));
        el.style.setProperty("--np-tilt", `${deg.toFixed(2)}deg`);
        window.clearTimeout(settle);
        settle = window.setTimeout(() => el.style.setProperty("--np-tilt", "0deg"), 120);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
      window.removeEventListener("scroll", onScroll);
    };
  }, [maxDeg]);

  return ref;
}

/**
 * Hold to confirm: returns handlers that call onConfirm only after the
 * pointer is held for `ms`. Keyboard (Enter/Space) confirms straight away,
 * so it stays accessible. `onTap` runs for a quick tap (to show a hint).
 */
export function useHoldToConfirm(onConfirm: () => void, onTap?: () => void, ms = 650) {
  const timer = useRef(0);
  const done = useRef(false);

  const cancel = useCallback((el: HTMLElement | null, tapped: boolean) => {
    window.clearTimeout(timer.current);
    el?.classList.remove("np-holding");
    if (tapped && !done.current) onTap?.();
  }, [onTap]);

  return {
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      if (event.button !== 0) return;
      done.current = false;
      const el = event.currentTarget;
      el.style.setProperty("--np-hold-ms", `${ms}ms`);
      el.classList.add("np-holding");
      timer.current = window.setTimeout(() => {
        done.current = true;
        el.classList.remove("np-holding");
        if ("vibrate" in navigator) navigator.vibrate?.(12);
        onConfirm();
      }, reducedMotion() ? 0 : ms);
    },
    onPointerUp: (event: React.PointerEvent<HTMLElement>) => cancel(event.currentTarget, true),
    onPointerLeave: (event: React.PointerEvent<HTMLElement>) => cancel(event.currentTarget, false),
    onPointerCancel: (event: React.PointerEvent<HTMLElement>) => cancel(event.currentTarget, false),
    onContextMenu: (event: React.MouseEvent) => event.preventDefault(),
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onConfirm();
      }
    },
  };
}
