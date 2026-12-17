/**
 * The primary "Let's talk" call to action. On hover (fine pointers only) the label rolls
 * up and a copy rolls in from below; the copy is aria-hidden, so the accessible name stays
 * "Let's talk". Clicks are counted as lets_talk_click, next to resume_download, so the two
 * audiences can be compared.
 */
export function TalkButton({
  href,
  label,
  small = false,
}: {
  href: string;
  label: string;
  small?: boolean;
}) {
  return (
    <a
      href={href}
      aria-label="Let's talk"
      data-track="lets_talk_click"
      data-track-label={label}
      className={`btn btn-primary roll ${small ? "btn-sm" : ""}`}
    >
      <span className="roll-text">
        <span>Let&apos;s talk</span>
        <span aria-hidden="true">Let&apos;s talk</span>
      </span>
    </a>
  );
}
