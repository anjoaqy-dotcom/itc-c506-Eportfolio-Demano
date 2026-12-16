import type { Metadata } from "next";
import Link from "next/link";
import { AdminActivities } from "@/components/admin-activities";

export const metadata: Metadata = {
  title: "Manage Activities",
  description: "Private manager for activities, quizzes, and examinations.",
  robots: { index: false, follow: false },
};

export default function AdminActivitiesPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-16 sm:py-20">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2.5 text-[0.68rem] font-medium uppercase tracking-[0.18em] text-muted">
          <span aria-hidden="true" className="h-px w-5 bg-muted/40" />
          Portfolio Manager
        </p>
        <Link
          href="/admin"
          className="text-sm text-muted transition-colors hover:text-ink"
        >
          Manage Images
        </Link>
      </div>
      <h1 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">
        Activities
      </h1>
      <p className="mt-4 max-w-2xl text-[1.02rem] leading-relaxed text-soft">
        Add, edit, and reorder laboratory activities, quizzes, and examinations
        for each term. Changes are saved to GitHub and appear on the live
        portfolio automatically.
      </p>
      <div className="mt-10">
        <AdminActivities />
      </div>
    </div>
  );
}
