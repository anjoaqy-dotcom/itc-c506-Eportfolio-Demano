import { NextResponse } from "next/server";
import {
  ACTIVITY_IMAGE_DIR,
  ACTIVITY_IMAGE_PUBLIC_PATH,
  MAX_IMAGE_BYTES,
  detectImageType,
  getRepoConfig,
  githubErrorMessage,
  githubFetch,
  isAuthorized,
  missingConfigMessage,
  rawImageUrl,
  sanitizeImageName,
} from "@/lib/github";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const configError = missingConfigMessage();
  if (configError) {
    return NextResponse.json({ error: configError }, { status: 500 });
  }
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Incorrect admin password." }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload request." }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No image file was included." }, { status: 400 });
  }
  if (file.size === 0) {
    return NextResponse.json({ error: "The file is empty." }, { status: 400 });
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { error: "Image is too large. The maximum size is 4 MB." },
      { status: 413 }
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const detectedType = detectImageType(bytes);
  if (!detectedType) {
    return NextResponse.json(
      { error: "Unsupported file type. Use a PNG, JPG, WebP, or GIF image." },
      { status: 415 }
    );
  }

  const { repo, branch, token } = getRepoConfig();
  const name = sanitizeImageName(file.name || "image", detectedType);
  const repoPath = `${ACTIVITY_IMAGE_DIR}/${name}`;
  const contentsUrl = `/repos/${repo}/contents/${repoPath}`;

  const existing = await githubFetch(
    token,
    `${contentsUrl}?ref=${encodeURIComponent(branch)}`
  );
  let existingSha: string | undefined;
  if (existing.ok) {
    const data: unknown = await existing.json();
    if (
      typeof data === "object" &&
      data !== null &&
      "sha" in data &&
      typeof (data as { sha?: unknown }).sha === "string"
    ) {
      existingSha = (data as { sha: string }).sha;
    }
  } else if (existing.status !== 404) {
    return NextResponse.json(
      { error: await githubErrorMessage(existing, "Could not check the existing file on GitHub.") },
      { status: 502 }
    );
  }

  const saved = await githubFetch(token, contentsUrl, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: `${existingSha ? "Update" : "Add"} activity image: ${name}`,
      content: Buffer.from(bytes).toString("base64"),
      branch,
      ...(existingSha ? { sha: existingSha } : {}),
    }),
  });

  if (!saved.ok) {
    return NextResponse.json(
      { error: await githubErrorMessage(saved, "GitHub could not save the image.") },
      { status: 502 }
    );
  }

  const result: unknown = await saved.json().catch(() => null);
  let newSha = "";
  if (
    typeof result === "object" &&
    result !== null &&
    "content" in result &&
    typeof result.content === "object" &&
    result.content !== null &&
    "sha" in result.content &&
    typeof (result.content as { sha?: unknown }).sha === "string"
  ) {
    newSha = (result.content as { sha: string }).sha;
  }

  return NextResponse.json(
    {
      name,
      path: `${ACTIVITY_IMAGE_PUBLIC_PATH}/${name}`,
      url: rawImageUrl(repo, branch, name, newSha || undefined),
      replaced: Boolean(existingSha),
    },
    { status: 201 }
  );
}
