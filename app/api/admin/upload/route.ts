import { NextResponse } from "next/server";
import {
  ACTIVITY_IMAGE_DIR,
  ACTIVITY_IMAGE_PUBLIC_PATH,
  MAX_ACTIVITY_FILE_BYTES,
  detectDocumentType,
  detectImageType,
  getRepoConfig,
  githubErrorMessage,
  githubFetch,
  isAuthorized,
  missingConfigMessage,
  rawActivityFileUrl,
  sanitizeActivityFileName,
  sanitizeImageName,
} from "@/lib/github";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DOCUMENT_MIME: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  txt: "text/plain",
  csv: "text/csv",
  zip: "application/zip",
  odt: "application/vnd.oasis.opendocument.text",
  ods: "application/vnd.oasis.opendocument.spreadsheet",
  odp: "application/vnd.oasis.opendocument.presentation",
  rtf: "application/rtf",
};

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
    return NextResponse.json({ error: "No file was included." }, { status: 400 });
  }
  if (file.size === 0) {
    return NextResponse.json({ error: "The file is empty." }, { status: 400 });
  }
  if (file.size > MAX_ACTIVITY_FILE_BYTES) {
    return NextResponse.json(
      { error: "File is too large. The maximum size is 4 MB." },
      { status: 413 }
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const detectedImage = detectImageType(bytes);
  const detectedDocument = detectedImage
    ? null
    : detectDocumentType(bytes, file.name || "");
  if (!detectedImage && !detectedDocument) {
    return NextResponse.json(
      {
        error:
          "Unsupported file type. Upload an image (PNG, JPG, WebP, GIF) or a document (PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, TXT, CSV, ZIP, ODT, ODS, ODP, RTF).",
      },
      { status: 415 }
    );
  }

  const kind = detectedImage ? "image" : "document";
  const name = detectedImage
    ? sanitizeImageName(file.name || "image", detectedImage)
    : sanitizeActivityFileName(file.name || "file", detectedDocument as string);
  const mime = detectedImage ?? DOCUMENT_MIME[detectedDocument as string] ?? "application/octet-stream";

  const { repo, branch, token } = getRepoConfig();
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
      message: `${existingSha ? "Update" : "Add"} activity file: ${name}`,
      content: Buffer.from(bytes).toString("base64"),
      branch,
      ...(existingSha ? { sha: existingSha } : {}),
    }),
  });

  if (!saved.ok) {
    return NextResponse.json(
      { error: await githubErrorMessage(saved, "GitHub could not save the file.") },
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
      kind,
      mime,
      size: bytes.length,
      path: `${ACTIVITY_IMAGE_PUBLIC_PATH}/${name}`,
      url: rawActivityFileUrl(repo, branch, name, newSha || undefined),
      replaced: Boolean(existingSha),
    },
    { status: 201 }
  );
}
