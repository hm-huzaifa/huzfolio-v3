import type { Metadata, Viewport } from "next";
import { Manrope, Sora } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { BackgroundAnimation } from "@/components/BackgroundAnimation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SiteEffects } from "@/components/SiteEffects";
import { CAPABILITIES } from "@/content/capabilities";
import { PROFILE } from "@/content/profile";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

// Labels, dates and counters. A geometric face that reads clean at small sizes.
const sora = Sora({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-sora",
  display: "swap",
});

const SITE_URL = process.env.SITE_URL ?? PROFILE.siteUrl;
const DESCRIPTION = `${PROFILE.role} (${PROFILE.stack}) in ${PROFILE.location}. ${PROFILE.headline} ${PROFILE.availability}.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${PROFILE.name} · ${PROFILE.role}`,
    template: `%s · ${PROFILE.name}`,
  },
  description: DESCRIPTION,
  applicationName: "Huzfolio",
  authors: [{ name: PROFILE.name, url: SITE_URL }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
    siteName: "Huzfolio",
    title: `${PROFILE.name} · ${PROFILE.role}`,
    description: DESCRIPTION,
    firstName: PROFILE.firstName,
    lastName: PROFILE.lastName,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${PROFILE.name} · ${PROFILE.role}`,
    description: DESCRIPTION,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: SITE_URL,
  mainEntity: {
    "@type": "Person",
    name: PROFILE.name,
    jobTitle: PROFILE.role,
    url: SITE_URL,
    email: `mailto:${PROFILE.email}`,
    worksFor: { "@type": "Organization", name: PROFILE.currentCompany },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Lahore",
      addressCountry: "PK",
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: PROFILE.education.school,
    },
    knowsAbout: CAPABILITIES.flatMap((group) => group.items).slice(0, 30),
    sameAs: [PROFILE.linkedin, PROFILE.github],
  },
};

const UMAMI_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${sora.variable}`}
      data-scroll-behavior="smooth"
    >
      <body className="min-h-screen bg-ground font-sans text-text">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <BackgroundAnimation />
        <Header />
        <div className="relative z-10">
          <main id="main" tabIndex={-1} className="focus:outline-none">
            {children}
          </main>
          <Footer />
        </div>
        <SiteEffects />
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: static JSON-LD built from our own content; "<" is escaped.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        {UMAMI_ID && (
          <Script
            src="https://cloud.umami.is/script.js"
            data-website-id={UMAMI_ID}
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
