"use client";

import { useCallback, useEffect, useState } from "react";
import type {
  ActivityCategoryKey,
  PeriodActivities,
  PeriodSlug,
} from "@/content/academic";
import { ActivityCard } from "@/components/activity-card";
import { EmptyState } from "@/components/empty-state";

const categoryMeta: Array<{
  key: ActivityCategoryKey;
  number: string;
  title: string;
  description: string;
}> = [
  {
    key: "labs",
    number: "01",
    title: "Laboratory Activities",
    description: "Hands-on activities and exercises completed during laboratory sessions.",
  },
  {
    key: "assignments",
    number: "02",
    title: "Quizzes",
    description: "Short assessments and graded quizzes completed during the period.",
  },
  {
    key: "projects",
    number: "03",
    title: "Examination",
    description: "Period examinations and other major assessments.",
  },
];

function isPeriodActivities(value: unknown): value is PeriodActivities {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    Array.isArray(record.labs) &&
    Array.isArray(record.assignments) &&
    Array.isArray(record.projects)
  );
}

type LiveActivitySectionsProps = {
  slug: PeriodSlug;
  initialActivities: PeriodActivities;
};

export function LiveActivitySections({
  slug,
  initialActivities,
}: LiveActivitySectionsProps) {
  const [activities, setActivities] = useState<PeriodActivities>(initialActivities);

  const applyPayload = useCallback(
    (payload: unknown) => {
      if (typeof payload !== "object" || payload === null) return;
      const term = (payload as Record<string, unknown>)[slug];
      if (isPeriodActivities(term)) {
        setActivities(term);
      }
    },
    [slug]
  );

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const response = await fetch("/api/activities", { cache: "no-store" });
        if (!response.ok) return;
        const payload: unknown = await response.json();
        if (!cancelled) applyPayload(payload);
      } catch {
        // Keep the server-rendered activities if the refresh fails.
      }
    };

    void load();
    const handleFocus = () => {
      void load();
    };
    window.addEventListener("focus", handleFocus);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", handleFocus);
    };
  }, [applyPayload]);

  return (
    <>
      {categoryMeta.map((category) => {
        const items = activities[category.key];
        const headingId = `${slug}-${category.key}`;

        return (
          <section key={category.key} aria-labelledby={headingId}>
            <div className="flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
              <div>
                <p className="font-mono text-xs font-medium uppercase tracking-[0.1em] text-muted">
                  {category.number}
                </p>
                <h2
                  id={headingId}
                  className="mt-2 text-xl font-semibold tracking-tight text-ink sm:text-2xl"
                >
                  {category.title}
                </h2>
                <p className="mt-1.5 text-sm text-muted">{category.description}</p>
              </div>
              <span className="shrink-0 font-mono text-[0.68rem] font-medium uppercase tracking-[0.08em] text-muted">
                {items.length} {items.length === 1 ? "item" : "items"}
              </span>
            </div>

            <div className="mt-6">
              {items.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {items.map((item, index) => (
                    <ActivityCard
                      key={item.id ?? `${item.title}-${index}`}
                      item={item}
                      label={category.title}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState />
              )}
            </div>
          </section>
        );
      })}
    </>
  );
}
