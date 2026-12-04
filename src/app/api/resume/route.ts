import { getAsset, publicPortfolio } from "@/lib/portfolio-store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const { resume } = await publicPortfolio();
  if (resume) {
    try {
      const stream = await getAsset(resume);
      if (stream) {
        return new Response(stream, { headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": 'attachment; filename="Yutthapichai_Chaiwong_CV.pdf"',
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
