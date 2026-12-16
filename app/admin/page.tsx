import type { Metadata } from "next";
import { AdminUploader } from "@/components/admin-uploader";

export const metadata: Metadata = {
  title: "Manage Images",
  description: "Private manager for uploading activity images.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-16 sm:py-20">
      <p className="flex items-center gap-2.5 text-[0.68rem] font-medium uppercase tracking-[0.18em] text-muted">
        <span aria-hidden="true" className="h-px w-5 bg-muted/40" />
        Portfolio Manager
      </p>
      <h1 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">
        Activity Images
      </h1>
      <p className="mt-4 max-w-2xl text-[1.02rem] leading-relaxed text-soft">
        Drag and drop images here to add them to your GitHub repository. Once uploaded,
        copy the path and use it as the image field for an activity.
      </p>
      <div className="mt-10">
        <AdminUploader />
      </div>
    </div>
  );
}
