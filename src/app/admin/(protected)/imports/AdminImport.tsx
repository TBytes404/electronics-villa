"use client";

import { useRef, useState } from "react";

import type {
  ImportPreviewResponse,
  ImportRowError,
} from "@/lib/commerce/catalogue-import";
import type { ImportJobRecord } from "@/lib/commerce/repositories/imports";

const actionLabels: Record<string, string> = {
  create: "Create",
  update: "Update",
  no_change: "No change",
};

const jobStatusLabels: Record<ImportJobRecord["status"], string> = {
  previewed: "Previewed",
  applied: "Applied",
  rejected: "Rejected",
};

function summaryNumber(
  job: ImportJobRecord,
  key: "creates" | "updates" | "unchanged" | "errorCount",
): number | null {
  const value = job.summary?.[key];
  return typeof value === "number" ? value : null;
}

export function AdminImport({
  initialJobs,
}: {
  initialJobs: ImportJobRecord[];
}) {
  const [jobs, setJobs] = useState<ImportJobRecord[]>(initialJobs);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ImportPreviewResponse | null>(null);
  const [errors, setErrors] = useState<ImportRowError[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function refreshHistory() {
    try {
      const response = await fetch("/api/admin/imports", { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as { jobs?: ImportJobRecord[] };
      if (data.jobs) setJobs(data.jobs);
    } catch {
      // History refresh is non-critical; keep the current table visible.
    }
  }

  async function handleUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setMessage(null);
    setErrors([]);
    setPreview(null);
    if (!file) {
      setFormError("Choose a CSV file to upload.");
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/admin/imports/preview", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json()) as {
        error?: string;
        errors?: ImportRowError[];
        preview?: ImportPreviewResponse;
      };
      if (!response.ok || !data.preview) {
        setFormError(data.error ?? "Could not validate the CSV file.");
        setErrors(data.errors ?? []);
        await refreshHistory();
        return;
      }
      setPreview(data.preview);
      await refreshHistory();
    } catch {
      setFormError("Could not reach the server. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleConfirm() {
    if (!preview) return;
    setFormError(null);
    setMessage(null);
    setConfirming(true);
    try {
      const response = await fetch("/api/admin/imports/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: preview.token }),
      });
      const data = (await response.json()) as {
        error?: string;
        creates?: number;
        updates?: number;
        unchanged?: number;
      };
      if (!response.ok) {
        setFormError(data.error ?? "Could not apply the import.");
        await refreshHistory();
        return;
      }
      setMessage(
        `Import applied: ${data.creates ?? 0} created, ${data.updates ?? 0} updated, ${data.unchanged ?? 0} unchanged.`,
      );
      setPreview(null);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      await refreshHistory();
    } catch {
      setFormError("Could not reach the server. Please try again.");
    } finally {
      setConfirming(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Catalogue import</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">
          CSV catalogue import
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-muted">
          Download the template or export the current catalogue, edit it in a
          spreadsheet and save as UTF-8 CSV, then upload it here. Nothing is
          saved until you review the preview and confirm.
        </p>
      </div>

      {message ? (
        <p role="status" className="border border-emerald-400/40 bg-emerald-950/20 p-3 text-sm text-emerald-100">
          {message}
        </p>
      ) : null}

      <div className="grid gap-4 border border-line/70 bg-surface/50 p-5 sm:p-6 lg:grid-cols-2">
        <div className="space-y-3">
          <h2 className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.2em] text-accent-text">
            1. Download
          </h2>
          <p className="text-sm text-muted">
            The CSV uses the columns:{" "}
            <code className="text-xs text-foreground">
              sku, product_slug, product_name, category, variant_name, colour,
              capacity, model_number, mrp, selling_price, stock_status,
              stock_quantity, image_reference, status
            </code>
            . Prices are entered in rupees; leave selling price blank for
            &ldquo;Price on request&rdquo;.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="/api/admin/imports/template"
              download="electronics-villa-catalogue-template.csv"
              className="btn btn-outline min-h-9 px-4 py-0 text-xs"
            >
              Download template CSV
            </a>
            <a
              href="/api/admin/imports/export"
              download="electronics-villa-catalogue-export.csv"
              className="btn btn-outline min-h-9 px-4 py-0 text-xs"
            >
              Export current catalogue
            </a>
          </div>
        </div>

        <form onSubmit={handleUpload} className="space-y-3">
          <h2 className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.2em] text-accent-text">
            2. Upload CSV
          </h2>
          <div>
            <label
              htmlFor="import-file"
              className="mb-1 block font-mono text-[0.66rem] uppercase tracking-[0.16em] text-muted"
            >
              CSV file (max 1 MB, 5000 rows)
            </label>
            <input
              ref={fileInputRef}
              id="import-file"
              type="file"
              accept=".csv,text/csv"
              onChange={(event) => {
                setFile(event.target.files?.[0] ?? null);
                setFormError(null);
                setErrors([]);
                setPreview(null);
              }}
              className="block w-full border border-line bg-background/70 px-3 py-2 text-sm text-foreground file:mr-3 file:border-0 file:bg-transparent file:font-mono file:text-[0.68rem] file:uppercase file:tracking-[0.14em] file:text-accent-text"
            />
          </div>
          <button
            type="submit"
            disabled={uploading || !file}
            className="btn btn-solid min-h-9 px-4 py-0 text-xs disabled:opacity-60"
          >
            {uploading ? "Validating…" : "Validate & preview"}
          </button>
        </form>

        {formError ? (
          <p role="alert" className="text-sm text-rose-200 lg:col-span-2">
            {formError}
          </p>
        ) : null}
      </div>

      {errors.length > 0 ? (
        <section className="space-y-3 border border-rose-400/40 bg-rose-950/10 p-5">
          <h2 className="text-sm font-medium text-rose-100">
            Fix these CSV errors before importing ({errors.length})
          </h2>
          <div className="max-h-80 overflow-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead className="font-mono text-[0.64rem] uppercase tracking-[0.14em] text-muted">
                <tr>
                  <th className="py-2 pr-4 font-medium">Row</th>
                  <th className="py-2 pr-4 font-medium">SKU</th>
                  <th className="py-2 pr-4 font-medium">Column</th>
                  <th className="py-2 font-medium">Message</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {errors.slice(0, 200).map((error, index) => (
                  <tr key={`${error.row}-${error.field}-${index}`}>
                    <td className="py-2 pr-4 font-mono text-muted">{error.row}</td>
                    <td className="py-2 pr-4 font-mono text-muted">{error.sku ?? "—"}</td>
                    <td className="py-2 pr-4 font-mono text-muted">{error.field}</td>
                    <td className="py-2 text-rose-100">{error.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {errors.length > 200 ? (
            <p className="text-xs text-muted">
              Showing the first 200 of {errors.length} errors.
            </p>
          ) : null}
        </section>
      ) : null}

      {preview ? (
        <section className="space-y-4 border border-line/70 bg-surface/50 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">3. Review preview</h2>
              <p className="mt-1 text-sm text-muted">
                {preview.filename} · {preview.summary.total} rows:{" "}
                {preview.summary.creates} create, {preview.summary.updates} update,{" "}
                {preview.summary.unchanged} unchanged. Preview expires{" "}
                {new Date(preview.expiresAt).toLocaleString()}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleConfirm()}
              disabled={confirming}
              className="btn btn-solid min-h-9 px-4 py-0 text-xs disabled:opacity-60"
            >
              {confirming ? "Applying…" : "Confirm & apply import"}
            </button>
          </div>

          <div className="max-h-[28rem] overflow-auto border border-line/70">
            <table className="w-full min-w-[900px] border-collapse text-left text-sm">
              <thead className="sticky top-0 bg-surface font-mono text-[0.66rem] uppercase tracking-[0.16em] text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Row</th>
                  <th className="px-4 py-3 font-medium">SKU</th>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Variant</th>
                  <th className="px-4 py-3 font-medium">Action</th>
                  <th className="px-4 py-3 font-medium">Changes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {preview.rows.map((row) => (
                  <tr key={`${row.rowNumber}-${row.sku}`}>
                    <td className="px-4 py-3 font-mono text-xs text-muted">{row.rowNumber}</td>
                    <td className="px-4 py-3 font-mono text-xs text-foreground">{row.sku}</td>
                    <td className="px-4 py-3">
                      <p className="text-foreground">{row.productName}</p>
                      <p className="font-mono text-[0.66rem] text-muted">{row.productSlug}</p>
                    </td>
                    <td className="px-4 py-3 text-muted">{row.variantName}</td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          row.action === "create"
                            ? "border border-emerald-400/40 px-2 py-0.5 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-emerald-200"
                            : row.action === "update"
                              ? "border border-amber-400/40 px-2 py-0.5 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-amber-200"
                              : "border border-line px-2 py-0.5 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-muted"
                        }
                      >
                        {actionLabels[row.action]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">
                      {row.changes.length === 0 ? (
                        "—"
                      ) : (
                        <ul className="space-y-1">
                          {row.changes.map((change) => (
                            <li key={change.field}>
                              <span className="text-foreground">{change.label}:</span>{" "}
                              {change.from ?? "—"} → {change.to ?? "—"}
                            </li>
                          ))}
                        </ul>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-foreground">Import history</h2>
        <div className="overflow-x-auto border border-line/70">
          <table className="w-full min-w-[900px] border-collapse text-left text-sm">
            <thead className="bg-surface/70 font-mono text-[0.66rem] uppercase tracking-[0.16em] text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">File</th>
                <th className="px-4 py-3 font-medium">Uploaded</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Rows</th>
                <th className="px-4 py-3 font-medium">Changes</th>
                <th className="px-4 py-3 font-medium">Applied</th>
                <th className="px-4 py-3 font-medium">File hash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {jobs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-sm text-muted">
                    No import attempts yet.
                  </td>
                </tr>
              ) : (
                jobs.map((job) => {
                  const creates = summaryNumber(job, "creates");
                  const updates = summaryNumber(job, "updates");
                  const unchanged = summaryNumber(job, "unchanged");
                  const errorCount = summaryNumber(job, "errorCount");
                  const changes =
                    creates !== null || updates !== null || unchanged !== null
                      ? `${creates ?? 0} create · ${updates ?? 0} update · ${unchanged ?? 0} unchanged`
                      : errorCount !== null
                        ? `${errorCount} error${errorCount === 1 ? "" : "s"}`
                        : "—";
                  return (
                    <tr key={job.id}>
                      <td className="px-4 py-3 text-foreground">{job.filename}</td>
                      <td className="px-4 py-3 font-mono text-[0.68rem] text-muted">{job.createdAt}</td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            job.status === "applied"
                              ? "border border-emerald-400/40 px-2 py-0.5 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-emerald-200"
                              : job.status === "rejected"
                                ? "border border-rose-400/40 px-2 py-0.5 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-rose-200"
                                : "border border-amber-400/40 px-2 py-0.5 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-amber-200"
                          }
                        >
                          {jobStatusLabels[job.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted">{job.rowCount}</td>
                      <td className="px-4 py-3 text-xs text-muted">{changes}</td>
                      <td className="px-4 py-3 font-mono text-[0.68rem] text-muted">{job.appliedAt ?? "—"}</td>
                      <td className="px-4 py-3 font-mono text-[0.64rem] text-muted" title={job.fileHash}>
                        {job.fileHash.slice(0, 12)}…
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
