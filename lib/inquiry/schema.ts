import {
  BUILDS,
  type BuildKey,
  LIMITS,
  OPPORTUNITIES,
  type OpportunityKey,
  STAGES,
  type StageKey,
  TIMELINES,
  type TimelineKey,
} from "./options.ts";

export type Reply =
  | { via: "email"; email: string }
  | { via: "whatsapp"; phone: string }
  | { via: "linkedin"; url: string };

export interface HiringInquiry {
  intent: "hiring";
  opportunity: OpportunityKey;
  name: string;
  company: string;
  email: string;
  roleLink: string;
  message: string;
}

export interface ProjectInquiry {
  intent: "project";
  build: BuildKey;
  stage: StageKey;
  timeline: TimelineKey;
  notes: string;
  link: string;
  name: string;
  reply: Reply;
}

export interface GeneralInquiry {
  intent: "collab" | "other";
  name: string;
  email: string;
  message: string;
}

export type Inquiry = HiringInquiry | ProjectInquiry | GeneralInquiry;

export interface InquiryMeta {
  idempotencyKey: string;
  startedAt: number;
  turnstileToken: string;
  /** Honeypot. Real people never see or fill it. */
  website: string;
}

export type ParseResult =
  | { ok: true; inquiry: Inquiry; meta: InquiryMeta }
  | { ok: false; field: string; message: string };

class FieldError extends Error {
  readonly field: string;
  constructor(field: string, message: string) {
    super(message);
    this.field = field;
  }
}

// Printable characters only: no quotes, angle brackets or whitespace in the local part.
const EMAIL_RE =
  /^[A-Za-z0-9.!#$%&*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
const PHONE_RE = /^\+[1-9]\d{7,14}$/;
const KEY_RE = /^[A-Za-z0-9-]{8,64}$/;
// C0/C1 control characters, except tab and newline which multiline text keeps.
// biome-ignore lint/suspicious/noControlCharactersInRegex: stripping control characters is the point.
const CONTROL_RE = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F]/g;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(
  source: Record<string, unknown>,
  field: string,
  opts: {
    max: number;
    required?: boolean;
    multiline?: boolean;
    label?: string;
  },
): string {
  const raw = source[field];
  if (raw !== undefined && raw !== null && typeof raw !== "string") {
    throw new FieldError(field, "Invalid value.");
  }
  let value = (raw ?? "").normalize("NFC").replace(CONTROL_RE, "");
  value = opts.multiline
    ? value
        .replace(/\r\n?/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim()
    : value.replace(/\s+/g, " ").trim();
  if (opts.required && value.length === 0) {
    throw new FieldError(field, `Please add ${opts.label ?? field}.`);
  }
  if (value.length > opts.max) {
    throw new FieldError(
      field,
      `Please keep this under ${opts.max} characters.`,
    );
  }
  return value;
}

function email(source: Record<string, unknown>, field: string): string {
  const value = text(source, field, {
    max: LIMITS.email,
    required: true,
    label: "an email address",
  });
  if (!EMAIL_RE.test(value)) {
    throw new FieldError(field, "Please check the email address.");
  }
  return value;
}

function url(
  source: Record<string, unknown>,
  field: string,
  opts: { required?: boolean; linkedin?: boolean } = {},
): string {
  const value = text(source, field, {
    max: LIMITS.url,
    required: opts.required,
    label: "a link",
  });
  if (!value) return "";
  let parsed: URL;
  try {
    parsed = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  } catch {
    throw new FieldError(field, "Please check the link.");
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new FieldError(field, "Links must start with http or https.");
  }
  if (
    opts.linkedin &&
    !(
      parsed.hostname === "linkedin.com" ||
      parsed.hostname.endsWith(".linkedin.com")
    )
  ) {
    throw new FieldError(field, "Please use a linkedin.com profile link.");
  }
  return parsed.toString();
}

function phone(source: Record<string, unknown>, field: string): string {
  const value = text(source, field, {
    max: LIMITS.phone,
    required: true,
    label: "a WhatsApp number",
  });
  const compact = value.replace(/[\s().-]/g, "");
  if (!PHONE_RE.test(compact)) {
    throw new FieldError(
      field,
      "Use the international format, starting with + and the country code.",
    );
  }
  return compact;
}

function choice<T extends Record<string, string>>(
  source: Record<string, unknown>,
  field: string,
  options: T,
): keyof T & string {
  const value = source[field];
  if (typeof value !== "string" || !Object.hasOwn(options, value)) {
    throw new FieldError(field, "Please choose one of the options.");
  }
  return value as keyof T & string;
}

function parseMeta(source: Record<string, unknown>): InquiryMeta {
  const key = source.idempotencyKey;
  if (typeof key !== "string" || !KEY_RE.test(key)) {
    throw new FieldError("idempotencyKey", "Invalid request.");
  }
  const startedAt = source.startedAt;
  if (typeof startedAt !== "number" || !Number.isFinite(startedAt)) {
    throw new FieldError("startedAt", "Invalid request.");
  }
  const token = source.turnstileToken;
  const website = source.website;
  return {
    idempotencyKey: key,
    startedAt,
    turnstileToken: typeof token === "string" ? token.slice(0, 2048) : "",
    website: typeof website === "string" ? website.slice(0, 200) : "",
  };
}

function parseReply(source: Record<string, unknown>): Reply {
  const via = source.replyVia;
  if (via === "email") return { via, email: email(source, "email") };
  if (via === "whatsapp") return { via, phone: phone(source, "phone") };
  if (via === "linkedin")
    return {
      via,
      url: url(source, "linkedin", { required: true, linkedin: true }),
    };
  throw new FieldError("replyVia", "Please choose how I should reply.");
}

function parseBody(source: Record<string, unknown>): Inquiry {
  const intent = source.intent;
  const name = () =>
    text(source, "name", {
      max: LIMITS.name,
      required: true,
      label: "your name",
    });

  switch (intent) {
    case "hiring":
      return {
        intent,
        opportunity: choice(source, "opportunity", OPPORTUNITIES),
        name: name(),
        company: text(source, "company", { max: LIMITS.company }),
        email: email(source, "email"),
        roleLink: url(source, "roleLink"),
        message: text(source, "message", {
          max: LIMITS.message,
          multiline: true,
        }),
      };
    case "project":
      return {
        intent,
        build: choice(source, "build", BUILDS),
        stage: choice(source, "stage", STAGES),
        timeline: choice(source, "timeline", TIMELINES),
        notes: text(source, "notes", { max: LIMITS.message, multiline: true }),
        link: url(source, "link"),
        name: name(),
        reply: parseReply(source),
      };
    case "collab":
    case "other":
      return {
        intent,
        name: name(),
        email: email(source, "email"),
        message: text(source, "message", {
          max: LIMITS.message,
          required: true,
          multiline: true,
          label: "a short message",
        }),
      };
    default:
      throw new FieldError("intent", "Please choose what brings you here.");
  }
}

export function parseInquiry(input: unknown): ParseResult {
  if (!isRecord(input)) {
    return { ok: false, field: "body", message: "Invalid request." };
  }
  try {
    return { ok: true, meta: parseMeta(input), inquiry: parseBody(input) };
  } catch (error) {
    if (error instanceof FieldError) {
      return { ok: false, field: error.field, message: error.message };
    }
    throw error;
  }
}
