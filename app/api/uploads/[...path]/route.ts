import fs from "node:fs/promises";
import path from "node:path";
import { DEMO_UPLOAD_DIR } from "@/lib/upload";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const CONTENT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

function safeSegment(segment: string) {
  return /^[A-Za-z0-9._-]+$/.test(segment) && !segment.startsWith(".");
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path: segments = [] } = await params;

  if (
    segments.length === 0 ||
    segments.length > 3 ||
    !segments.every(safeSegment)
  ) {
    return new Response("Not found", { status: 404 });
  }

  const extension = segments[segments.length - 1].split(".").pop()?.toLowerCase();
  const contentType = extension ? CONTENT_TYPES[extension] : undefined;
  if (!contentType) return new Response("Not found", { status: 404 });

  const filePath = path.join(DEMO_UPLOAD_DIR, ...segments);
  const root = path.resolve(DEMO_UPLOAD_DIR) + path.sep;
  if (!path.resolve(filePath).startsWith(root)) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const file = await fs.readFile(filePath);
    return new Response(new Uint8Array(file), {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
