import { NextResponse } from "next/server";
import fallbackActivities from "@/content/activities.json";
import { getRepoConfig, githubFetch } from "@/lib/github";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ACTIVITIES_PATH = "content/activities.json";
const NO_STORE = { "Cache-Control": "no-store" };

export async function GET() {
  const { repo, branch, token } = getRepoConfig();

  if (token) {
    try {
      const response = await githubFetch(
        token,
        `/repos/${repo}/contents/${ACTIVITIES_PATH}?ref=${encodeURIComponent(branch)}`
      );
      if (response.ok) {
        const payload: unknown = await response.json();
        const record =
          typeof payload === "object" && payload !== null
            ? (payload as { content?: unknown; encoding?: unknown })
            : null;
        if (record && typeof record.content === "string") {
          const encoding = typeof record.encoding === "string" ? record.encoding : "base64";
          const text = Buffer.from(record.content, encoding === "base64" ? "base64" : "utf8")
            .toString("utf8")
            .replace(/^\uFEFF/, "");
          const parsed: unknown = JSON.parse(text);
          return NextResponse.json(parsed, { headers: NO_STORE });
        }
      }
    } catch {
      // Fall back to the bundled copy if GitHub is unreachable.
    }
  }

  return NextResponse.json(fallbackActivities, { headers: NO_STORE });
}
