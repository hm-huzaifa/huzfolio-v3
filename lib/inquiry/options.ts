/**
 * Answer options shared by the inquiry UI and the API. Keys are what the client sends;
 * labels are what people read. The server accepts only these keys.
 */
export const INTENTS = {
  hiring: "I'm hiring",
  project: "I have a project",
  collab: "I'd like to collaborate",
  other: "Something else",
} as const;

export const OPPORTUNITIES = {
  fulltime: "Full-time remote role",
  contract: "Contract or freelance role",
  other: "Something else",
} as const;

export const BUILDS = {
  webapp: "Website or web application",
  commerce: "E-commerce or marketplace integration",
  saas: "SaaS product",
  ai: "AI feature or automation",
  existing: "Improve an existing product",
  other: "Something else",
} as const;

export const STAGES = {
  idea: "I have an idea",
  requirements: "I have designs or requirements",
  existing: "I have an existing product",
  exploring: "I'm exploring options",
} as const;

export const TIMELINES = {
  asap: "As soon as possible",
  month: "Within a month",
  months: "In the next few months",
  flexible: "I'm flexible",
} as const;

export const REPLY_CHANNELS = {
  email: "Email",
  whatsapp: "WhatsApp",
  linkedin: "LinkedIn",
} as const;

export type IntentKey = keyof typeof INTENTS;
export type OpportunityKey = keyof typeof OPPORTUNITIES;
export type BuildKey = keyof typeof BUILDS;
export type StageKey = keyof typeof STAGES;
export type TimelineKey = keyof typeof TIMELINES;
export type ReplyChannelKey = keyof typeof REPLY_CHANNELS;

export const LIMITS = {
  name: 100,
  company: 120,
  email: 254,
  url: 300,
  phone: 24,
  message: 2000,
  body: 10_000,
} as const;
