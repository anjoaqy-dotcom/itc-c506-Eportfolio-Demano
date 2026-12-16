"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent, DragEvent, FormEvent } from "react";
import type { ActivityFile } from "@/content/types";
import { cn } from "@/lib/utils";
import { formatAddedDate, todayIsoDate } from "@/lib/date";

type TermKey = "prelim" | "midterm" | "finals";
type CategoryKey = "labs" | "assignments" | "projects";

type AdminActivity = {
  id?: string;
  title: string;
  dateAdded?: string;
  image?: string;
  alt?: string;
  files?: ActivityFile[];
};

type ActivitiesData = Record<TermKey, Record<CategoryKey, AdminActivity[]>>;

type LibraryImage = {
  name: string;
  kind?: "image" | "document";
  path: string;
  url: string;
  sha: string;
  size: number;
};

type EditorState = {
  term: TermKey;
  category: CategoryKey;
  index: number | null;
  title: string;
  dateAdded: string;
  image: string;
  alt: string;
  files: ActivityFile[];
};

const STORAGE_KEY = "itc-admin-password";
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

const TERMS: Array<{ slug: TermKey; label: string; order: string }> = [
  { slug: "prelim", label: "Prelim", order: "01" },
  { slug: "midterm", label: "Midterm", order: "02" },
  { slug: "finals", label: "Finals", order: "03" },
];

const CATEGORIES: Array<{
  key: CategoryKey;
  number: string;
  title: string;
  singular: string;
  description: string;
}> = [
  {
    key: "labs",
    number: "01",
    title: "Laboratory Activities",
    singular: "Laboratory Activity",
    description: "Hands-on activities and exercises completed during laboratory sessions.",
  },
  {
    key: "assignments",
    number: "02",
    title: "Quizzes",
    singular: "Quiz",
    description: "Short assessments and graded quizzes completed during the period.",
  },
  {
    key: "projects",
    number: "03",
    title: "Examination",
    singular: "Examination",
    description: "Period examinations and other major assessments.",
  },
];

const EMPTY_DATA: ActivitiesData = {
  prelim: { labs: [], assignments: [], projects: [] },
  midterm: { labs: [], assignments: [], projects: [] },
  finals: { labs: [], assignments: [], projects: [] },
};

const labelClass =
  "block text-[0.68rem] font-medium uppercase tracking-[0.16em] text-muted";
const inputClass =
  "mt-1.5 h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-ink/40";
const smallButtonClass =
  "inline-flex h-8 items-center justify-center rounded-full border border-line bg-paper px-3 text-xs font-medium text-ink transition-colors hover:border-ink/30 disabled:cursor-not-allowed disabled:opacity-50";

function cloneData(input: ActivitiesData): ActivitiesData {
  return JSON.parse(JSON.stringify(input)) as ActivitiesData;
}

function newId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `act-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeClientData(input: unknown): ActivitiesData | null {
  if (typeof input !== "object" || input === null) return null;
  const source = input as Record<string, unknown>;
  const result = {} as ActivitiesData;

  for (const term of TERMS) {
    const termSource = source[term.slug];
    if (typeof termSource !== "object" || termSource === null) return null;
    const termRecord = termSource as Record<string, unknown>;
    const termResult = {} as Record<CategoryKey, AdminActivity[]>;
    for (const category of CATEGORIES) {
      const list = termRecord[category.key];
      if (!Array.isArray(list)) return null;
      termResult[category.key] = list.filter(
        (item): item is AdminActivity =>
          typeof item === "object" &&
          item !== null &&
          typeof (item as { title?: unknown }).title === "string"
      );
    }
    result[term.slug] = termResult;
  }

  return result;
}

function countItems(data: ActivitiesData) {
  let total = 0;
  for (const term of TERMS) {
    for (const category of CATEGORIES) {
      total += data[term.slug][category.key].length;
    }
  }
  return total;
}

export function AdminActivities() {
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState<ActivitiesData>(() => cloneData(EMPTY_DATA));
  const [term, setTerm] = useState<TermKey>("prelim");
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [library, setLibrary] = useState<LibraryImage[]>([]);
  const [docLibrary, setDocLibrary] = useState<LibraryImage[]>([]);
  const [previewUrls, setPreviewUrls] = useState<Record<string, string>>({});
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [docLibraryOpen, setDocLibraryOpen] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [editorDragging, setEditorDragging] = useState(false);
  const [docDragging, setDocDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const editorFileRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const loadLibrary = useCallback(async (pw: string) => {
    try {
      const response = await fetch("/api/admin/images?kind=image", {
        headers: { "x-admin-password": pw },
        cache: "no-store",
      });
      if (!response.ok) return;
      const payload = (await response.json().catch(() => ({}))) as {
        files?: LibraryImage[];
      };
      const list = Array.isArray(payload.files) ? payload.files : [];
      setLibrary(list);
      setPreviewUrls(Object.fromEntries(list.map((image) => [image.path, image.url])));
    } catch {
      // The image library is optional while editing text.
    }
  }, []);

  const loadDocumentLibrary = useCallback(async (pw: string) => {
    try {
      const response = await fetch("/api/admin/images?kind=document", {
        headers: { "x-admin-password": pw },
        cache: "no-store",
      });
      if (!response.ok) return;
      const payload = (await response.json().catch(() => ({}))) as {
        files?: LibraryImage[];
      };
      setDocLibrary(Array.isArray(payload.files) ? payload.files : []);
    } catch {
      // The document library is optional while editing text.
    }
  }, []);

  const loadActivities = useCallback(async (pw: string, silent = false) => {
    try {
      const response = await fetch("/api/admin/activities", {
        headers: { "x-admin-password": pw },
        cache: "no-store",
      });
      const payload = (await response.json().catch(() => ({}))) as {
        data?: unknown;
        error?: string;
      };
      if (!response.ok) {
        throw new Error(payload.error || "Could not load activities.");
      }
      const normalized = normalizeClientData(payload.data);
      if (!normalized) {
        throw new Error("Unexpected activities format.");
      }
      setData(normalized);
      setUnlocked(true);
      setError(null);
      return true;
    } catch (caught) {
      if (!silent) {
        setError(caught instanceof Error ? caught.message : "Could not load activities.");
      }
      return false;
    }
  }, []);

  const unlockWith = useCallback(
    async (pw: string): Promise<boolean> => {
      const ok = await loadActivities(pw);
      if (ok) {
        window.sessionStorage.setItem(STORAGE_KEY, pw);
        void loadLibrary(pw);
        void loadDocumentLibrary(pw);
      }
      return ok;
    },
    [loadActivities, loadLibrary, loadDocumentLibrary]
  );

  useEffect(() => {
    const saved = window.sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      setPassword(saved);
      void unlockWith(saved);
    }
  }, [unlockWith]);

  const handleUnlock = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!password.trim()) {
      setError("Enter the admin password.");
      return;
    }
    setUnlocking(true);
    await unlockWith(password);
    setUnlocking(false);
  };

  const lock = () => {
    window.sessionStorage.removeItem(STORAGE_KEY);
    setPassword("");
    setUnlocked(false);
    setData(cloneData(EMPTY_DATA));
    setTerm("prelim");
    setEditor(null);
    setLibrary([]);
    setDocLibrary([]);
    setPreviewUrls({});
    setLibraryOpen(false);
    setDocLibraryOpen(false);
    setDocDragging(false);
    setError(null);
    setNotice(null);
  };

  const refresh = async () => {
    setRefreshing(true);
    const ok = await loadActivities(password);
    if (ok) {
      await loadLibrary(password);
      await loadDocumentLibrary(password);
    }
    setRefreshing(false);
  };

  const persist = async (nextData: ActivitiesData, message: string): Promise<boolean> => {
    setSaving(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/activities", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": password,
        },
        body: JSON.stringify({ data: nextData }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        data?: unknown;
        error?: string;
      };
      if (!response.ok) {
        throw new Error(payload.error || "Could not save activities.");
      }
      const normalized = normalizeClientData(payload.data) ?? nextData;
      setData(normalized);
      setNotice(message);
      return true;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save activities.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const openNew = (nextTerm: TermKey, category: CategoryKey) => {
    setError(null);
    setLibraryOpen(false);
    setDocLibraryOpen(false);
    setEditor({
      term: nextTerm,
      category,
      index: null,
      title: "",
      dateAdded: todayIsoDate(),
      image: "",
      alt: "",
      files: [],
    });
  };

  const openEdit = (
    nextTerm: TermKey,
    category: CategoryKey,
    index: number,
    item: AdminActivity
  ) => {
    setError(null);
    setLibraryOpen(false);
    setDocLibraryOpen(false);
    setEditor({
      term: nextTerm,
      category,
      index,
      title: item.title,
      dateAdded: item.dateAdded ?? todayIsoDate(),
      image: item.image ?? "",
      alt: item.alt ?? "",
      files: Array.isArray(item.files)
        ? item.files.map((file) => ({ ...file }))
        : [],
    });
  };

  const closeEditor = () => {
    setEditor(null);
    setLibraryOpen(false);
    setDocLibraryOpen(false);
    setEditorDragging(false);
    setDocDragging(false);
  };

  const saveEditor = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editor) return;
    const title = editor.title.trim();
    if (!title) {
      setError("Add a title before saving.");
      return;
    }

    const item: AdminActivity = {
      id:
        editor.index !== null
          ? data[editor.term][editor.category][editor.index]?.id ?? newId()
          : newId(),
      title,
      dateAdded: editor.dateAdded || todayIsoDate(),
    };
    const image = editor.image.trim();
    const alt = editor.alt.trim();
    const files = editor.files.map((file) => ({
      name: file.name,
      path: file.path,
      ...(file.url ? { url: file.url } : {}),
    }));
    if (image) item.image = image;
    if (alt) item.alt = alt;
    if (files.length > 0) item.files = files;

    const next = cloneData(data);
    if (editor.index === null) {
      next[editor.term][editor.category].push(item);
    } else {
      next[editor.term][editor.category][editor.index] = item;
    }

    const ok = await persist(next, "Saved. Viewers will see it shortly.");
    if (ok) closeEditor();
  };

  const deleteItem = async (
    nextTerm: TermKey,
    category: CategoryKey,
    index: number,
    title: string
  ) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    const next = cloneData(data);
    next[nextTerm][category].splice(index, 1);
    if (editor && editor.term === nextTerm && editor.category === category) {
      closeEditor();
    }
    await persist(next, "Deleted. Viewers will see the change shortly.");
  };

  const moveItem = async (
    nextTerm: TermKey,
    category: CategoryKey,
    index: number,
    direction: -1 | 1
  ) => {
    const list = data[nextTerm][category];
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    const next = cloneData(data);
    const items = next[nextTerm][category];
    const [moved] = items.splice(index, 1);
    items.splice(target, 0, moved);
    if (editor && editor.term === nextTerm && editor.category === category) {
      closeEditor();
    }
    await persist(next, "Order updated. Viewers will see it shortly.");
  };

  const uploadEditorImage = async (fileList: FileList | File[]) => {
    const file = Array.from(fileList)[0];
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) {
      setError("File is too large. The maximum size is 4 MB.");
      return;
    }
    setUploadingImage(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { "x-admin-password": password },
        body: form,
      });
      const payload = (await response.json().catch(() => ({}))) as {
        name?: string;
        kind?: string;
        path?: string;
        url?: string;
        error?: string;
      };
      if (!response.ok) {
        throw new Error(payload.error || "Image upload failed.");
      }
      if (payload.path) {
        const path = payload.path;
        const url = payload.url ?? "";
        if (payload.kind === "document" && payload.name) {
          const document: ActivityFile = {
            name: payload.name,
            path,
            ...(url ? { url } : {}),
          };
          setEditor((current) => {
            if (!current) return current;
            if (current.files.some((entry) => entry.path === path)) {
              return current;
            }
            return { ...current, files: [...current.files, document] };
          });
          setNotice("Document uploaded and attached. Save the item to publish it.");
          void loadDocumentLibrary(password);
          return;
        }
        setPreviewUrls((current) => ({ ...current, [path]: url }));
        const fallbackAlt = file.name
          .replace(/\.[^.]+$/, "")
          .replace(/[-_]+/g, " ")
          .trim();
        setEditor((current) =>
          current
            ? { ...current, image: path, alt: current.alt || fallbackAlt }
            : current
        );
        setNotice("Image uploaded. Save the item to publish it.");
        void loadLibrary(password);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Image upload failed.");
    } finally {
      setUploadingImage(false);
    }
  };

  const uploadEditorDocuments = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;
    setUploadingFile(true);
    setError(null);
    try {
      const uploaded: ActivityFile[] = [];
      let firstError: string | null = null;

      for (const file of files) {
        if (file.size > MAX_IMAGE_BYTES) {
          firstError =
            firstError ??
            `"${file.name}" is too large. The maximum size is 4 MB.`;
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
          const payload = (await response.json().catch(() => ({}))) as {
            name?: string;
            kind?: string;
            path?: string;
            url?: string;
            error?: string;
          };
          if (!response.ok) {
            throw new Error(payload.error || `Could not upload "${file.name}".`);
          }
          if (payload.kind === "image" && payload.path) {
            const imagePath = payload.path;
            const imageUrl = payload.url ?? "";
            setPreviewUrls((current) => ({ ...current, [imagePath]: imageUrl }));
            const fallbackAlt = file.name
              .replace(/\.[^.]+$/, "")
              .replace(/[-_]+/g, " ")
              .trim();
            setEditor((current) =>
              current
                ? {
                    ...current,
                    image: imagePath,
                    alt: current.alt || fallbackAlt,
                  }
                : current
            );
            setNotice("Image uploaded and set as the item image. Save the item to publish it.");
            void loadLibrary(password);
            continue;
          }
          if (payload.kind !== "document" || !payload.name || !payload.path) {
            throw new Error(`"${file.name}" is not a supported file.`);
          }
          uploaded.push({
            name: payload.name,
            path: payload.path,
            ...(payload.url ? { url: payload.url } : {}),
          });
        } catch (caught) {
          firstError =
            firstError ??
            (caught instanceof Error
              ? caught.message
              : `Could not upload "${file.name}".`);
        }
      }

      if (uploaded.length > 0) {
        setEditor((current) => {
          if (!current) return current;
          const nextFiles = [...current.files];
          for (const file of uploaded) {
            if (!nextFiles.some((entry) => entry.path === file.path)) {
              nextFiles.push(file);
            }
          }
          return { ...current, files: nextFiles };
        });
        setNotice("Files uploaded. Save the item to publish them.");
        void loadDocumentLibrary(password);
      }
      if (firstError) setError(firstError);
    } finally {
      setUploadingFile(false);
    }
  };

  const handleEditorDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setEditorDragging(false);
    if (event.dataTransfer.files?.length) {
      void uploadEditorImage(event.dataTransfer.files);
    }
  };

  const handleEditorDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setEditorDragging(true);
  };

  const handleEditorDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const next = event.relatedTarget as Node | null;
    if (next && event.currentTarget.contains(next)) return;
    setEditorDragging(false);
  };

  const handleEditorPick = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files?.length) {
      void uploadEditorImage(event.target.files);
    }
    event.target.value = "";
  };

  const handleDocumentDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDocDragging(false);
    if (event.dataTransfer.files?.length) {
      void uploadEditorDocuments(event.dataTransfer.files);
    }
  };

  const handleDocumentDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDocDragging(true);
  };

  const handleDocumentDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const next = event.relatedTarget as Node | null;
    if (next && event.currentTarget.contains(next)) return;
    setDocDragging(false);
  };

  const handleDocumentPick = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files?.length) {
      void uploadEditorDocuments(event.target.files);
    }
    event.target.value = "";
  };

  const chooseLibraryImage = (image: LibraryImage) => {
    const fallbackAlt = image.name
      .replace(/\.[^.]+$/, "")
      .replace(/[-_]+/g, " ")
      .trim();
    setEditor((current) =>
      current
        ? { ...current, image: image.path, alt: current.alt || fallbackAlt }
        : current
    );
    setLibraryOpen(false);
  };

  const attachLibraryFile = (file: LibraryImage) => {
    setEditor((current) => {
      if (!current) return current;
      if (current.files.some((entry) => entry.path === file.path)) {
        return current;
      }
      return {
        ...current,
        files: [
          ...current.files,
          { name: file.name, path: file.path, ...(file.url ? { url: file.url } : {}) },
        ],
      };
    });
    setDocLibraryOpen(false);
  };

  const removeAttachedFile = (path: string) => {
    setEditor((current) =>
      current
        ? {
            ...current,
            files: current.files.filter((file) => file.path !== path),
          }
        : current
    );
  };

  if (!unlocked) {
    return (
      <section className="max-w-md rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <h2 className="text-lg font-semibold tracking-tight text-ink">Admin Access</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Enter the admin password to add and edit activities, quizzes, and
          examinations.
        </p>
        <form onSubmit={handleUnlock} className="mt-6 space-y-4">
          <div>
            <label htmlFor="activities-admin-password" className={labelClass}>
              Admin Password
            </label>
            <input
              id="activities-admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={inputClass}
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
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {countItems(data)} {countItems(data) === 1 ? "item" : "items"} across{" "}
          Prelim, Midterm, and Finals. Changes commit to GitHub and go live
          without a redeploy.
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={refreshing || saving}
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

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Terms">
        {TERMS.map((item) => {
          const active = term === item.slug;
          return (
            <button
              key={item.slug}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setTerm(item.slug);
                closeEditor();
              }}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm transition-colors",
                active
                  ? "border-ink bg-ink font-medium text-paper"
                  : "border-line bg-surface text-muted hover:border-ink/30 hover:text-ink"
              )}
            >
              <span
                className={cn(
                  "font-mono text-[0.62rem] uppercase tracking-[0.08em]",
                  active ? "text-paper/70" : "text-muted"
                )}
              >
                {item.order}
              </span>
              {item.label}
            </button>
          );
        })}
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-2xl border border-line bg-surface px-5 py-3.5 text-sm text-ink"
        >
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="rounded-2xl border border-line bg-surface px-5 py-3.5 text-sm text-muted"
        >
          {notice}
        </p>
      )}

      <div className="space-y-6">
        {CATEGORIES.map((category) => {
          const items = data[term][category.key];
          const editing =
            editor && editor.term === term && editor.category === category.key
              ? editor
              : null;

          return (
            <section
              key={category.key}
              aria-labelledby={`admin-${term}-${category.key}`}
              className="rounded-2xl border border-line bg-surface p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
                <div>
                  <p className="font-mono text-[0.68rem] font-medium uppercase tracking-[0.1em] text-muted">
                    {category.number}
                  </p>
                  <h2
                    id={`admin-${term}-${category.key}`}
                    className="mt-1.5 text-lg font-semibold tracking-tight text-ink"
                  >
                    {category.title}
                  </h2>
                  <p className="mt-1 text-sm text-muted">{category.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[0.65rem] uppercase tracking-[0.08em] text-muted">
                    {items.length} {items.length === 1 ? "item" : "items"}
                  </span>
                  <button
                    type="button"
                    onClick={() => openNew(term, category.key)}
                    disabled={saving}
                    className="inline-flex h-8 items-center rounded-full bg-ink px-3.5 text-xs font-medium text-paper transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Add {category.singular}
                  </button>
                </div>
              </div>

              {items.length === 0 ? (
                <p className="mt-4 text-sm text-muted">
                  Nothing added yet. Use the Add button to create the first{" "}
                  {category.singular.toLowerCase()}.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-line">
                  {items.map((item, index) => (
                    <li
                      key={item.id ?? `${item.title}-${index}`}
                      className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0"
                    >
                      {item.image && (
                        <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-line bg-paper">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={previewUrls[item.image] ?? item.image}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold tracking-tight text-ink">
                          {item.title}
                        </p>
                        {formatAddedDate(item.dateAdded) && (
                          <p className="mt-0.5 text-xs text-muted">
                            Added {formatAddedDate(item.dateAdded)}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => void moveItem(term, category.key, index, -1)}
                          disabled={index === 0 || saving}
                          aria-label={`Move ${item.title} up`}
                          title="Move up"
                          className={cn(smallButtonClass, "w-8 px-0")}
                        >
                          &uarr;
                        </button>
                        <button
                          type="button"
                          onClick={() => void moveItem(term, category.key, index, 1)}
                          disabled={index === items.length - 1 || saving}
                          aria-label={`Move ${item.title} down`}
                          title="Move down"
                          className={cn(smallButtonClass, "w-8 px-0")}
                        >
                          &darr;
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(term, category.key, index, item)}
                          disabled={saving}
                          className={smallButtonClass}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void deleteItem(term, category.key, index, item.title)
                          }
                          disabled={saving}
                          className={cn(smallButtonClass, "text-muted hover:text-ink")}
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {editing && (
                <form
                  onSubmit={saveEditor}
                  className="mt-5 space-y-4 rounded-xl border border-line bg-paper p-4 sm:p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold tracking-tight text-ink">
                      {editing.index === null
                        ? `New ${category.singular}`
                        : `Edit ${category.singular}`}
                    </h3>
                    <button
                      type="button"
                      onClick={closeEditor}
                      className="text-xs text-muted transition-colors hover:text-ink"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor="activity-title" className={labelClass}>
                        Title
                      </label>
                      <input
                        id="activity-title"
                        value={editing.title}
                        onChange={(event) =>
                          setEditor({ ...editing, title: event.target.value })
                        }
                        maxLength={200}
                        required
                        placeholder={`e.g. ${category.singular} 1: Getting Started`}
                        className={inputClass}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <span className={labelClass}>Date Added</span>
                      <p className="mt-1.5 text-sm text-ink">
                        {formatAddedDate(editing.dateAdded) ?? editing.dateAdded}
                        <span className="ml-2 text-xs text-muted">
                          set automatically
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <span className={labelClass}>Image (optional)</span>

                    {editing.image && (
                      <div className="flex flex-wrap items-start gap-3">
                        <span className="relative h-24 w-32 shrink-0 overflow-hidden rounded-lg border border-line bg-surface">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={previewUrls[editing.image] ?? editing.image}
                            alt={editing.alt || "Image preview"}
                            className="h-full w-full object-cover"
                          />
                        </span>
                        <div className="min-w-0 flex-1 space-y-2">
                          <p className="break-all font-mono text-[0.7rem] text-muted">
                            {editing.image}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => setLibraryOpen((value) => !value)}
                              className={smallButtonClass}
                            >
                              {libraryOpen ? "Hide library" : "Change from library"}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setEditor({ ...editing, image: "", alt: "" })
                              }
                              className={cn(
                                smallButtonClass,
                                "text-muted hover:text-ink"
                              )}
                            >
                              Remove image
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => editorFileRef.current?.click()}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          editorFileRef.current?.click();
                        }
                      }}
                      onDrop={handleEditorDrop}
                      onDragOver={handleEditorDragOver}
                      onDragLeave={handleEditorDragLeave}
                      aria-label="Upload an image for this item"
                      className={cn(
                        "flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-5 text-center text-sm transition-colors",
                        editorDragging
                          ? "border-ink bg-ink/[0.04] text-ink"
                          : "border-muted/40 bg-surface text-muted hover:border-ink/40"
                      )}
                    >
                      <input
                        ref={editorFileRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        onChange={handleEditorPick}
                        onClick={(event) => event.stopPropagation()}
                        className="hidden"
                      />
                      <span>
                        {uploadingImage
                          ? "Uploading image..."
                          : editorDragging
                            ? "Drop the image to upload"
                            : editing.image
                              ? "Drag a replacement image here or click to upload"
                              : "Drag an image here or click to upload"}
                      </span>
                      <span className="mt-1 text-xs text-muted">
                        PNG, JPG, WebP, or GIF up to 4 MB
                      </span>
                    </div>

                    {libraryOpen && (
                      <div className="rounded-xl border border-line bg-surface p-3">
                        {library.length === 0 ? (
                          <p className="text-xs text-muted">
                            No uploaded images yet. Upload one above.
                          </p>
                        ) : (
                          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                            {library.map((image) => (
                              <li key={image.name}>
                                <button
                                  type="button"
                                  onClick={() => chooseLibraryImage(image)}
                                  title={image.name}
                                  className={cn(
                                    "block w-full overflow-hidden rounded-lg border transition-colors",
                                    editing.image === image.path
                                      ? "border-ink"
                                      : "border-line hover:border-ink/40"
                                  )}
                                >
                                  <span className="block aspect-[4/3] w-full bg-paper">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={image.url}
                                      alt={image.name}
                                      loading="lazy"
                                      className="h-full w-full object-cover"
                                    />
                                  </span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}

                    {editing.image && (
                      <div>
                        <label htmlFor="activity-alt" className={labelClass}>
                          Alt text (optional)
                        </label>
                        <input
                          id="activity-alt"
                          value={editing.alt}
                          onChange={(event) =>
                            setEditor({ ...editing, alt: event.target.value })
                          }
                          maxLength={300}
                          placeholder="Describe the image for screen readers"
                          className={inputClass}
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <span className={labelClass}>Documents (optional)</span>

                    {editing.files.length > 0 && (
                      <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
                        {editing.files.map((file) => (
                          <li
                            key={file.path}
                            className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                          >
                            <a
                              href={file.url ?? file.path}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-w-0 truncate font-mono text-xs text-ink underline decoration-line underline-offset-4 transition-colors hover:decoration-ink"
                            >
                              {file.name}
                            </a>
                            <button
                              type="button"
                              onClick={() => removeAttachedFile(file.path)}
                              className={cn(
                                smallButtonClass,
                                "text-muted hover:text-ink"
                              )}
                            >
                              Remove
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => documentInputRef.current?.click()}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          documentInputRef.current?.click();
                        }
                      }}
                      onDrop={handleDocumentDrop}
                      onDragOver={handleDocumentDragOver}
                      onDragLeave={handleDocumentDragLeave}
                      aria-label="Upload documents for this item"
                      className={cn(
                        "flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-5 text-center text-sm transition-colors",
                        docDragging
                          ? "border-ink bg-ink/[0.04] text-ink"
                          : "border-muted/40 bg-surface text-muted hover:border-ink/40"
                      )}
                    >
                      <input
                        ref={documentInputRef}
                        type="file"
                        accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.csv,.zip,.odt,.ods,.odp,.rtf"
                        multiple
                        onChange={handleDocumentPick}
                        onClick={(event) => event.stopPropagation()}
                        className="hidden"
                      />
                      <span>
                        {uploadingFile
                          ? "Uploading files..."
                          : docDragging
                            ? "Drop the files to upload"
                            : "Drag documents here or click to upload"}
                      </span>
                      <span className="mt-1 text-xs text-muted">
                        PDF, Word, PowerPoint, Excel, text, CSV, ZIP, or
                        OpenDocument up to 4 MB each
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setDocLibraryOpen((value) => !value)}
                        className={smallButtonClass}
                      >
                        {docLibraryOpen ? "Hide file library" : "Attach from library"}
                      </button>
                      <span className="text-xs text-muted">
                        Uploaded files commit to GitHub.
                      </span>
                    </div>

                    {docLibraryOpen && (
                      <div className="rounded-xl border border-line bg-surface p-3">
                        {docLibrary.length === 0 ? (
                          <p className="text-xs text-muted">
                            No uploaded documents yet. Upload one above.
                          </p>
                        ) : (
                          <ul className="divide-y divide-line">
                            {docLibrary.map((file) => (
                              <li key={file.name}>
                                <button
                                  type="button"
                                  onClick={() => attachLibraryFile(file)}
                                  className="flex w-full items-center justify-between gap-3 px-1 py-2 text-left font-mono text-xs text-ink transition-colors hover:text-muted"
                                >
                                  <span className="truncate">{file.name}</span>
                                  <span className="shrink-0 text-[0.65rem] uppercase tracking-[0.08em] text-muted">
                                    {editing.files.some((entry) => entry.path === file.path)
                                      ? "Attached"
                                      : "Attach"}
                                  </span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={saving || uploadingImage || uploadingFile}
                      className="inline-flex h-10 items-center justify-center rounded-full bg-ink px-5 text-sm font-medium text-paper transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {saving ? "Saving..." : "Save & Publish"}
                    </button>
                    <span className="text-xs text-muted">
                      Saves to GitHub. The live page refreshes on its own.
                    </span>
                  </div>
                </form>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
