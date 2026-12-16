import Link from "next/link";
import type { Article } from "@/content/articles";

type ArticleCardProps = {
  article: Article;
};

export function ArticleCard({ article }: ArticleCardProps) {
  return (
    <Link
      href={`/articles/${article.slug}`}
      className="group relative flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-7 transition-all duration-300 hover:-translate-y-1 hover:border-ink/20 hover:shadow-[0_18px_40px_-24px_rgba(0,0,0,0.22)] sm:p-9"
    >
      <div>
        <div className="flex items-center justify-between gap-4 text-[0.68rem] font-medium uppercase tracking-[0.16em] text-muted">
          <span className="font-mono tracking-[0.08em]">Article {article.number}</span>
          <span>{article.category}</span>
        </div>
        <h3 className="mt-6 text-[1.7rem] font-semibold leading-[1.15] tracking-tight text-ink sm:text-[1.85rem]">
          {article.title}
        </h3>
        <p className="mt-4 text-[0.95rem] leading-relaxed text-soft">
          {article.excerpt}
        </p>
      </div>
      <div className="mt-8 flex items-center justify-between border-t border-line pt-5 text-sm">
        <span className="text-muted">{article.readingTime}</span>
        <span className="inline-flex items-center gap-2 font-medium text-ink">
          Read article
          <span
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:translate-x-1"
          >
            &rarr;
          </span>
        </span>
      </div>
    </Link>
  );
}
