import { NextResponse } from "next/server";
import {
  ACTIVITY_IMAGE_DIR,
  ACTIVITY_IMAGE_PUBLIC_PATH,
  getRepoConfig,
  githubErrorMessage,
  githubFetch,
  isAuthorized,
  isSafeImageName,
  missingConfigMessage,
  rawImageUrl,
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

  const { repo, branch, token } = getRepoConfig();
  const response = await githubFetch(
    token,
    `/repos/${repo}/contents/${ACTIVITY_IMAGE_DIR}?ref=${encodeURIComponent(branch)}`
  );
  if (!response.ok) {
    return NextResponse.json(
      { error: await githubErrorMessage(response, "Could not list images from GitHub.") },
      { status: 502 }
    );
  }

  const payload: unknown = await response.json();
  const entries: GitHubContentEntry[] = Array.isArray(payload) ? (payload as GitHubContentEntry[]) : [];

  const images = entries
    .filter(
      (entry) =>
        typeof entry === "object" &&
        entry !== null &&
        entry.type === "file" &&
        typeof entry.name === "string" &&
        isSafeImageName(entry.name)
    )
    .map((entry) => {
      const name = entry.name as string;
      const sha = typeof entry.sha === "string" ? entry.sha : "";
      return {
        name,
        path: `${ACTIVITY_IMAGE_PUBLIC_PATH}/${name}`,
        url: rawImageUrl(repo, branch, name, sha || undefined),
        sha,
        size: typeof entry.size === "number" ? entry.size : 0,
      };
    });

  return NextResponse.json({ images });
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
  if (!isSafeImageName(name)) {
    return NextResponse.json({ error: "Invalid image name." }, { status: 400 });
  }

  const { repo, branch, token } = getRepoConfig();
  const contentsUrl = `/repos/${repo}/contents/${ACTIVITY_IMAGE_DIR}/${name}`;

  const existing = await githubFetch(
    token,
    `${contentsUrl}?ref=${encodeURIComponent(branch)}`
  );
  if (existing.status === 404) {
    return NextResponse.json(
      { error: "That image no longer exists in the repository." },
      { status: 404 }
    );
  }
  if (!existing.ok) {
    return NextResponse.json(
      { error: await githubErrorMessage(existing, "Could not find the image on GitHub.") },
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
      message: `Delete activity image: ${name}`,
      sha: (existingData as { sha: string }).sha,
      branch,
    }),
  });
  if (!deleted.ok) {
    return NextResponse.json(
      { error: await githubErrorMessage(deleted, "GitHub could not delete the image.") },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true, name });
}
