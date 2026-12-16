import { NextResponse } from "next/server";
import { todayIsoDate } from "@/lib/date";
import {
  getRepoConfig,
  githubErrorMessage,
  githubFetch,
  isAuthorized,
  isSafeDocumentName,
  isSafeImageName,
  missingConfigMessage,
} from "@/lib/github";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ACTIVITIES_PATH = "content/activities.json";
const TERM_KEYS = ["prelim", "midterm", "finals"] as const;
const CATEGORY_KEYS = ["labs", "assignments", "projects"] as const;
const MAX_ITEMS_PER_CATEGORY = 200;
const MAX_TOTAL_ITEMS = 500;
const MAX_FILES_PER_ITEM = 20;
const IMAGE_PATH_PATTERN = /^\/uploads\/activities\/([^/]+)$/;

type TermKey = (typeof TERM_KEYS)[number];
type CategoryKey = (typeof CATEGORY_KEYS)[number];

type SanitizedFile = {
  name: string;
  path: string;
  url?: string;
};

type SanitizedActivity = {
  id: string;
  title: string;
  dateAdded: string;
  image?: string;
  alt?: string;
  files?: SanitizedFile[];
};

type SanitizedActivities = Record<TermKey, Record<CategoryKey, SanitizedActivity[]>>;

const EMPTY_ACTIVITIES: SanitizedActivities = {
  prelim: { labs: [], assignments: [], projects: [] },
  midterm: { labs: [], assignments: [], projects: [] },
  finals: { labs: [], assignments: [], projects: [] },
};

function trimmedString(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

function normalizeActivities(
  input: unknown
): { data: SanitizedActivities } | { error: string } {
  if (typeof input !== "object" || input === null) {
    return { error: "Invalid activities data." };
  }
  const source = input as Record<string, unknown>;
  const result = {} as SanitizedActivities;
  let totalItems = 0;

  for (const term of TERM_KEYS) {
    const termSource = source[term];
    if (typeof termSource !== "object" || termSource === null) {
      return { error: `Missing or invalid "${term}" activities.` };
    }
    const termRecord = termSource as Record<string, unknown>;
    const termResult = {} as Record<CategoryKey, SanitizedActivity[]>;

    for (const category of CATEGORY_KEYS) {
      const list = termRecord[category];
      if (!Array.isArray(list)) {
        return { error: `"${term}.${category}" must be a list of items.` };
      }
      if (list.length > MAX_ITEMS_PER_CATEGORY) {
        return { error: `Too many items in "${term}.${category}".` };
      }

      const items: SanitizedActivity[] = [];
      for (const raw of list) {
        if (typeof raw !== "object" || raw === null) {
          return { error: "Each item must be an object." };
        }
        const record = raw as Record<string, unknown>;
        const title = trimmedString(record.title, 200);
        if (!title) {
          return { error: "Every activity needs a title." };
        }

        const image = trimmedString(record.image, 300);
        if (image) {
          const match = IMAGE_PATH_PATTERN.exec(image);
          if (!match || !isSafeImageName(match[1])) {
            return {
              error:
                "Image paths must point to an uploaded image in /uploads/activities/.",
            };
          }
        }

        const rawFiles = record.files;
        const files: SanitizedFile[] = [];
        if (rawFiles !== undefined) {
          if (!Array.isArray(rawFiles)) {
            return { error: "Attached files must be a list of documents." };
          }
          if (rawFiles.length > MAX_FILES_PER_ITEM) {
            return { error: "Too many files attached to one item." };
          }
          for (const rawFile of rawFiles) {
            if (typeof rawFile !== "object" || rawFile === null) {
              return { error: "Each attached file must be an object." };
            }
            const fileRecord = rawFile as Record<string, unknown>;
            const filePath = trimmedString(fileRecord.path, 300);
            const match = IMAGE_PATH_PATTERN.exec(filePath);
            if (!match || !isSafeDocumentName(match[1])) {
              return {
                error:
                  "Attached files must point to uploaded documents in /uploads/activities/.",
              };
            }
            const file: SanitizedFile = {
              name: match[1],
              path: `/uploads/activities/${match[1]}`,
            };
            const fileUrl = trimmedString(fileRecord.url, 500);
            if (
              fileUrl &&
              fileUrl.startsWith("https://raw.githubusercontent.com/")
            ) {
              file.url = fileUrl;
            }
            files.push(file);
          }
        }

        const rawDateAdded = trimmedString(record.dateAdded, 20);
        const dateAdded = /^\d{4}-\d{2}-\d{2}$/.test(rawDateAdded)
          ? rawDateAdded
          : todayIsoDate();
        const item: SanitizedActivity = {
          id:
            trimmedString(record.id, 80) ||
            `${term}-${category}-${Date.now()}-${items.length}`,
          title,
          dateAdded,
        };
        const alt = trimmedString(record.alt, 300);
        if (image) item.image = image;
        if (alt) item.alt = alt;
        if (files.length > 0) item.files = files;
        items.push(item);
        totalItems++;
        if (totalItems > MAX_TOTAL_ITEMS) {
          return { error: "Too many activities in total." };
        }
      }

      termResult[category] = items;
    }

    result[term] = termResult;
  }

  return { data: result };
}

function guard(request: Request): NextResponse | null {
  const configError = missingConfigMessage();
  if (configError) {
    return NextResponse.json({ error: configError }, { status: 500 });
  }
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Incorrect admin password." }, { status: 401 });
  }
  return null;
}

export async function GET(request: Request) {
  const blocked = guard(request);
  if (blocked) return blocked;

  const { repo, branch, token } = getRepoConfig();
  const response = await githubFetch(
    token,
    `/repos/${repo}/contents/${ACTIVITIES_PATH}?ref=${encodeURIComponent(branch)}`
  );

  if (response.status === 404) {
    return NextResponse.json({ data: EMPTY_ACTIVITIES });
  }
  if (!response.ok) {
    return NextResponse.json(
      { error: await githubErrorMessage(response, "Could not load activities from GitHub.") },
      { status: 502 }
    );
  }

  const payload: unknown = await response.json();
  if (
    typeof payload !== "object" ||
    payload === null ||
    typeof (payload as { content?: unknown }).content !== "string"
  ) {
    return NextResponse.json(
      { error: "Unexpected response from GitHub. The activities file may be too large." },
      { status: 502 }
    );
  }
  const encoding =
    typeof (payload as { encoding?: unknown }).encoding === "string"
      ? (payload as { encoding: string }).encoding
      : "base64";

  try {
    const text = Buffer.from(
      (payload as { content: string }).content,
      encoding === "base64" ? "base64" : "utf8"
    )
      .toString("utf8")
      .replace(/^\uFEFF/, "");
    const normalized = normalizeActivities(JSON.parse(text));
    if ("error" in normalized) {
      return NextResponse.json(
        { error: `The activities file on GitHub is invalid: ${normalized.error}` },
        { status: 502 }
      );
    }
    return NextResponse.json({ data: normalized.data });
  } catch {
    return NextResponse.json(
      { error: "The activities file on GitHub is not valid JSON." },
      { status: 502 }
    );
  }
}

export async function PUT(request: Request) {
  const blocked = guard(request);
  if (blocked) return blocked;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const rawData =
    typeof body === "object" && body !== null && "data" in body
      ? (body as { data?: unknown }).data
      : body;
  const normalized = normalizeActivities(rawData);
  if ("error" in normalized) {
    return NextResponse.json({ error: normalized.error }, { status: 400 });
  }

  const { repo, branch, token } = getRepoConfig();
  const contentsUrl = `/repos/${repo}/contents/${ACTIVITIES_PATH}`;
  const existing = await githubFetch(
    token,
    `${contentsUrl}?ref=${encodeURIComponent(branch)}`
  );

  let sha: string | undefined;
  if (existing.ok) {
    const existingData: unknown = await existing.json();
    if (
      typeof existingData === "object" &&
      existingData !== null &&
      typeof (existingData as { sha?: unknown }).sha === "string"
    ) {
      sha = (existingData as { sha: string }).sha;
    }
  } else if (existing.status !== 404) {
    return NextResponse.json(
      { error: await githubErrorMessage(existing, "Could not read the current activities file.") },
      { status: 502 }
    );
  }

  const serialized = `${JSON.stringify(normalized.data, null, 2)}\n`;
  const saved = await githubFetch(token, contentsUrl, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: sha ? "Update activities content" : "Add activities content",
      content: Buffer.from(serialized, "utf8").toString("base64"),
      branch,
      ...(sha ? { sha } : {}),
    }),
  });

  if (!saved.ok) {
    return NextResponse.json(
      { error: await githubErrorMessage(saved, "GitHub could not save the activities.") },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true, data: normalized.data });
}
