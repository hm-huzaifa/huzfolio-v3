import { Resend } from "resend";

const TELEGRAM_LIMIT = 4096;

export async function sendTelegram(
  token: string,
  chatId: string,
  text: string,
): Promise<void> {
  const response = await fetch(
    `https://api.telegram.org/bot${token}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // No parse_mode: the message is plain text, so visitor input cannot inject markup.
      body: JSON.stringify({
        chat_id: chatId,
        text:
          text.length > TELEGRAM_LIMIT
            ? `${text.slice(0, TELEGRAM_LIMIT - 20)}\n[truncated]`
            : text,
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(8000),
    },
  );
  if (!response.ok) {
    // Telegram's description names the setup problem ("chat not found", "Unauthorized").
    const detail = (await response.json().catch(() => ({}))) as {
      description?: string;
    };
    throw new Error(
      `Telegram responded ${response.status}${detail.description ? `: ${detail.description}` : ""}`,
    );
  }
}

export async function sendEmail(options: {
  apiKey: string;
  from: string;
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}): Promise<void> {
  const resend = new Resend(options.apiKey);
  const { error } = await resend.emails.send({
    from: options.from,
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html,
    ...(options.replyTo ? { replyTo: options.replyTo } : {}),
  });
  if (error) {
    // Resend's message names the config problem (invalid sender, unverified domain).
    throw new Error(`Resend error: ${error.name}: ${error.message}`);
  }
}

export async function verifyTurnstile(
  secret: string,
  token: string,
  ip?: string,
): Promise<boolean> {
  if (!token) return false;
  const form = new URLSearchParams({ secret, response: token });
  if (ip) form.set("remoteip", ip);
  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: form,
        signal: AbortSignal.timeout(5000),
      },
    );
    const result = (await response.json()) as {
      success?: boolean;
      "error-codes"?: string[];
    };
    if (result.success !== true) {
      // Codes such as invalid-input-secret or timeout-or-duplicate. No visitor data.
      console.warn(
        "[inquiry] turnstile rejected:",
        result["error-codes"]?.join(", ") || "no code",
      );
    }
    return result.success === true;
  } catch (error) {
    console.warn(
      "[inquiry] turnstile check failed:",
      error instanceof Error ? error.message : "unknown",
    );
    return false;
  }
}
