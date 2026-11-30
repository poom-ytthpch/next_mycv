import { get } from "@vercel/blob";
import { assetPath, storageReady } from "@/lib/portfolio-store";
import { imageNamePattern } from "@/lib/portfolio-validation";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ name: string }> }) {
  const { name } = await context.params;
  if (!storageReady() || !imageNamePattern.test(name)) return new Response(null, { status: 404 });
  try {
    const result = await get(assetPath(name), { access: "private" });
    if (result?.statusCode !== 200) return new Response(null, { status: 404 });
    const type = name.endsWith(".png") ? "image/png" : name.endsWith(".jpg") ? "image/jpeg" : "image/webp";
    return new Response(result.stream, { headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    } });
  } catch { return new Response(null, { status: 502 }); }
}
