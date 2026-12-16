"use client";

import { useEffect, useRef, useState } from "react";
import { PROFILE } from "@/content/profile";

/**
 * The name types out, holds, and trades places with the role, then returns.
 * Server HTML and the first frame show the full name, so crawlers, screen readers
 * and the LCP measurement always get real text. The animation is visual only:
 * the accessible name of the heading never changes.
 */
const PHRASES: [string, string][] = [
  [PROFILE.firstName, PROFILE.lastName],
  ["Digital", "Architect"],
];

const TYPE_MS = 80;
const DELETE_MS = 40;
const HOLD_MS = 2400;
const START_DELAY_MS = 2600;

export function TypewriterName() {
  const [phrase, setPhrase] = useState(0);
  const [count, setCount] = useState(
    PHRASES[0][0].length + PHRASES[0][1].length,
  );
  const [typing, setTyping] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let current = 0;
    let shown = PHRASES[0][0].length + PHRASES[0][1].length;
    let visible = !document.hidden;

    const total = (index: number) =>
      PHRASES[index][0].length + PHRASES[index][1].length;

    const schedule = (fn: () => void, ms: number) => {
      timer.current = setTimeout(() => {
        if (visible) fn();
        else schedule(fn, 400);
      }, ms);
    };

    const remove = () => {
      setTyping(true);
      if (shown > 0) {
        shown -= 1;
        setCount(shown);
        schedule(remove, DELETE_MS);
      } else {
        current = (current + 1) % PHRASES.length;
        setPhrase(current);
        schedule(type, 220);
      }
    };

    const type = () => {
      setTyping(true);
      if (shown < total(current)) {
        shown += 1;
        setCount(shown);
        schedule(type, TYPE_MS);
      } else {
        setTyping(false);
        schedule(remove, HOLD_MS);
      }
    };

    const onVisibility = () => {
      visible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);
    schedule(remove, START_DELAY_MS);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const [first, second] = PHRASES[phrase];
  const line1 = first.slice(0, Math.min(count, first.length));
  const line2 = second.slice(0, Math.max(0, count - first.length));
  const caretOnFirst = count <= first.length;
  const caret = <span className="caret" data-typing={typing} />;

  return (
    <>
      <span className="sr-only">
        {PROFILE.name}, {PROFILE.role}
      </span>
      <span aria-hidden="true" className="block">
        <span className="block min-h-[0.9em] whitespace-nowrap">
          {line1 || " "}
          {caretOnFirst && caret}
        </span>
        <span
          className={`block min-h-[0.9em] whitespace-nowrap ${
            phrase === 0 ? "text-text" : "text-accent"
          }`}
        >
          {line2 || " "}
          {!caretOnFirst && caret}
        </span>
      </span>
    </>
  );
}
