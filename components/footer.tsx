import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto w-full max-w-5xl px-6 py-12">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-[0.62rem] font-semibold tracking-tight text-paper">
                AD
              </span>
              <p className="text-sm font-semibold tracking-tight text-ink">
                Andrei Joaquin E. Demano
              </p>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
              BSIT Student &middot; Section 302I &middot; Academic portfolio for ITC
              C506 &ndash; Predictive Modelling.
            </p>
          </div>

          <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted" aria-label="Footer">
            <Link href="/prelim" className="transition-colors hover:text-ink">
              Prelim
            </Link>
            <Link href="/midterm" className="transition-colors hover:text-ink">
              Midterm
            </Link>
            <Link href="/finals" className="transition-colors hover:text-ink">
              Finals
            </Link>
            <Link href="/about" className="transition-colors hover:text-ink">
              About
            </Link>
          </nav>
        </div>

        <div className="mt-10 border-t border-line pt-6 text-xs text-muted">
          <p>
            &copy; {new Date().getFullYear()} Andrei Joaquin E. Demano. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
