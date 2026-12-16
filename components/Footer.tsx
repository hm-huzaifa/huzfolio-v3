import { PROFILE } from "@/content/profile";
import { whatsappUrl } from "@/lib/links";

const LINKS = [
  { label: "GitHub", href: PROFILE.github, track: "github_open" },
  { label: "LinkedIn", href: PROFILE.linkedin, track: "linkedin_open" },
  { label: "WhatsApp", href: whatsappUrl(), track: "whatsapp_click" },
] as const;

export function Footer() {
  return (
    <footer className="px-3 pb-3 sm:px-4 sm:pb-4">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 rounded-3xl border border-line bg-surface px-6 py-7 text-sm text-muted md:flex-row md:items-center md:justify-between">
        <p>
          <span className="font-bold text-text">
            {PROFILE.name}
            <span className="text-accent">.</span>
          </span>{" "}
          © {new Date().getFullYear()} · {PROFILE.location}, {PROFILE.timezone}
        </p>
        <ul className="flex flex-wrap gap-2">
          <li>
            <a
              href={`mailto:${PROFILE.email}`}
              data-track="email_click"
              data-track-label="footer"
              className="inline-flex min-h-9 items-center rounded-full px-3 transition-colors hover:bg-accent/10 hover:text-accent-soft"
            >
              Email
            </a>
          </li>
          {LINKS.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                data-track={link.track}
                data-track-label="footer"
                className="inline-flex min-h-9 items-center rounded-full px-3 transition-colors hover:bg-accent/10 hover:text-accent-soft"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
