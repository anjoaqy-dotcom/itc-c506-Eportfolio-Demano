import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { articles, getArticle } from "@/content/articles";

type ArticlePageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);

  if (!article) {
    return { title: "Article Not Found" };
  }

  return {
    title: article.title,
    description: article.excerpt,
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = getArticle(slug);

  if (!article) {
    notFound();
  }

  const otherArticle = articles.find((item) => item.slug !== article.slug);

  return (
    <article>
      <div className="mx-auto w-full max-w-3xl px-6 pt-14 sm:pt-20">
        <Link
          href="/#articles"
          className="group inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
        >
          <span
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:-translate-x-0.5"
          >
            &larr;
          </span>
          Back to Articles &amp; Reflections
        </Link>

        <header className="mt-10 border-b border-line pb-10 sm:mt-14 sm:pb-12">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[0.68rem] font-medium uppercase tracking-[0.16em] text-muted">
            <span className="font-mono tracking-[0.08em]">Article {article.number}</span>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-muted/40" />
            <span>{article.category}</span>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-muted/40" />
            <span>ITC C506 &ndash; Predictive Modelling</span>
          </div>

          <h1 className="mt-6 text-[2.4rem] font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]">
            {article.title}
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-soft">
            {article.excerpt}
          </p>

          <p className="mt-6 text-sm text-muted">{article.readingTime}</p>
        </header>
      </div>

      <div className="mx-auto w-full max-w-3xl px-6 pt-10 sm:pt-12">
        <div className="max-w-[41rem]">
          {article.content.map((block, index) => {
            if (block.type === "heading") {
              return (
                <h2
                  key={index}
                  className="mt-11 text-xl font-semibold tracking-tight text-ink first:mt-0 sm:mt-12 sm:text-2xl"
                >
                  {block.text}
                </h2>
              );
            }

            if (block.type === "list") {
              return (
                <ul key={index} className="mt-5 space-y-4">
                  {block.items.map((item) => (
                    <li key={item.term} className="flex gap-3.5">
                      <span
                        aria-hidden="true"
                        className="mt-[0.72em] h-1 w-1 shrink-0 rounded-full bg-muted"
                      />
                      <span className="text-[1.04rem] leading-[1.85] text-body">
                        <strong className="font-semibold text-ink">
                          {item.term}:
                        </strong>{" "}
                        {item.text}
                      </span>
                    </li>
                  ))}
                </ul>
              );
            }

            return (
              <p
                key={index}
                className="mt-5 text-[1.04rem] leading-[1.85] text-body"
              >
                {block.text}
              </p>
            );
          })}
        </div>

        <section className="mt-16 rounded-2xl border border-line bg-surface p-7 sm:p-10">
          <p className="flex items-center gap-2.5 text-[0.68rem] font-medium uppercase tracking-[0.18em] text-muted">
            <span aria-hidden="true" className="h-px w-5 bg-muted/40" />
            Personal Reflection
          </p>
          <h2 className="mt-4 text-2xl font-semibold leading-tight tracking-tight text-ink sm:text-[1.9rem]">
            {article.reflection.title}
          </h2>
          <div className="mt-5 space-y-4">
            {article.reflection.paragraphs.map((paragraph) => (
              <p
                key={paragraph}
                className="text-[1.02rem] leading-[1.85] text-body"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </section>

        <nav
          className="mt-16 flex flex-col gap-6 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between"
          aria-label="Article navigation"
        >
          <Link
            href="/#articles"
            className="group inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
          >
            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:-translate-x-0.5"
            >
              &larr;
            </span>
            All articles
          </Link>

          {otherArticle && (
            <Link
              href={`/articles/${otherArticle.slug}`}
              className="group max-w-sm sm:text-right"
            >
              <span className="block text-[0.68rem] font-medium uppercase tracking-[0.16em] text-muted">
                Next article
              </span>
              <span className="mt-1.5 block text-base font-medium leading-snug text-ink underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-ink">
                {otherArticle.title}
                <span
                  aria-hidden="true"
                  className="ml-1 inline-block transition-transform duration-300 group-hover:translate-x-0.5"
                >
                  &rarr;
                </span>
              </span>
            </Link>
          )}
        </nav>
      </div>
    </article>
  );
}
