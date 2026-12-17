/**
 * Conversion events. Never pass names, emails, phone numbers or message text here.
 * No-ops until NEXT_PUBLIC_UMAMI_WEBSITE_ID is set and the Umami script has loaded.
 */
export type AnalyticsEvent =
  | "resume_download"
  | "linkedin_open"
  | "github_open"
  | "email_click"
  | "whatsapp_click"
  | "lets_talk_click"
  | "case_study_open"
  | "inquiry_start"
  | "inquiry_step"
  | "inquiry_submit"
  | "inquiry_error";

type EventData = Record<string, string | number>;

declare global {
  interface Window {
    umami?: { track: (event: string, data?: EventData) => void };
  }
}

export function track(event: AnalyticsEvent, data?: EventData): void {
  if (typeof window === "undefined") return;
  try {
    window.umami?.track(event, data);
  } catch {
    // Analytics must never break the page.
  }
}
