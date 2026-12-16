import {
  BUILDS,
  INTENTS,
  OPPORTUNITIES,
  REPLY_CHANNELS,
  STAGES,
  TIMELINES,
} from "./options.ts";
import type { Inquiry } from "./schema.ts";

export type Line = readonly [label: string, value: string];

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Escapes for both element content and quoted attribute values. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
}

function replyLine(inquiry: Inquiry): Line | null {
  if (inquiry.intent !== "project") return ["Email", inquiry.email];
  const { reply } = inquiry;
  if (reply.via === "email")
    return [`Reply via ${REPLY_CHANNELS.email}`, reply.email];
  if (reply.via === "whatsapp")
    return [`Reply via ${REPLY_CHANNELS.whatsapp}`, reply.phone];
  return [`Reply via ${REPLY_CHANNELS.linkedin}`, reply.url];
}

/** Ordered label/value pairs. Empty optional values are left out. */
export function inquiryLines(inquiry: Inquiry): Line[] {
  const lines: (Line | null)[] = [["Type", INTENTS[inquiry.intent]]];

  switch (inquiry.intent) {
    case "hiring":
      lines.push(
        ["Opportunity", OPPORTUNITIES[inquiry.opportunity]],
        ["Name", inquiry.name],
        inquiry.company ? ["Company", inquiry.company] : null,
        replyLine(inquiry),
        inquiry.roleLink ? ["Role link", inquiry.roleLink] : null,
        inquiry.message ? ["Message", inquiry.message] : null,
      );
      break;
    case "project":
      lines.push(
        ["Building", BUILDS[inquiry.build]],
        ["Stage", STAGES[inquiry.stage]],
        ["Timeline", TIMELINES[inquiry.timeline]],
        ["Name", inquiry.name],
        replyLine(inquiry),
        inquiry.link ? ["Link", inquiry.link] : null,
        inquiry.notes ? ["Notes", inquiry.notes] : null,
      );
      break;
    default:
      lines.push(["Name", inquiry.name], replyLine(inquiry), [
        "Message",
        inquiry.message,
      ]);
  }

  return lines.filter((line): line is Line => line !== null);
}

export function subjectFor(inquiry: Inquiry): string {
  const who =
    inquiry.intent === "hiring" && inquiry.company
      ? `${inquiry.name} (${inquiry.company})`
      : inquiry.name;
  // Single line, bounded: the subject is a header.
  return `Portfolio inquiry: ${INTENTS[inquiry.intent]} from ${who}`
    .replace(/\s+/g, " ")
    .slice(0, 150);
}

export function formatText(inquiry: Inquiry, source: string): string {
  const body = inquiryLines(inquiry)
    .map(([label, value]) =>
      value.includes("\n") ? `${label}:\n${value}` : `${label}: ${value}`,
    )
    .join("\n");
  return `New portfolio inquiry\n\n${body}\n\nSource: ${source}`;
}

export function formatHtml(inquiry: Inquiry, source: string): string {
  const rows = inquiryLines(inquiry)
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 16px 6px 0;color:#737373;vertical-align:top;white-space:nowrap">${escapeHtml(label)}</td>` +
        `<td style="padding:6px 0;color:#171717;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`,
    )
    .join("");
  return (
    `<!doctype html><html lang="en"><body style="margin:0;padding:24px;font-family:-apple-system,Segoe UI,Roboto,sans-serif;font-size:15px;line-height:1.5">` +
    `<h1 style="margin:0 0 16px;font-size:18px">New portfolio inquiry</h1>` +
    `<table role="presentation" cellspacing="0" cellpadding="0">${rows}</table>` +
    `<p style="margin:24px 0 0;color:#737373;font-size:13px">Source: ${escapeHtml(source)}</p>` +
    `</body></html>`
  );
}

/** The address to reply to, when the visitor gave one. */
export function replyToAddress(inquiry: Inquiry): string | undefined {
  if (inquiry.intent !== "project") return inquiry.email;
  return inquiry.reply.via === "email" ? inquiry.reply.email : undefined;
}
