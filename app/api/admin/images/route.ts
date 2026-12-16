import { NextResponse } from "next/server";
import {
  ACTIVITY_IMAGE_DIR,
  ACTIVITY_IMAGE_PUBLIC_PATH,
  activityFileKind,
  getRepoConfig,
  githubErrorMessage,
  githubFetch,
  isAuthorized,
  isSafeActivityFileName,
  missingConfigMessage,
  rawActivityFileUrl,
} from "@/lib/github";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type GitHubContentEntry = {
  name?: unknown;
  type?: unknown;
  sha?: unknown;
  size?: unknown;
};

export async function GET(request: Request) {
  const configError = missingConfigMessage();
  if (configError) {
    return NextResponse.json({ error: configError }, { status: 500 });
  }
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Incorrect admin password." }, { status: 401 });
  }

  const requestedKind = new URL(request.url).searchParams.get("kind");
  const kindFilter =
    requestedKind === "image" || requestedKind === "document" ? requestedKind : null;

  const { repo, branch, token } = getRepoConfig();
  const response = await githubFetch(
    token,
    `/repos/${repo}/contents/${ACTIVITY_IMAGE_DIR}?ref=${encodeURIComponent(branch)}`
  );
  if (!response.ok) {
    return NextResponse.json(
      { error: await githubErrorMessage(response, "Could not list files from GitHub.") },
      { status: 502 }
    );
  }

  const payload: unknown = await response.json();
  const entries: GitHubContentEntry[] = Array.isArray(payload) ? (payload as GitHubContentEntry[]) : [];

  const files = entries
    .filter(
      (entry) =>
        typeof entry === "object" &&
        entry !== null &&
        entry.type === "file" &&
        typeof entry.name === "string" &&
        isSafeActivityFileName(entry.name)
    )
    .map((entry) => {
      const name = entry.name as string;
      const sha = typeof entry.sha === "string" ? entry.sha : "";
      return {
        name,
        kind: activityFileKind(name),
        path: `${ACTIVITY_IMAGE_PUBLIC_PATH}/${name}`,
        url: rawActivityFileUrl(repo, branch, name, sha || undefined),
        sha,
        size: typeof entry.size === "number" ? entry.size : 0,
      };
    })
    .filter((file) => !kindFilter || file.kind === kindFilter);

  return NextResponse.json({ files });
}

export async function DELETE(request: Request) {
  const configError = missingConfigMessage();
  if (configError) {
    return NextResponse.json({ error: configError }, { status: 500 });
  }
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Incorrect admin password." }, { status: 401 });
  }

  const name = new URL(request.url).searchParams.get("name") ?? "";
  if (!isSafeActivityFileName(name)) {
    return NextResponse.json({ error: "Invalid file name." }, { status: 400 });
  }

  const { repo, branch, token } = getRepoConfig();
  const contentsUrl = `/repos/${repo}/contents/${ACTIVITY_IMAGE_DIR}/${name}`;

  const existing = await githubFetch(
    token,
    `${contentsUrl}?ref=${encodeURIComponent(branch)}`
  );
  if (existing.status === 404) {
    return NextResponse.json(
      { error: "That file no longer exists in the repository." },
      { status: 404 }
    );
  }
  if (!existing.ok) {
    return NextResponse.json(
      { error: await githubErrorMessage(existing, "Could not find the file on GitHub.") },
      { status: 502 }
    );
  }

  const existingData: unknown = await existing.json();
  if (
    typeof existingData !== "object" ||
    existingData === null ||
    typeof (existingData as { sha?: unknown }).sha !== "string"
  ) {
    return NextResponse.json({ error: "Unexpected response from GitHub." }, { status: 502 });
  }

  const deleted = await githubFetch(token, contentsUrl, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: `Delete activity file: ${name}`,
      sha: (existingData as { sha: string }).sha,
      branch,
    }),
  });
  if (!deleted.ok) {
    return NextResponse.json(
      { error: await githubErrorMessage(deleted, "GitHub could not delete the file.") },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true, name });
}
