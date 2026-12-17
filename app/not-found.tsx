import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[80vh] max-w-7xl flex-col justify-center px-5 pt-(--header-h) sm:px-6">
      <p className="font-label text-sm text-accent-soft">404</p>
      <h1 className="mt-4 text-[clamp(2.5rem,8vw,6rem)] leading-[0.95] font-extrabold tracking-[-0.04em] text-text">
        This page doesn&apos;t exist.
      </h1>
      <p className="mt-6 max-w-[48ch] text-lg text-muted">
        The link may be old, or the address has a typo.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">
          Back to the home page
        </Link>
        <Link href="/#work" className="btn btn-ghost">
          See selected work
        </Link>
      </div>
    </section>
  );
}
