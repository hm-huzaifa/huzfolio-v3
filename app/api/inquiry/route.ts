import { type NextRequest, NextResponse } from "next/server";
import { PROFILE } from "@/content/profile";
import {
  sendEmail,
  sendTelegram,
  verifyTurnstile,
} from "@/lib/inquiry/delivery.ts";
import { readEnv } from "@/lib/inquiry/env.ts";
import {
  formatHtml,
  formatText,
  replyToAddress,
  subjectFor,
} from "@/lib/inquiry/format.ts";
import { LIMITS } from "@/lib/inquiry/options.ts";
import { parseInquiry } from "@/lib/inquiry/schema.ts";
import { createSeenSet, createThrottle } from "@/lib/inquiry/throttle.ts";

const MIN_FILL_MS = 2500;
const allowRequest = createThrottle(5, 10 * 60 * 1000);
const delivered = createSeenSet(15 * 60 * 1000);

function reply(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function clientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

function sameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) {
    return reply(403, {
      ok: false,
      error: "Requests must come from this site.",
    });
  }
  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .startsWith("application/json")
  ) {
    return reply(415, { ok: false, error: "Unsupported content type." });
  }
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > LIMITS.body) {
    return reply(413, { ok: false, error: "Message is too long." });
  }

  const ip = clientIp(request);
  if (!allowRequest(ip)) {
    return reply(429, {
      ok: false,
      error:
        "Too many messages in a short time. Please try again later or email me.",
    });
  }

  const raw = await request.text();
  if (raw.length > LIMITS.body) {
    return reply(413, { ok: false, error: "Message is too long." });
  }
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return reply(400, { ok: false, error: "Invalid request." });
  }

  const parsed = parseInquiry(json);
  if (!parsed.ok) {
    return reply(400, {
      ok: false,
      field: parsed.field,
      error: parsed.message,
    });
  }
  const { inquiry, meta } = parsed;

  // Bots: filled honeypot or an impossibly fast submission. Answer as if it worked.
  if (meta.website || Date.now() - meta.startedAt < MIN_FILL_MS) {
    return reply(200, { ok: true });
  }
  if (delivered.has(meta.idempotencyKey)) {
    return reply(200, { ok: true });
  }

  const turnstileSecret = readEnv("TURNSTILE_SECRET_KEY");
  if (
    turnstileSecret &&
    !(await verifyTurnstile(turnstileSecret, meta.turnstileToken, ip))
  ) {
    return reply(403, {
      ok: false,
      error: "The spam check did not pass. Please try again.",
    });
  }

  const source = readEnv("SITE_URL") ?? PROFILE.siteUrl;
  const text = formatText(inquiry, source);
  const tasks: Promise<void>[] = [];

  const TELEGRAM_BOT_TOKEN = readEnv("TELEGRAM_BOT_TOKEN");
  const TELEGRAM_CHAT_ID = readEnv("TELEGRAM_CHAT_ID");
  const RESEND_API_KEY = readEnv("RESEND_API_KEY");
  if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
    tasks.push(sendTelegram(TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, text));
  }
  if (RESEND_API_KEY) {
    tasks.push(
      sendEmail({
        apiKey: RESEND_API_KEY,
        from: readEnv("FROM_EMAIL") ?? "Huzfolio <onboarding@resend.dev>",
        to: readEnv("TO_EMAIL") ?? PROFILE.email,
        subject: subjectFor(inquiry),
        text,
        html: formatHtml(inquiry, source),
        replyTo: replyToAddress(inquiry),
      }),
    );
  }

  if (tasks.length === 0) {
    console.error("[inquiry] no delivery channel configured");
    return reply(503, {
      ok: false,
      error: "Messages can't be delivered right now. Please email me directly.",
    });
  }

  const results = await Promise.allSettled(tasks);
  const failures = results.filter((result) => result.status === "rejected");
  for (const failure of failures) {
    // Log the channel error only. Never log visitor details.
    console.error(
      "[inquiry] delivery failed:",
      (failure as PromiseRejectedResult).reason?.message ?? "unknown",
    );
  }
  if (failures.length === results.length) {
    return reply(502, {
      ok: false,
      error: "Your message couldn't be delivered. Please email me directly.",
    });
  }

  delivered.add(meta.idempotencyKey);
  return reply(200, { ok: true });
}
