import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/case-study/Gallery";
import { Pipeline } from "@/components/case-study/Pipeline";
import { PROFILE } from "@/content/profile";
import { CASE_STUDIES, getCaseStudy } from "@/content/projects";

export const dynamicParams = false;

export function generateStaticParams() {
  return CASE_STUDIES.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) return {};
  return {
    title: study.title,
    description: study.summary,
    alternates: { canonical: `/work/${study.slug}` },
    openGraph: {
      type: "article",
      url: `/work/${study.slug}`,
      title: study.title,
      description: study.summary,
      images: study.cover
        ? [
            {
              url: study.cover.src,
              width: study.cover.width,
              height: study.cover.height,
              alt: study.cover.alt,
            },
          ]
        : undefined,
    },
  };
}

export default async function CaseStudyPage({
  params,
}: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) notFound();

  const index = CASE_STUDIES.findIndex((item) => item.slug === study.slug);
  const next = CASE_STUDIES[(index + 1) % CASE_STUDIES.length];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: study.title,
    description: study.summary,
    author: { "@type": "Person", name: PROFILE.name },
    keywords: study.stack.join(", "),
  };

  return (
    <article className="relative isolate overflow-hidden pt-[calc(var(--header-h)+2.5rem)] pb-24 md:pt-[calc(var(--header-h)+4rem)]">
      <div
        aria-hidden="true"
        className="glow -top-[20rem] -right-[12rem] h-[48rem] w-[48rem] [--glow:0.17]"
      />
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Link href="/#work" className="btn btn-ghost btn-sm">
          <ArrowLeft aria-hidden="true" size={16} /> All work
        </Link>

        <header className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="intro-fade font-label font-semibold text-xs tracking-[0.12em] text-accent-soft uppercase sm:text-sm">
              {study.kicker}
            </p>
            <h1
              className="intro-fade mt-4 max-w-[16ch] text-[clamp(2.5rem,7vw,5.5rem)] leading-[0.98] font-extrabold tracking-[-0.045em] text-text"
              style={{ "--i": 1 } as React.CSSProperties}
            >
              {study.title}
              <span aria-hidden="true" className="text-accent">
                .
              </span>
            </h1>
            <p
              className="intro-fade mt-6 max-w-[58ch] text-lg leading-relaxed text-muted md:text-xl"
              style={{ "--i": 2 } as React.CSSProperties}
            >
              {study.summary}
            </p>
            {study.links.length > 0 && (
              <p
                className="intro-fade mt-7 flex flex-wrap gap-3"
                style={{ "--i": 3 } as React.CSSProperties}
              >
                {study.links.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-track="linkedin_open"
                    data-track-label={study.slug}
                    className="btn btn-ghost"
                  >
                    {link.label}
                    <ArrowUpRight
                      aria-hidden="true"
                      size={16}
                      className="arrow-nudge"
                    />
                  </a>
                ))}
              </p>
            )}
          </div>
          <dl
            className="intro-fade card grid content-start gap-5 self-start p-6 sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1"
            style={{ "--i": 3 } as React.CSSProperties}
          >
            <Meta label="Company" value={`${study.company}, ${study.period}`} />
            <Meta label="Role" value={study.role} />
            <div>
              <dt className="font-label font-semibold text-[0.6875rem] tracking-[0.12em] text-faint uppercase">
                Access
              </dt>
              <dd className="mt-1 text-text">
                {study.visibility.kind === "public" ? (
                  <a
                    href={study.visibility.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link"
                  >
                    {study.visibility.label}
                  </a>
                ) : (
                  study.visibility.note
                )}
              </dd>
            </div>
            <div className="sm:col-span-3 lg:col-span-1">
              <dt className="sr-only">Stack</dt>
              <dd>
                <ul className="flex flex-wrap gap-2">
                  {study.stack.map((item) => (
                    <li key={item} className="chip">
                      {item}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
        </header>

        <div className="mt-14 md:mt-16">
          {study.gallery.length > 0 ? (
            <Gallery images={study.gallery} />
          ) : (
            study.cover && (
              <div className="work-image border border-line bg-raised shadow-[0_40px_100px_-50px_rgb(217_78_30/0.55)]">
                <Image
                  src={study.cover.src}
                  alt={study.cover.alt}
                  width={study.cover.width}
                  height={study.cover.height}
                  sizes="(min-width: 1280px) 1232px, 100vw"
                  priority
                  className="h-auto w-full"
                />
              </div>
            )
          )}
        </div>

        {study.pipeline && (
          <section aria-labelledby="pipeline-title" className="mt-20">
            <h2
              id="pipeline-title"
              className="mb-6 text-[clamp(1.5rem,2.6vw,2rem)] font-bold tracking-[-0.02em] text-text"
            >
              How it flows
            </h2>
            <Pipeline steps={study.pipeline} />
          </section>
        )}

        <div className="mt-20 grid gap-14 lg:grid-cols-12">
          <div className="flex flex-col gap-14 lg:col-span-7">
            {study.sections.map((section) => (
              <section key={section.heading} data-reveal="">
                <h2 className="text-[clamp(1.5rem,2.6vw,2rem)] font-bold tracking-[-0.02em] text-text">
                  {section.heading}
                </h2>
                {section.body.map((paragraph) => (
                  <p
                    key={paragraph.slice(0, 40)}
                    className="mt-4 max-w-[65ch] text-lg leading-relaxed text-muted"
                  >
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>
          {study.outcomes.length > 0 && (
            <aside
              aria-labelledby="outcomes-title"
              className="lg:col-span-4 lg:col-start-9"
              data-reveal=""
            >
              <div className="card relative overflow-hidden p-6 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 bg-accent"
                />
                <h2 id="outcomes-title" className="text-lg font-bold text-text">
                  Results
                </h2>
                <ul className="mt-4 space-y-3">
                  {study.outcomes.map((outcome) => (
                    <li
                      key={outcome}
                      className="relative pl-5 leading-relaxed text-muted"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute top-[0.6em] left-0 size-1.5 rounded-full bg-accent"
                      />
                      {outcome}
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          )}
        </div>

        <nav
          aria-label="Next case study"
          className="card relative isolate mt-24 overflow-hidden p-6 sm:p-10"
        >
          <div
            aria-hidden="true"
            className="glow -right-40 -bottom-48 h-[30rem] w-[30rem] [--glow:0.18]"
          />
          <p className="font-label font-semibold text-xs tracking-[0.12em] text-faint uppercase">
            Next case study
          </p>
          <Link
            href={`/work/${next.slug}`}
            data-track="case_study_open"
            data-track-label={next.slug}
            className="mt-3 inline-flex items-center gap-3 text-[clamp(1.75rem,4vw,3rem)] leading-tight font-extrabold tracking-[-0.03em] text-text transition-colors duration-150 hover:text-accent-soft"
          >
            {next.title}
            <ArrowRight
              aria-hidden="true"
              className="arrow-nudge size-[0.8em]"
            />
          </Link>
          <p className="mt-6 flex flex-wrap items-center gap-3 text-muted">
            Want to talk about this work?
            <Link href="/#contact-hiring" className="btn btn-primary btn-sm">
              Get in touch
            </Link>
          </p>
        </nav>
      </div>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: static JSON-LD built from our own content; "<" is escaped.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </article>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-label font-semibold text-[0.6875rem] tracking-[0.12em] text-faint uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-text">{value}</dd>
    </div>
  );
}
