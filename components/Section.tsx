/** Shared section frame: a real heading, an optional one-line intro, consistent gutters. */
export function Section({
  id,
  title,
  intro,
  children,
  className = "",
}: {
  id: string;
  title: string;
  intro?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`relative py-20 md:py-28 ${className}`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <header
          className="mb-10 flex flex-col gap-4 md:mb-14 md:flex-row md:items-end md:justify-between md:gap-12"
          data-reveal=""
        >
          <h2
            id={`${id}-title`}
            className="text-[clamp(2.25rem,5.5vw,4.25rem)] leading-[0.95] font-extrabold tracking-[-0.04em] text-text"
          >
            {title}
            <span aria-hidden="true" className="text-accent">
              .
            </span>
          </h2>
          {intro && (
            <p className="max-w-[44ch] leading-relaxed text-muted md:text-right">
              {intro}
            </p>
          )}
        </header>
        {children}
      </div>
    </section>
  );
}
