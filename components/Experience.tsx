"use client";

import { useId, useState } from "react";
import { EXPERIENCE } from "@/content/experience";
import { PROFILE } from "@/content/profile";
import type { Role } from "@/content/types";

export function Experience() {
  return (
    <div>
      <ol className="relative space-y-4 before:absolute before:top-6 before:bottom-6 before:left-[0.6875rem] before:w-px before:bg-line md:before:left-[calc(25%+0.6875rem)]">
        {EXPERIENCE.flatMap((employer) =>
          employer.roles.map((role, index) => (
            <RoleItem
              key={`${employer.id}-${role.period}`}
              company={employer.company}
              role={role}
              current={employer.current && index === 0}
            />
          )),
        )}
      </ol>
      <p
        className="mt-10 flex flex-wrap items-baseline gap-x-3 gap-y-1 pl-9 text-muted md:pl-[calc(25%+2.25rem)]"
        data-reveal=""
      >
        <span className="font-label font-semibold text-xs tracking-[0.12em] text-faint uppercase">
          Education
        </span>
        {PROFILE.education.degree}, {PROFILE.education.school},{" "}
        {PROFILE.education.period}
      </p>
    </div>
  );
}

function RoleItem({
  company,
  role,
  current,
}: {
  company: string;
  role: Role;
  current: boolean;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <li className="relative grid gap-3 md:grid-cols-4 md:gap-0" data-reveal="">
      <p className="hidden pt-6 pr-8 text-right font-label text-sm text-faint md:block">
        {role.period}
      </p>

      <div className="relative pl-9 md:col-span-3">
        <span
          aria-hidden="true"
          className={`absolute top-6 left-0 grid size-[1.375rem] place-items-center rounded-full border ${
            current ? "border-accent bg-accent/15" : "border-line bg-ground"
          }`}
        >
          <span
            className={`size-2 rounded-full ${current ? "bg-accent" : "bg-faint"}`}
          />
        </span>

        <div className="card p-5 sm:p-6">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((value) => !value)}
            className="flex w-full items-start justify-between gap-4 text-left"
          >
            <span className="min-w-0">
              <span className="mb-1 block font-label text-xs text-faint md:hidden">
                {role.period}
              </span>
              <span className="block text-lg font-bold text-text sm:text-xl">
                {role.title}
              </span>
              <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm">
                <span className="font-semibold text-accent-soft">
                  {company}
                </span>
                <span className="text-faint">{role.location}</span>
                {current && (
                  <span className="rounded-full bg-accent/15 px-2 py-0.5 text-xs font-semibold text-accent-soft">
                    Current
                  </span>
                )}
              </span>
              <span className="mt-3 block leading-relaxed text-muted">
                {role.summary}
              </span>
            </span>
            <span className="mt-1 grid size-9 shrink-0 place-items-center rounded-full border border-line text-text transition-colors hover:border-accent/60">
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="plus size-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <path d="M8 2v12M2 8h12" />
              </svg>
              <span className="sr-only">
                {open ? "Hide" : "Show"} details for {role.title} at {company}
              </span>
            </span>
          </button>

          <div id={panelId} className="disclosure" data-open={open}>
            <div inert={!open}>
              <ul className="mt-5 space-y-3 border-t border-line pt-5">
                {role.highlights.map((item) => (
                  <li
                    key={item}
                    className="relative pl-5 leading-relaxed text-muted"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute top-[0.65em] left-0 size-1.5 rounded-full bg-accent/70"
                    />
                    {item}
                  </li>
                ))}
              </ul>
              <ul className="mt-5 flex flex-wrap gap-2" aria-label="Stack">
                {role.stack.map((item) => (
                  <li key={item} className="chip">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}
