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
        className="glow bottom-0 left-1/3 h-[28rem] w-[40rem] bg-accent/15"
      />
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-5" data-reveal="">
          <h2
            id="contact-title"
            className="text-[clamp(2.5rem,6vw,4.75rem)] leading-[0.95] font-extrabold tracking-[-0.04em] text-text"
          >
            Let&apos;s talk<span className="text-accent">.</span>
          </h2>
          <p className="mt-5 max-w-[38ch] text-lg leading-relaxed text-muted">
            Hiring for a remote role or planning a project? Pick what fits.
          </p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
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
                    <span className="block font-mono text-[0.6875rem] tracking-[0.14em] text-faint uppercase">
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
        </div>
        <div className="relative min-w-0 lg:col-span-7">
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
    </section>
  );
}
