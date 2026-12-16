import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeader } from "@/components/section-header";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Andrei Joaquin E. Demano, a BSIT student from Section 302I, and his academic portfolio for ITC C506 – Predictive Modelling.",
};

const facts = [
  { label: "Full Name", value: "Andrei Joaquin E. Demano" },
  { label: "Program", value: "Bachelor of Science in Information Technology (BSIT)" },
  { label: "Section", value: "302I" },
  { label: "Course Code", value: "ITC C506" },
  { label: "Course Title", value: "Predictive Modelling" },
  { label: "Portfolio Type", value: "Student Academic Portfolio" },
];

const interests = [
  {
    title: "Technology",
    description:
      "Following how new tools, platforms, and emerging technologies shape the way people live and work.",
  },
  {
    title: "Programming",
    description:
      "Learning how software is built and how code turns ideas into working systems.",
  },
  {
    title: "Data Analysis",
    description:
      "Finding patterns in information and turning them into insights that support better decisions.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden="true"
          className="bg-grid-fade pointer-events-none absolute inset-0"
        />
        <div className="relative mx-auto w-full max-w-5xl px-6 pb-16 pt-16 sm:pb-20 sm:pt-24">
          <p className="flex items-center gap-2.5 text-[0.68rem] font-medium uppercase tracking-[0.18em] text-muted">
            <span aria-hidden="true" className="h-px w-5 bg-muted/40" />
            About Me
          </p>
          <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl lg:text-6xl">
            Andrei Joaquin E. Demano
          </h1>
          <p className="mt-5 text-xs font-medium uppercase tracking-[0.16em] text-muted sm:text-sm">
            BSIT Student &middot; Section 302I &middot; ITC C506 &ndash; Predictive Modelling
          </p>
          <p className="mt-8 max-w-2xl text-xl leading-relaxed text-soft sm:text-2xl">
            &ldquo;A BSIT student exploring how data, programming, and predictive
            modelling can turn information into smarter decisions.&rdquo;
          </p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-5xl space-y-16 px-6 py-16 sm:space-y-20 sm:py-20">
        <section aria-labelledby="profile-heading">
          <SectionHeader id="profile-heading" eyebrow="Profile" title="At a Glance" />
          <dl className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
            {facts.map((fact) => (
              <div key={fact.label} className="bg-surface px-6 py-5">
                <dt className="text-[0.66rem] font-medium uppercase tracking-[0.16em] text-muted">
                  {fact.label}
                </dt>
                <dd className="mt-1.5 text-[0.98rem] font-medium text-ink">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section
          aria-labelledby="bio-heading"
          className="grid gap-8 border-t border-line pt-12 md:grid-cols-[1fr_1.5fr] md:gap-16"
        >
          <SectionHeader id="bio-heading" eyebrow="Biography" title="A Little About Me" />
          <div className="space-y-5 text-[1.02rem] leading-[1.85] text-body">
            <p>
              I am Andrei Joaquin E. Demano, a Bachelor of Science in Information
              Technology student from Section 302I. I am interested in computers,
              programming, and emerging technologies. Through this course, I aim to
              develop my understanding of predictive modelling, data analysis, and how
              technology can be used to solve real-world problems.
            </p>
            <p>
              I enjoy learning by building and experimenting. Whether that means writing
              a small program, exploring a dataset, or simply asking how a piece of
              technology actually works behind the scenes, I like understanding things by
              trying them out.
            </p>
            <p>
              This portfolio serves as a collection of my academic progress,
              laboratory activities, quizzes, examinations, and reflections throughout
              ITC C506 &ndash; Predictive Modelling.
            </p>
          </div>
        </section>

        <section
          aria-labelledby="interests-heading"
          className="grid gap-8 border-t border-line pt-12 md:grid-cols-[1fr_1.5fr] md:gap-16"
        >
          <SectionHeader
            id="interests-heading"
            eyebrow="Interests"
            title="What I'm Into"
          />
          <ul className="divide-y divide-line">
            {interests.map((interest, index) => (
              <li
                key={interest.title}
                className="flex gap-5 py-5 first:pt-0 last:pb-0"
              >
                <span className="pt-1 font-mono text-[0.68rem] font-medium uppercase tracking-[0.08em] text-muted">
                  0{index + 1}
                </span>
                <div>
                  <h3 className="text-base font-semibold tracking-tight text-ink">
                    {interest.title}
                  </h3>
                  <p className="mt-1.5 text-[0.95rem] leading-relaxed text-muted">
                    {interest.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="purpose-heading"
          className="grid gap-8 border-t border-line pt-12 md:grid-cols-[1fr_1.5fr] md:gap-16"
        >
          <SectionHeader
            id="purpose-heading"
            eyebrow="Purpose"
            title="Why This Portfolio"
          />
          <div className="space-y-5 text-[1.02rem] leading-[1.85] text-body">
            <p>
              This website serves as a living record of my academic journey through ITC
              C506 &ndash; Predictive Modelling. It brings together my articles,
              reflections, laboratory activities, quizzes, and examinations in one place
              so that my progress can be followed from the prelim period to the finals.
            </p>
            <p>
              Beyond documenting requirements, I wanted to build something that feels
              like a real personal portfolio: clean, readable, and easy to explore.
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-8 sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-10">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-ink">
              Explore the portfolio
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Start with the featured articles, or follow my progress from the prelim
              period.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 sm:mt-0 sm:shrink-0 sm:justify-end">
            <Link
              href="/#articles"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:opacity-90"
            >
              Articles &amp; Reflections
            </Link>
            <Link
              href="/prelim"
              className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink/25"
            >
              Start with Prelim
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
