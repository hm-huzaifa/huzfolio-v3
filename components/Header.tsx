"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { PROFILE } from "@/content/profile";
import { TalkButton } from "./TalkButton";

const LINKS = [
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
] as const;

export function Header() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!onHome) {
      setActive(null);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const link of LINKS) {
      const section = document.getElementById(link.id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [onHome]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Close the menu after navigating.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs on route change only.
  useEffect(() => setOpen(false), [pathname]);

  const href = (id: string) => (onHome ? `#${id}` : `/#${id}`);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4">
      <div
        className={`mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 rounded-full border pr-2 pl-5 transition-[background-color,border-color] duration-200 ${
          scrolled || open
            ? "border-line bg-surface/95"
            : "border-transparent bg-transparent"
        }`}
      >
        <Link
          href="/"
          className="text-base font-extrabold tracking-tight text-text"
        >
          {PROFILE.name}
          <span className="text-accent">.</span>
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {LINKS.map((link) => (
              <li key={link.id}>
                <a
                  href={href(link.id)}
                  aria-current={active === link.id ? "true" : undefined}
                  className="inline-flex min-h-10 items-center rounded-full px-4 text-sm font-semibold text-muted transition-colors duration-150 hover:text-text aria-[current=true]:bg-accent/15 aria-[current=true]:text-accent-soft"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={PROFILE.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-track="resume_download"
            data-track-label="header"
            className="btn btn-ghost btn-sm hidden sm:inline-flex"
          >
            Résumé
          </a>
          <TalkButton href={href("contact")} label="header" small />
          <button
            ref={toggleRef}
            type="button"
            className="btn btn-ghost btn-sm md:hidden"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      <nav
        id={menuId}
        aria-label="Main"
        hidden={!open}
        className="mx-auto mt-2 max-w-7xl rounded-3xl border border-line bg-surface p-3 md:hidden"
      >
        <ul className="flex flex-col">
          {LINKS.map((link) => (
            <li key={link.id}>
              <a
                href={href(link.id)}
                onClick={() => setOpen(false)}
                className="flex min-h-12 items-center rounded-2xl px-4 text-lg font-semibold text-text transition-colors hover:bg-accent/10 hover:text-accent-soft"
              >
                {link.label}
              </a>
            </li>
          ))}
          <li className="mt-2 border-t border-line pt-2 sm:hidden">
            <a
              href={PROFILE.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-track="resume_download"
              data-track-label="menu"
              className="flex min-h-12 items-center rounded-2xl px-4 text-lg font-semibold text-text transition-colors hover:bg-accent/10 hover:text-accent-soft"
            >
              Résumé
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
