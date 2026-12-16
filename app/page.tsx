import Link from "next/link";
import { Hero } from "@/components/hero";
import { SectionHeader } from "@/components/section-header";
import { ArticleCard } from "@/components/article-card";
import { articles } from "@/content/articles";
import { periods } from "@/content/academic";

export default function HomePage() {
  return (
    <>
      <Hero />

      <section id="articles" className="scroll-mt-24 border-b border-line">
        <div className="mx-auto w-full max-w-5xl px-6 py-20 sm:py-24">
          <SectionHeader
            eyebrow="Featured Writing"
            title="Articles & Reflections"
            description="Two featured pieces from ITC C506 – Predictive Modelling: an article on why predictive analytics matters in business, and a personal reflection on what I expect to learn in this course."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {articles.map((article) => (
              <ArticleCard key={article.slug} article={article} />
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="mx-auto w-full max-w-5xl px-6 py-20 sm:py-24">
          <SectionHeader
            eyebrow="Academic Journey"
            title="Course Periods"
            description="Follow my progress through the semester, from the prelim period to the finals."
          />
          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            {periods.map((period) => (
              <Link
                key={period.slug}
                href={`/${period.slug}`}
                className="group flex flex-col rounded-2xl border border-line bg-surface p-7 transition-all duration-300 hover:-translate-y-1 hover:border-ink/20 hover:shadow-[0_18px_40px_-24px_rgba(0,0,0,0.22)]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[0.68rem] font-medium uppercase tracking-[0.08em] text-muted">
                    {period.order}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-muted transition-transform duration-300 group-hover:translate-x-1"
                  >
                    &rarr;
                  </span>
                </div>
                <h3 className="mt-8 text-3xl font-semibold leading-none tracking-tight text-ink">
                  {period.title}
                </h3>
                <p className="mt-2 text-sm font-medium text-muted">
                  {period.tagline}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {period.summary}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto w-full max-w-5xl px-6 py-20 sm:py-24">
          <div className="grid gap-8 md:grid-cols-[1fr_1.5fr] md:gap-16">
            <SectionHeader eyebrow="About" title="About Me" />
            <div>
              <p className="text-lg leading-relaxed text-body">
                I am Andrei Joaquin E. Demano, a Bachelor of Science in Information
                Technology student from Section 302I. I am interested in computers,
                programming, and emerging technologies. Through this course, I aim to
                develop my understanding of predictive modelling, data analysis, and how
                technology can be used to solve real-world problems.
              </p>
              <Link
                href="/about"
                className="group mt-6 inline-flex items-center gap-2 text-sm font-medium text-ink underline decoration-line underline-offset-4 transition-colors hover:decoration-ink"
              >
                More about me
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-0.5"
                >
                  &rarr;
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
