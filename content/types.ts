export interface Profile {
  name: string;
  firstName: string;
  lastName: string;
  role: string;
  stack: string;
  /** Short line under the name on the home page. */
  tagline: string;
  headline: string;
  availability: string;
  location: string;
  timezone: string;
  /** First month of professional work, `YYYY-MM`. Drives the years-of-experience label. */
  careerStart: string;
  currentCompany: string;
  previousCompany: string;
  email: string;
  linkedin: string;
  github: string;
  /** Public résumé link (Google Drive). */
  resumeUrl: string;
  /** WhatsApp number in international format without "+" or spaces, for wa.me links. */
  whatsapp: string;
  siteUrl: string;
  education: { degree: string; school: string; period: string };
}

export interface Role {
  title: string;
  /** Human-readable period, e.g. "Sep 2025 to present". */
  period: string;
  location: string;
  /** One line shown on the home page before the role is expanded. */
  summary: string;
  highlights: string[];
  stack: string[];
}

export interface Employer {
  id: string;
  company: string;
  current: boolean;
  roles: Role[];
}

export type Visibility =
  | { kind: "public"; url: string; label: string }
  | { kind: "private"; note: string };

export interface ImageAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}

export interface PipelineStep {
  name: string;
  detail: string;
}

export interface CaseStudySection {
  heading: string;
  body: string[];
}

export interface CaseStudy {
  slug: string;
  title: string;
  /** Two to four words shown above the title on cards. */
  kicker: string;
  /** One short line for home page cards. */
  teaser: string;
  /** One or two sentences for the case study header and metadata. */
  summary: string;
  company: string;
  role: string;
  period: string;
  stack: string[];
  visibility: Visibility;
  links: { label: string; url: string }[];
  cover?: ImageAsset;
  pipeline?: PipelineStep[];
  sections: CaseStudySection[];
  /** Outcomes stated on the résumé or in published posts. Never add a number that is not verified. */
  outcomes: string[];
  gallery: ImageAsset[];
}

export interface IndexProject {
  name: string;
  what: string;
  context: string;
  year: string;
  stack: string[];
  links: { label: string; url: string }[];
}

export interface CapabilityGroup {
  name: string;
  description: string;
  items: string[];
}

export interface Service {
  name: string;
  description: string;
}
