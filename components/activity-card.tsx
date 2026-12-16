import Image from "next/image";
import type { ActivityItem } from "@/content/academic";
import { formatAddedDate } from "@/lib/date";

type ActivityCardProps = {
  item: ActivityItem;
  label?: string;
};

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
    </article>
  );
}
