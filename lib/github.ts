import { createHash, timingSafeEqual } from "node:crypto";

export const ACTIVITY_IMAGE_DIR = "public/uploads/activities";
export const ACTIVITY_IMAGE_PUBLIC_PATH = "/uploads/activities";
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
export const DEFAULT_GITHUB_REPO = "anjoaqy-dotcom/itc-c506-Eportfolio-Demano";
export const DEFAULT_GITHUB_BRANCH = "main";

const IMAGE_TYPE_EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/webp": "webp",
};

export function getRepoConfig() {
  return {
    repo: process.env.GITHUB_REPO?.trim() || DEFAULT_GITHUB_REPO,
    branch: process.env.GITHUB_BRANCH?.trim() || DEFAULT_GITHUB_BRANCH,
    token: process.env.GITHUB_TOKEN?.trim() || "",
  };
}

export function missingConfigMessage(): string | null {
  const missing: string[] = [];
  if (!process.env.ADMIN_PASSWORD?.trim()) missing.push("ADMIN_PASSWORD");
  if (!process.env.GITHUB_TOKEN?.trim()) missing.push("GITHUB_TOKEN");
  if (missing.length === 0) return null;
  return `Admin upload is not configured yet. Add ${missing.join(" and ")} to the environment variables.`;
}

export function isAuthorized(request: Request): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const provided = request.headers.get("x-admin-password");
  if (!provided) return false;
  const providedDigest = createHash("sha256").update(provided).digest();
  const expectedDigest = createHash("sha256").update(expected).digest();
  return timingSafeEqual(providedDigest, expectedDigest);
}

export function detectImageType(bytes: Uint8Array): string | null {
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "image/png";
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 6 &&
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38
  ) {
    return "image/gif";
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

export function sanitizeImageName(originalName: string, detectedType: string): string {
  const extension = IMAGE_TYPE_EXTENSIONS[detectedType] ?? "png";
  const base = originalName
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "image"}.${extension}`;
}

export function isSafeImageName(name: string): boolean {
  return /^[a-z0-9][a-z0-9._-]{0,80}\.(?:png|jpe?g|webp|gif)$/i.test(name) && !name.includes("..");
}

export function rawImageUrl(repo: string, branch: string, name: string, sha?: string): string {
  const base = `https://raw.githubusercontent.com/${repo}/${encodeURIComponent(branch)}/${ACTIVITY_IMAGE_DIR}/${encodeURIComponent(name)}`;
  return sha ? `${base}?v=${sha.slice(0, 7)}` : base;
}

export async function githubFetch(
  token: string,
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  return fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "itc-c506-portfolio-admin",
      ...(init.headers as Record<string, string> | undefined),
    },
    cache: "no-store",
  });
}

export async function githubErrorMessage(response: Response, fallback: string): Promise<string> {
  let detail = "";
  try {
    const data: unknown = await response.json();
    if (
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof (data as { message?: unknown }).message === "string"
    ) {
      detail = (data as { message: string }).message;
    }
  } catch {
    detail = "";
  }
  if (response.status === 401) {
    return "GitHub token is invalid or expired. Update GITHUB_TOKEN in the environment variables.";
  }
  if (response.status === 403) {
    return `GitHub denied access${detail ? ` (${detail})` : ""}. Make sure GITHUB_TOKEN can read and write repository contents.`;
  }
  if (response.status === 404) {
    return `Repository path or branch not found${detail ? ` (${detail})` : ""}. Check GITHUB_REPO and GITHUB_BRANCH.`;
  }
  return detail ? `${fallback} (${detail})` : fallback;
}
