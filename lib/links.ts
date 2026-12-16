import { PROFILE } from "@/content/profile";

/** WhatsApp click-to-chat. Opens WhatsApp with a short greeting the visitor can edit and send. */
export function whatsappUrl(
  text = "Hi Huzaifa, I found your portfolio and would like to talk.",
): string {
  return `https://wa.me/${PROFILE.whatsapp}?text=${encodeURIComponent(text)}`;
}
