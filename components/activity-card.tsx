import Image from "next/image";
import type { ActivityItem } from "@/content/academic";
import { formatAddedDate } from "@/lib/date";

type ActivityCardProps = {
  item: ActivityItem;
  label?: string;
};

function fileExtension(name: string) {
  const dot = name.lastIndexOf(".");
  if (dot <= 0 || dot === name.length - 1) return "FILE";
  return name.slice(dot + 1).toUpperCase();
}

export function ActivityCard({ item, label }: ActivityCardProps) {
  const dateAdded = formatAddedDate(item.dateAdded);

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-ink/20 hover:shadow-[0_16px_36px_-26px_rgba(0,0,0,0.25)]">
      {item.image && (
        <div className="relative mb-5 aspect-[4/3] max-h-48 w-full overflow-hidden rounded-xl border border-line bg-paper">
          <Image
            src={item.image}
            alt={item.alt ?? item.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 480px"
            className="object-cover"
          />
        </div>
      )}
      {(label || dateAdded) && (
        <div className="flex items-center justify-between gap-3">
          {label && (
            <span className="text-[0.65rem] font-medium uppercase tracking-[0.16em] text-muted">
              {label}
            </span>
          )}
          {dateAdded && (
            <span className="text-xs text-muted">Added {dateAdded}</span>
          )}
        </div>
      )}
      <h3 className="mt-3 text-lg font-semibold tracking-tight text-ink">
        {item.title}
      </h3>
      {Array.isArray(item.files) && item.files.length > 0 && (
        <ul
          className="mt-4 flex flex-wrap gap-2"
          aria-label={`Files for ${item.title}`}
        >
          {item.files.map((file) => (
            <li key={file.path} className="max-w-full">
              <a
                href={file.url ?? file.path}
                target="_blank"
                rel="noopener noreferrer"
                title={`Open ${file.name}`}
                className="inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-ink/30"
              >
                <span className="shrink-0 font-mono text-[0.6rem] font-semibold uppercase tracking-[0.08em] text-muted">
                  {fileExtension(file.name)}
                </span>
                <span className="truncate">{file.name}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
