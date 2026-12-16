import Link from "next/link";
import type { AcademicPeriod } from "@/content/academic";
import { periods } from "@/content/academic";
import { LiveActivitySections } from "@/components/live-activity-sections";
import { EmptyState } from "@/components/empty-state";

export function AcademicPeriodView({ period }: { period: AcademicPeriod }) {
  const currentIndex = periods.findIndex((item) => item.slug === period.slug);
  const prev = currentIndex > 0 ? periods[currentIndex - 1] : null;
  const next = currentIndex < periods.length - 1 ? periods[currentIndex + 1] : null;

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden="true"
          className="bg-grid-fade pointer-events-none absolute inset-0"
        />
        <div className="relative mx-auto w-full max-w-5xl px-6 pb-16 pt-16 sm:pb-20 sm:pt-24">
          <p className="flex items-center gap-2.5 font-mono text-[0.68rem] font-medium uppercase tracking-[0.1em] text-muted">
            <span aria-hidden="true" className="h-px w-5 bg-muted/40" />
            Academic Period &middot; {period.order} of 03
          </p>
          <h1 className="mt-5 text-5xl font-semibold leading-[1.02] tracking-[-0.03em] text-ink sm:text-6xl lg:text-7xl">
            {period.title}
          </h1>
          <p className="mt-4 text-xl leading-relaxed text-soft sm:text-2xl">
            {period.tagline}
          </p>
          <div className="mt-8 max-w-2xl space-y-4 text-[1.02rem] leading-relaxed text-soft">
            {period.intro.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-5xl px-6 py-16 sm:py-20">
        <div className="space-y-16 sm:space-y-20">
          <LiveActivitySections
            slug={period.slug}
            initialActivities={{
              labs: period.labs,
              assignments: period.assignments,
              projects: period.projects,
            }}
          />

          {period.reflection && (
            <section aria-labelledby={`${period.slug}-reflection`}>
              <div className="border-b border-line pb-5">
                <p className="font-mono text-xs font-medium uppercase tracking-[0.1em] text-muted">
                  04
                </p>
                <h2
                  id={`${period.slug}-reflection`}
                  className="mt-2 text-xl font-semibold tracking-tight text-ink sm:text-2xl"
                >
                  {period.reflection.title}
                </h2>
                <p className="mt-1.5 text-sm text-muted">
                  A look back at the whole semester and what I learned from the course.
                </p>
              </div>
              <div className="mt-6">
                {period.reflection.paragraphs.length > 0 ? (
                  <div className="max-w-2xl space-y-4 rounded-2xl border border-line bg-surface p-7 text-[1.02rem] leading-[1.85] text-body sm:p-9">
                    {period.reflection.paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                ) : (
                  <EmptyState message="No reflection added yet." />
                )}
              </div>
            </section>
          )}
        </div>

        <nav
          className="mt-16 flex items-center justify-between gap-6 border-t border-line pt-8 text-sm"
          aria-label="Period navigation"
        >
          {prev ? (
            <Link
              href={`/${prev.slug}`}
              className="group inline-flex items-center gap-2 text-muted transition-colors hover:text-ink"
            >
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:-translate-x-0.5"
              >
                &larr;
              </span>
              {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={`/${next.slug}`}
              className="group inline-flex items-center gap-2 text-muted transition-colors hover:text-ink"
            >
              {next.title}
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-0.5"
              >
                &rarr;
              </span>
            </Link>
          ) : (
            <Link
              href="/about"
              className="group inline-flex items-center gap-2 text-muted transition-colors hover:text-ink"
            >
              About Me
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-0.5"
              >
                &rarr;
              </span>
            </Link>
          )}
        </nav>
      </div>
    </>
  );
}
