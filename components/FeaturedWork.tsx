import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CASE_STUDIES } from "@/content/projects";

export function FeaturedWork() {
  return (
    <div className="flex flex-col gap-16 md:gap-24">
      {CASE_STUDIES.map((study, index) => {
        const flip = index % 2 === 1;
        return (
          <article
            key={study.slug}
            className="work-card relative grid items-center gap-7 lg:grid-cols-12 lg:gap-14"
          >
            <div
              className={`lg:col-span-7 ${flip ? "lg:order-2 lg:col-start-6" : ""}`}
            >
              {study.cover && (
                <div
                  className="work-image relative aspect-[16/10] border border-line bg-raised shadow-[0_30px_80px_-40px_rgb(217_78_30/0.45)]"
                  data-reveal-image=""
                >
                  <Image
                    src={study.cover.src}
                    alt={study.cover.alt}
                    fill
                    sizes="(min-width: 1024px) 58vw, 100vw"
                    className="object-cover object-top"
                  />
                </div>
              )}
            </div>

            <div
              className={`lg:col-span-5 ${flip ? "lg:order-1 lg:col-start-1 lg:text-right" : ""}`}
              data-reveal=""
            >
              <p
                className={`flex items-center gap-3 font-label font-semibold text-xs tracking-[0.12em] text-accent-soft uppercase ${flip ? "lg:justify-end" : ""}`}
              >
                <span className="text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span aria-hidden="true" className="h-px w-8 bg-accent/60" />
                {study.kicker}
              </p>
              <h3 className="mt-4 text-[clamp(1.85rem,3.6vw,3rem)] leading-[1.02] font-extrabold tracking-[-0.03em] text-text">
                <Link
                  href={`/work/${study.slug}`}
                  className="work-title after:absolute after:inset-0 after:rounded-[var(--radius-media)]"
                  data-track="case_study_open"
                  data-track-label={study.slug}
                >
                  {study.title}
                </Link>
              </h3>
              <p
                className={`mt-4 max-w-[46ch] text-lg leading-relaxed text-muted ${flip ? "lg:ml-auto" : ""}`}
              >
                {study.teaser}
              </p>
              <ul
                className={`mt-6 flex flex-wrap gap-2 ${flip ? "lg:justify-end" : ""}`}
                aria-label="Stack"
              >
                {study.stack.slice(0, 4).map((item) => (
                  <li key={item} className="chip">
                    {item}
                  </li>
                ))}
              </ul>
              <p
                className={`mt-7 inline-flex items-center gap-2 text-sm font-bold text-text`}
                aria-hidden="true"
              >
                Read the case study
                <ArrowRight size={16} className="arrow-nudge" />
              </p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
