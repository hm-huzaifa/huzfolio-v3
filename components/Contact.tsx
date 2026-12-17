import {
  ArrowUpRight,
  FileText,
  Linkedin,
  Mail,
  MessageCircle,
} from "lucide-react";
import { PROFILE } from "@/content/profile";
import { whatsappUrl } from "@/lib/links";
import { InquiryFlow } from "./contact/InquiryFlow";

const DIRECT = [
  {
    label: "Email",
    value: PROFILE.email,
    href: `mailto:${PROFILE.email}`,
    icon: Mail,
    track: "email_click",
    external: false,
  },
  {
    label: "WhatsApp",
    value: "Message me directly",
    href: whatsappUrl(),
    icon: MessageCircle,
    track: "whatsapp_click",
    external: true,
  },
  {
    label: "LinkedIn",
    value: "in/hmhuzaifa",
    href: PROFILE.linkedin,
    icon: Linkedin,
    track: "linkedin_open",
    external: true,
  },
  {
    label: "Résumé",
    value: "View on Google Drive",
    href: PROFILE.resumeUrl,
    icon: FileText,
    track: "resume_download",
    external: true,
  },
] as const;

export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative isolate overflow-x-clip py-20 md:py-28"
    >
      <div
        aria-hidden="true"
        className="glow -bottom-[12rem] left-1/4 h-[44rem] w-[60rem] [--glow:0.1]"
      />
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div data-reveal="">
          <h2
            id="contact-title"
            className="text-[clamp(2.5rem,6vw,4.75rem)] leading-[0.95] font-extrabold tracking-[-0.04em] text-text"
          >
            Let&apos;s talk<span className="text-accent">.</span>
          </h2>
          <p className="mt-5 max-w-[38ch] text-lg leading-relaxed text-muted">
            Hiring for a remote role or planning a project? Pick what fits.
          </p>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-8 [--inquiry-h:43rem] xl:[--inquiry-h:39rem] md:mt-14 lg:grid-cols-12 lg:gap-12">
          <ul className="grid content-start gap-3 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {DIRECT.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  {...(item.external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  data-track={item.track}
                  data-track-label="contact"
                  className="group flex min-h-16 items-center gap-4 rounded-2xl border border-line bg-surface/80 px-4 py-3 transition-[border-color,transform] duration-200 hover:border-accent/60 active:scale-[0.98]"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent/15 text-accent-soft">
                    <item.icon aria-hidden="true" size={18} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-label font-semibold text-[0.6875rem] tracking-[0.12em] text-faint uppercase">
                      {item.label}
                    </span>
                    <span className="block truncate font-semibold text-text">
                      {item.value}
                    </span>
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    size={18}
                    className="shrink-0 text-faint transition-colors group-hover:text-accent-soft"
                  />
                </a>
              </li>
            ))}
          </ul>
          <div className="relative flex min-w-0 flex-col lg:col-span-7">
            {/* Deep-link targets used by the hero and services links. */}
            <span
              id="contact-hiring"
              aria-hidden="true"
              className="absolute top-0"
            />
            <span
              id="contact-project"
              aria-hidden="true"
              className="absolute top-0"
            />
            <InquiryFlow />
          </div>
        </div>
      </div>
    </section>
  );
}
