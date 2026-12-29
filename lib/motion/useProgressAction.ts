"use client";

import { useEffect, useRef, useState } from "react";

export type ProgressState = "idle" | "working" | "done";

/**
 * Button to progress: the button fills like a progress bar, shows a tick,
 * then runs the action (for example opening the cart) and resets.
 */
export function useProgressAction(fillMs = 520, doneMs = 700) {
  const [state, setState] = useState<ProgressState>("idle");
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  function run(action: () => void) {
    if (state !== "idle") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      action();
      return;
    }
    setState("working");
    timers.current.push(
      window.setTimeout(() => {
        setState("done");
        action();
      }, fillMs),
      window.setTimeout(() => setState("idle"), fillMs + doneMs)
    );
  }

  return { state, run };
}
