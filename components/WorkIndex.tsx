"use client";

import { useId, useState } from "react";
import { PROJECT_INDEX } from "@/content/projects";

export function WorkIndex() {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="card overflow-hidden" data-reveal="">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-4 p-5 text-left sm:p-6"
      >
        <span>
          <span className="block text-lg font-bold text-text sm:text-xl">
            More projects
          </span>
          <span className="mt-1 block text-sm text-muted">
            {PROJECT_INDEX.map((project) => project.name).join(", ")}
          </span>
        </span>
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-white">
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="plus size-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M8 2v12M2 8h12" />
          </svg>
        </span>
      </button>

      <div id={panelId} className="disclosure" data-open={open}>
        <div inert={!open}>
          <ul className="grid gap-px border-t border-line bg-line sm:grid-cols-2">
            {PROJECT_INDEX.map((project) => (
              <li
                key={project.name}
                className="bg-surface p-5 sm:p-6 sm:odd:last:col-span-2"
              >
                <p className="font-bold text-text">{project.name}</p>
                <p className="mt-1 font-label text-xs text-accent-soft">
                  {project.context} · {project.year}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {project.what}
                </p>
                {project.links.length > 0 && (
                  <p className="mt-3 flex gap-4 text-sm">
                    {project.links.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-link text-text"
                      >
                        {link.label}
                        <span className="sr-only">
                          {" "}
                          for {project.name} (opens in a new tab)
                        </span>
                      </a>
                    ))}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
