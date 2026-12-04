import { get } from "@vercel/blob";
import { assetPath, publicPortfolio } from "@/lib/portfolio-store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const { resume } = await publicPortfolio();
  if (resume) {
    try {
      const result = await get(assetPath(resume), { access: "private" });
      if (result?.statusCode === 200) {
        return new Response(result.stream, { headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": 'attachment; filename="Yutthapichai-Chaiwong_Resume.pdf"',
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        } });
      }
    } catch { console.error("Resume download unavailable; using bundled PDF."); }
  }
  return new Response(null, { status: 307, headers: {
    Location: "/Yutthapichai_Chaiwong_CV.pdf",
    "Cache-Control": "no-store",
  } });
}
