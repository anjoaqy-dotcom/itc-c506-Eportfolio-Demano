import Link from "next/link";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div
        aria-hidden="true"
        className="bg-grid-fade pointer-events-none absolute inset-0"
      />

      <svg
        aria-hidden="true"
        viewBox="0 0 420 240"
        fill="none"
        className="pointer-events-none absolute right-[-48px] top-1/2 hidden h-[300px] w-[480px] -translate-y-1/2 text-muted/40 lg:block"
      >
        <path
          d="M20 222V28M20 222H404"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        <path
          d="M48 198C82 192 102 158 142 164C182 170 202 138 242 133"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M242 133C284 128 302 86 352 80"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray="5 7"
        />
        <circle cx="48" cy="198" r="3.5" fill="currentColor" />
        <circle cx="142" cy="164" r="3.5" fill="currentColor" />
        <circle cx="242" cy="133" r="3.5" fill="currentColor" />
        <circle cx="352" cy="80" r="5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="352" cy="80" r="1.5" fill="currentColor" />
      </svg>

      <div className="relative mx-auto w-full max-w-5xl px-6 pb-20 pt-20 sm:pb-28 sm:pt-28">
        <div className="animate-fade-up">
          <p className="inline-flex items-center gap-2.5 rounded-full border border-line bg-surface/80 px-3.5 py-1.5 text-[0.68rem] font-medium uppercase tracking-[0.16em] text-muted">
            <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ink/30" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-ink" />
            </span>
            ITC C506 &ndash; Predictive Modelling
          </p>

          <h1 className="mt-7 max-w-4xl text-[2.6rem] font-semibold leading-[1.04] tracking-[-0.035em] text-ink sm:text-6xl lg:text-7xl">
            Andrei Joaquin E. Demano
          </h1>

          <p className="mt-6 text-xs font-medium uppercase tracking-[0.18em] text-muted sm:text-sm">
            BSIT Student &middot; Section 302I &middot; Academic Portfolio
          </p>

          <p className="mt-8 max-w-2xl text-xl leading-relaxed text-soft sm:text-2xl">
            &ldquo;Exploring the power of data, discovering meaningful patterns, and
            learning how predictive modelling can transform information into smarter
            decisions.&rdquo;
          </p>

          <p className="mt-7 max-w-xl text-[1.02rem] leading-relaxed text-soft">
            Welcome to my academic portfolio for ITC C506 &ndash; Predictive Modelling.
            This website documents my learning journey, academic activities,
            reflections, and accomplishments throughout the course.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Link
              href="#articles"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-all duration-300 hover:opacity-90"
            >
              Read Articles &amp; Reflections
              <span aria-hidden="true">&darr;</span>
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-medium text-ink transition-all duration-300 hover:border-ink/25 hover:shadow-sm"
            >
              About Me
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
