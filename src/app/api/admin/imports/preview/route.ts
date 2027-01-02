import {
  previewCatalogueCsv,
  validateImportFileMeta,
} from "@/lib/commerce/catalogue-import";
import { guardAdminApi, jsonNoStore } from "@/lib/commerce/http";
import { writeAudit } from "@/lib/commerce/repositories/audit";

export async function POST(request: Request): Promise<Response> {
  const guard = await guardAdminApi();
  if (!guard.ok) return guard.response;

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return jsonNoStore({ error: "Upload a CSV file as multipart form data." }, 400);
  }
  const entry = form.get("file");
  if (!(entry instanceof File)) {
    return jsonNoStore({ error: "Choose a CSV file to upload." }, 400);
  }

  const filename = entry.name || "catalogue.csv";
  const meta = validateImportFileMeta({
    filename,
    mime: entry.type,
    size: entry.size,
  });
  if (!meta.ok) {
    return jsonNoStore({ error: meta.error }, meta.status);
  }

  const text = await entry.text();
  const result = previewCatalogueCsv({ filename, text });
  if (!result.ok) {
    writeAudit({
      actor: "admin",
      action: "import.preview",
      entityType: "import",
      entityRef: String(result.jobId),
      outcome: "failure",
      metadata: {
        filename,
        errorCount: result.errors.length,
      },
    });
    return jsonNoStore(
      {
        error: result.error,
        errors: result.errors,
        jobId: result.jobId,
      },
      422,
    );
  }

  writeAudit({
    actor: "admin",
    action: "import.preview",
    entityType: "import",
    entityRef: String(result.jobId),
    outcome: "success",
    metadata: {
      filename,
      rowCount: result.preview.rowCount,
      creates: result.preview.summary.creates,
      updates: result.preview.summary.updates,
      unchanged: result.preview.summary.unchanged,
    },
  });
  return jsonNoStore({ preview: result.preview, jobId: result.jobId });
}
