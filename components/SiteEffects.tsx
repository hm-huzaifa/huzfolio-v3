"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { type AnalyticsEvent, track } from "@/lib/analytics";

const REVEAL_SELECTOR = "[data-reveal], [data-reveal-image]";

/**
 * One observer for scroll reveals and one listener for tracked links.
 * Elements already on screen are left alone, so nothing flashes and nothing is
 * hidden when JavaScript is off.
 */
export function SiteEffects() {
  const pathname = usePathname();

  // biome-ignore lint/correctness/useExhaustiveDependencies: re-scan reveal targets on every route change.
  useEffect(() => {
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR),
    );
    if (!("IntersectionObserver" in window)) return;

    const attr = (el: HTMLElement) =>
      el.hasAttribute("data-reveal-image")
        ? "data-reveal-image"
        : "data-reveal";
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.setAttribute(attr(el), "visible");
          observer.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );

    for (const el of elements) {
      if (el.getBoundingClientRect().top < window.innerHeight) continue;
      el.setAttribute(attr(el), "pending");
      observer.observe(el);
    }
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = (event.target as Element | null)?.closest<HTMLElement>(
        "[data-track]",
      );
      if (!target) return;
      const name = target.dataset.track as AnalyticsEvent;
      const label = target.dataset.trackLabel;
      track(name, label ? { label } : undefined);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
