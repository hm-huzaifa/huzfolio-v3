import { ArrowRight } from "lucide-react";
import { SERVICES } from "@/content/capabilities";

export function Services() {
  return (
    <div className="card relative isolate overflow-hidden p-6 sm:p-10 md:p-14">
      <div
        aria-hidden="true"
        className="glow -top-48 -right-48 h-[34rem] w-[34rem] [--glow:0.16]"
      />
      <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7" data-reveal="">
          <ul className="flex flex-wrap gap-3" aria-label="Services">
            {SERVICES.map((service) => (
              <li
                key={service.name}
                className="rounded-full border border-line bg-ground/60 px-5 py-3 text-[clamp(1rem,1.6vw,1.25rem)] font-bold tracking-[-0.01em] text-text"
              >
                {service.name}
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-5" data-reveal="">
          <p className="max-w-[42ch] leading-relaxed text-muted">
            Building a product or fixing one that already has users? Tell me
            where it stands. You don&apos;t need a scope or a budget to start.
          </p>
          <a href="#contact-project" className="btn btn-primary mt-6">
            Tell me about your project
            <ArrowRight aria-hidden="true" size={16} className="arrow-nudge" />
          </a>
        </div>
      </div>
    </div>
  );
}
