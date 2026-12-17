import { ArrowDown, ArrowUpRight } from "lucide-react";
import { PROFILE, yearsLabel } from "@/content/profile";
import { TalkButton } from "./TalkButton";
import { TypewriterName } from "./TypewriterName";

export function Hero() {
  const years = yearsLabel();

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-svh flex-col justify-center overflow-x-clip pt-[calc(var(--header-h)+2rem)] pb-12"
    >
      <div
        aria-hidden="true"
        className="glow -top-[22rem] -right-[18rem] h-[56rem] w-[56rem] [--glow:0.1]"
      />
      <div
        aria-hidden="true"
        className="glow -bottom-[18rem] -left-[16rem] h-[40rem] w-[40rem] [--glow:0.1]"
      />

      <div className="mx-auto w-full max-w-7xl px-5 sm:px-6">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div className="@container lg:col-span-8">
            <p
              className="intro-fade mb-5 font-label text-xs font-semibold tracking-[0.12em] text-accent-soft uppercase sm:text-sm"
              style={{ "--i": 0 } as React.CSSProperties}
            >
              {PROFILE.role}
            </p>
            <h1
              id="hero-title"
              className="text-[length:min(10rem,17cqi)] leading-[0.9] font-extrabold tracking-[-0.045em] text-text"
            >
              <TypewriterName />
            </h1>
          </div>

          <div
            className="intro-fade lg:col-span-4 lg:pb-4"
            style={{ "--i": 2 } as React.CSSProperties}
          >
            <p className="max-w-md border-l-2 border-accent/60 pl-5 text-lg leading-relaxed text-muted md:text-xl">
              <span className="text-text">{PROFILE.tagline}</span>{" "}
              {PROFILE.headline}
            </p>
          </div>
        </div>

        <div
          className="intro-fade mt-10 flex flex-wrap items-center gap-3"
          style={{ "--i": 3 } as React.CSSProperties}
        >
          <TalkButton href="#contact" label="hero" />
          <a
            href={PROFILE.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-track="resume_download"
            data-track-label="hero"
            className="btn btn-ghost"
          >
            View résumé
            <ArrowUpRight
              aria-hidden="true"
              size={17}
              className="arrow-nudge"
            />
          </a>
          <span className="inline-flex min-h-11 items-center gap-2.5 rounded-full px-2 text-sm text-muted">
            <span className="relative flex size-2.5" aria-hidden="true">
              <span className="absolute inset-0 rounded-full bg-emerald-400/40 blur-[3px]" />
              <span className="relative size-2.5 rounded-full bg-emerald-400" />
            </span>
            {PROFILE.availability}
          </span>
        </div>

        <div
          className="intro-fade mt-14 flex flex-col gap-8 border-t border-line pt-8 md:mt-20 md:flex-row md:items-end md:justify-between"
          style={{ "--i": 4 } as React.CSSProperties}
        >
          <dl className="grid grid-cols-2 gap-x-8 gap-y-6 sm:flex sm:flex-wrap sm:gap-x-12">
            <Stat label="Experience" value={years} />
            <Stat label="Stack" value={PROFILE.stack} />
            <Stat label="Now at" value={PROFILE.currentCompany} />
            <Stat
              label="Based in"
              value={`${PROFILE.location.split(",")[0]}, ${PROFILE.timezone}`}
            />
          </dl>
          <a
            href="#work"
            className="group hidden items-center gap-2 text-sm font-semibold text-text transition-colors hover:text-accent-soft md:inline-flex"
          >
            Explore work
            <ArrowDown
              aria-hidden="true"
              size={16}
              className="transition-transform duration-200 group-hover:translate-y-0.5"
            />
          </a>
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="mb-1.5 font-label font-semibold text-[0.6875rem] tracking-[0.12em] text-faint uppercase">
        {label}
      </dt>
      <dd className="text-lg font-bold text-accent-soft md:text-xl">{value}</dd>
    </div>
  );
}
