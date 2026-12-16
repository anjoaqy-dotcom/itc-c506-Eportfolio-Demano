import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col items-center justify-center px-6 py-28 text-center sm:py-36">
      <p className="text-[0.68rem] font-medium uppercase tracking-[0.18em] text-muted">
        Error 404
      </p>
      <h1 className="mt-5 text-5xl font-semibold tracking-tight text-ink sm:text-6xl">
        Page not found
      </h1>
      <p className="mt-4 max-w-md text-[0.98rem] leading-relaxed text-muted">
        The page you&rsquo;re looking for doesn&rsquo;t exist or may have been moved.
        Let&rsquo;s get you back to the portfolio.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:opacity-90"
      >
        <span aria-hidden="true">&larr;</span>
        Back to Home
      </Link>
    </section>
  );
}
