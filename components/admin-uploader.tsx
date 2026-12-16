"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent, DragEvent, FormEvent } from "react";

type AdminImage = {
  name: string;
  kind?: "image" | "document";
  path: string;
  url: string;
  sha: string;
  size: number;
};

type UploadEntry = {
  id: string;
  name: string;
  state: "uploading" | "done" | "error";
  message?: string;
  path?: string;
};

const STORAGE_KEY = "itc-admin-password";
const MAX_BYTES = 4 * 1024 * 1024;

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fileExtension(name: string) {
  const dot = name.lastIndexOf(".");
  if (dot <= 0 || dot === name.length - 1) return "FILE";
  return name.slice(dot + 1).toUpperCase();
}

export function AdminUploader() {
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [images, setImages] = useState<AdminImage[]>([]);
  const [uploads, setUploads] = useState<UploadEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const copyTimer = useRef<number | null>(null);

  const loadImages = useCallback(async (pw: string, silent = false) => {
    try {
      const response = await fetch("/api/admin/images", {
        headers: { "x-admin-password": pw },
        cache: "no-store",
      });
      const data = (await response.json().catch(() => ({}))) as {
        files?: AdminImage[];
        images?: AdminImage[];
        error?: string;
      };
      if (!response.ok) {
        throw new Error(data.error || "Could not load files.");
      }
      setImages(data.files ?? data.images ?? []);
      setUnlocked(true);
      setError(null);
      return true;
    } catch (caught) {
      if (!silent) {
        setError(caught instanceof Error ? caught.message : "Could not load files.");
      }
      return false;
    }
  }, []);

  useEffect(() => {
    const saved = window.sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      setPassword(saved);
      void loadImages(saved);
    }
  }, [loadImages]);

  useEffect(() => {
    return () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    };
  }, []);

  const handleUnlock = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!password.trim()) {
      setError("Enter the admin password.");
      return;
    }
    setUnlocking(true);
    const ok = await loadImages(password);
    if (ok) window.sessionStorage.setItem(STORAGE_KEY, password);
    setUnlocking(false);
  };

  const lock = () => {
    window.sessionStorage.removeItem(STORAGE_KEY);
    setPassword("");
    setUnlocked(false);
    setImages([]);
    setUploads([]);
    setError(null);
    setDragging(false);
  };

  const refresh = async () => {
    setRefreshing(true);
    await loadImages(password);
    setRefreshing(false);
  };

  const uploadFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;
    setError(null);

    for (const file of files) {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setUploads((current) => [
        { id, name: file.name || "image", state: "uploading" },
        ...current,
      ]);

      if (file.size > MAX_BYTES) {
        setUploads((current) =>
          current.map((entry) =>
            entry.id === id
              ? { ...entry, state: "error", message: "Too large. The maximum size is 4 MB." }
              : entry
          )
        );
        continue;
      }

      const form = new FormData();
      form.append("file", file);
      try {
        const response = await fetch("/api/admin/upload", {
          method: "POST",
          headers: { "x-admin-password": password },
          body: form,
        });
        const data = (await response.json().catch(() => ({}))) as {
          path?: string;
          replaced?: boolean;
          error?: string;
        };
        if (!response.ok) {
          throw new Error(data.error || "Upload failed.");
        }
        setUploads((current) =>
          current.map((entry) =>
            entry.id === id
              ? {
                  ...entry,
                  state: "done",
                  message: data.replaced ? "Updated" : "Uploaded",
                  path: data.path,
                }
              : entry
          )
        );
      } catch (caught) {
        setUploads((current) =>
          current.map((entry) =>
            entry.id === id
              ? {
                  ...entry,
                  state: "error",
                  message: caught instanceof Error ? caught.message : "Upload failed.",
                }
              : entry
          )
        );
      }
    }

    await loadImages(password, true);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (event.dataTransfer.files?.length) {
      void uploadFiles(event.dataTransfer.files);
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const next = event.relatedTarget as Node | null;
    if (next && event.currentTarget.contains(next)) return;
    setDragging(false);
  };

  const handlePick = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files?.length) {
      void uploadFiles(event.target.files);
    }
    event.target.value = "";
  };

  const copyPath = async (image: AdminImage) => {
    try {
      await navigator.clipboard.writeText(image.path);
      setCopied(image.name);
    } catch {
      window.prompt("Copy this path:", image.path);
      return;
    }
    if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(null), 1600);
  };

  const removeImage = async (image: AdminImage) => {
    const confirmed = window.confirm(`Delete "${image.name}" from the repository?`);
    if (!confirmed) return;
    setDeleting(image.name);
    setError(null);
    try {
      const response = await fetch(
        `/api/admin/images?name=${encodeURIComponent(image.name)}`,
        {
          method: "DELETE",
          headers: { "x-admin-password": password },
        }
      );
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        throw new Error(data.error || "Delete failed.");
      }
      setImages((current) => current.filter((item) => item.name !== image.name));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Delete failed.");
    } finally {
      setDeleting(null);
    }
  };

  if (!unlocked) {
    return (
      <section className="max-w-md rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <h2 className="text-lg font-semibold tracking-tight text-ink">Admin Access</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Enter the admin password to upload images and documents, and manage
          existing files.
        </p>
        <form onSubmit={handleUnlock} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-password"
              className="text-[0.68rem] font-medium uppercase tracking-[0.16em] text-muted"
            >
              Admin Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 h-11 w-full rounded-xl border border-line bg-paper px-4 text-sm text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-ink/40"
              placeholder="Enter password"
            />
          </div>
          {error && (
            <p
              role="alert"
              className="rounded-xl border border-line bg-paper px-4 py-3 text-sm text-ink"
            >
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={unlocking}
            className="inline-flex h-11 items-center justify-center rounded-full bg-ink px-6 text-sm font-medium text-paper transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {unlocking ? "Checking..." : "Unlock"}
          </button>
        </form>
      </section>
    );
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {images.length} {images.length === 1 ? "file" : "files"} in
          <code className="ml-1 font-mono text-xs text-body">
            public/uploads/activities/
          </code>
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={refreshing}
            className="inline-flex h-9 items-center rounded-full border border-line bg-surface px-4 text-sm text-ink transition-colors hover:border-ink/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
          <button
            type="button"
            onClick={lock}
            className="inline-flex h-9 items-center rounded-full border border-line bg-surface px-4 text-sm text-ink transition-colors hover:border-ink/20"
          >
            Lock
          </button>
        </div>
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        aria-label="Upload image or document files"
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-12 text-center transition-colors ${
          dragging
            ? "border-ink bg-ink/[0.04]"
            : "border-muted/40 bg-surface hover:border-ink/40"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.csv,.zip,.odt,.ods,.odp,.rtf"
          multiple
          onChange={handlePick}
          onClick={(event) => event.stopPropagation()}
          className="hidden"
        />
        <span
          aria-hidden="true"
          className="grid h-11 w-11 place-items-center rounded-full border border-line bg-paper text-ink"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
          >
            <path d="M12 16V4m0 0 4 4m-4-4-4 4" />
            <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
          </svg>
        </span>
        <p className="mt-4 text-base font-medium tracking-tight text-ink">
          {dragging ? "Drop files to upload" : "Drag and drop images or documents here"}
        </p>
        <p className="mt-1.5 text-sm text-muted">
          or click to choose files. PNG, JPG, WebP, GIF, PDF, Word, PowerPoint,
          Excel, text, CSV, ZIP, or OpenDocument up to 4 MB each.
        </p>
        <p className="mt-3 font-mono text-[0.68rem] uppercase tracking-[0.08em] text-muted">
          Uploads commit to GitHub and go live after redeploy
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-2xl border border-line bg-surface px-5 py-4 text-sm text-ink"
        >
          {error}
        </p>
      )}

      {uploads.length > 0 && (
        <section aria-label="Upload results">
          <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
            {uploads.map((entry) => (
              <li
                key={entry.id}
                className="flex items-start justify-between gap-4 px-5 py-3.5 text-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{entry.name}</p>
                  {entry.path && (
                    <p className="truncate font-mono text-xs text-muted">{entry.path}</p>
                  )}
                </div>
                <span
                  className={`shrink-0 text-xs ${
                    entry.state === "error"
                      ? "text-ink underline decoration-line underline-offset-4"
                      : "text-muted"
                  }`}
                >
                  {entry.state === "uploading"
                    ? "Uploading..."
                    : entry.message || "Upload failed."}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="uploaded-images-heading">
        <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.1em] text-muted">
              Library
            </p>
            <h2
              id="uploaded-images-heading"
              className="mt-1.5 text-xl font-semibold tracking-tight text-ink sm:text-2xl"
            >
              Uploaded Files
            </h2>
          </div>
        </div>

        {images.length === 0 ? (
          <div className="mt-6 flex items-center justify-center gap-3 rounded-2xl border border-dashed border-muted/40 bg-surface/60 px-6 py-12 text-center">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-muted/40"
            />
            <p className="text-sm text-muted">
              No files uploaded yet. Drag your first image or document above.
            </p>
          </div>
        ) : (
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((image) => (
              <li
                key={image.name}
                className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-line bg-paper">
                  {image.kind === "document" ? (
                    <div className="flex h-full w-full items-center justify-center">
                      <span className="rounded-full border border-line bg-surface px-3 py-1 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-muted">
                        {fileExtension(image.name)}
                      </span>
                    </div>
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={image.url}
                      alt={image.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="break-all text-sm font-semibold tracking-tight text-ink">
                      {image.name}
                    </p>
                    <span className="shrink-0 font-mono text-[0.65rem] text-muted">
                      {formatBytes(image.size)}
                    </span>
                  </div>
                  <p className="mt-2 rounded-lg border border-line bg-paper px-2.5 py-1.5 font-mono text-[0.7rem] break-all text-muted">
                    {image.path}
                  </p>
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void copyPath(image)}
                      className="inline-flex h-8 flex-1 items-center justify-center rounded-full border border-line bg-paper px-3 text-xs font-medium text-ink transition-colors hover:border-ink/30"
                    >
                      {copied === image.name ? "Copied" : "Copy path"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void removeImage(image)}
                      disabled={deleting === image.name}
                      className="inline-flex h-8 items-center justify-center rounded-full border border-line bg-paper px-3 text-xs font-medium text-muted transition-colors hover:border-ink/30 hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {deleting === image.name ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-line bg-surface p-6 sm:p-7">
        <h2 className="text-base font-semibold tracking-tight text-ink">
          How to use an uploaded file
        </h2>
        <ol className="mt-3 list-inside list-decimal space-y-2 text-sm leading-relaxed text-muted">
          <li>Upload or pick an image or document from the library above.</li>
          <li>
            Open{" "}
            <Link
              href="/admin/activities"
              className="text-ink underline decoration-line underline-offset-4 transition-colors hover:decoration-ink"
            >
              Manage Activities
            </Link>{" "}
            and attach it: images become the item image, documents appear as
            file links on the activity.
          </li>
          <li>Save the item there. Viewers will see it shortly.</li>
        </ol>
      </section>
    </div>
  );
}
