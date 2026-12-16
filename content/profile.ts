import type { Profile } from "./types";

/** Source of truth: resume/Huz_Resume.tex (December 2026). */
export const PROFILE: Profile = {
  name: "Muhammad Huzaifa",
  firstName: "Muhammad",
  lastName: "Huzaifa",
  role: "Senior Full Stack Engineer",
  stack: "Java, TypeScript, Python",
  tagline: "From messy realities to reliable systems.",
  headline:
    "I build multi-tenant SaaS, LLM and image-generation pipelines, and the integrations that hold commerce platforms together.",
  availability: "Open to remote roles worldwide",
  location: "Lahore, Pakistan",
  timezone: "UTC+5",
  careerStart: "2022-03",
  currentCompany: "Zedfour Technologies",
  previousCompany: "OHOO Labs, Seoul (remote)",
  email: "mhuzaifa150@gmail.com",
  linkedin: "https://www.linkedin.com/in/hmhuzaifa",
  github: "https://github.com/hm-huzaifa",
  resumeUrl:
    "https://drive.google.com/file/d/1E7GN8c_5EsmrtQ5tKO4sc2DpAHSzs6fS/view?usp=drive_link",
  whatsapp: "923454245718",
  siteUrl: "https://huzfolio.indexthree.com",
  education: {
    degree: "Bachelor of Computer Science",
    school: "COMSATS University Islamabad, Lahore Campus",
    period: "2020 to 2024",
  },
};

/** Whole years since `careerStart`, rendered as "4+ years". Computed at build time. */
export function yearsOfExperience(
  start: string,
  now: Date = new Date(),
): number {
  const [year, month] = start.split("-").map(Number);
  const months = (now.getFullYear() - year) * 12 + (now.getMonth() + 1 - month);
  return Math.max(0, Math.floor(months / 12));
}

export function yearsLabel(now?: Date): string {
  return `${yearsOfExperience(PROFILE.careerStart, now)}+ years`;
}
