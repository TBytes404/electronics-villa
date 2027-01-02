import { buildCatalogueExportCsv } from "@/lib/commerce/catalogue-import";
import { guardAdminApi } from "@/lib/commerce/http";

export async function GET(): Promise<Response> {
  const guard = await guardAdminApi();
  if (!guard.ok) return guard.response;
  return new Response(buildCatalogueExportCsv(), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition":
        'attachment; filename="electronics-villa-catalogue-export.csv"',
      "Cache-Control": "no-store",
    },
  });
}
