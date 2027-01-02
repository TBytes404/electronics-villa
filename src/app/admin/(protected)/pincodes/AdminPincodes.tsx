"use client";

import { useState } from "react";

import type { PincodeRule, PincodeState } from "@/lib/commerce/types";

const inputClass =
  "min-h-9 w-full border border-line bg-background/70 px-2.5 py-1.5 text-sm text-foreground placeholder:text-muted focus:border-accent-soft";
const labelClass =
  "mb-1 block font-mono text-[0.66rem] uppercase tracking-[0.16em] text-muted";

const stateLabels: Record<PincodeState, string> = {
  serviceable: "Serviceable",
  blocked: "Blocked",
  manual: "Manual confirmation",
};

export function AdminPincodes({
  initialPincodes,
}: {
  initialPincodes: PincodeRule[];
}) {
  const [rows, setRows] = useState<PincodeRule[]>(initialPincodes);
  const [pincode, setPincode] = useState("");
  const [state, setState] = useState<PincodeState>("serviceable");
  const [note, setNote] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function refresh() {
    const response = await fetch("/api/admin/pincodes", { cache: "no-store" });
    if (!response.ok) return;
    const data = (await response.json()) as { pincodes?: PincodeRule[] };
    if (data.pincodes) setRows(data.pincodes);
  }

  function startEdit(rule: PincodeRule) {
    setPincode(rule.pincode);
    setState(rule.state);
    setNote(rule.note ?? "");
    setFieldErrors({});
    setFormError(null);
    setMessage(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFormError(null);
    setMessage(null);
    setSaving(true);
    try {
      const response = await fetch("/api/admin/pincodes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pincode, state, note: note || null }),
      });
      const data = (await response.json()) as {
        error?: string;
        fieldErrors?: Record<string, string>;
      };
      if (!response.ok) {
        setFormError(data.error ?? "Could not save pincode rule.");
        setFieldErrors(data.fieldErrors ?? {});
        return;
      }
      setMessage(`Saved ${pincode.trim()} as ${stateLabels[state].toLowerCase()}.`);
      setPincode("");
      setNote("");
      setState("serviceable");
      await refresh();
    } catch {
      setFormError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(target: string) {
    setFormError(null);
    setMessage(null);
    try {
      const response = await fetch(
        `/api/admin/pincodes?pincode=${encodeURIComponent(target)}`,
        { method: "DELETE" },
      );
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setFormError(data.error ?? "Could not remove pincode rule.");
        return;
      }
      setMessage(`Removed ${target}.`);
      await refresh();
    } catch {
      setFormError("Could not reach the server. Please try again.");
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Serviceability</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">
          Delivery pincodes
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted">
          Online order requests are accepted only for pincodes marked
          serviceable. Unknown pincodes are never treated as serviceable and no
          GPS or location data is collected.
        </p>
      </div>

      {message ? (
        <p role="status" className="border border-emerald-400/40 bg-emerald-950/20 p-3 text-sm text-emerald-100">
          {message}
        </p>
      ) : null}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid gap-4 border border-line/70 bg-surface/50 p-5 sm:p-6 md:grid-cols-[10rem_14rem_1fr_auto] md:items-end"
      >
        <div>
          <label htmlFor="pincode-input" className={labelClass}>Pincode *</label>
          <input
            id="pincode-input"
            inputMode="numeric"
            maxLength={6}
            value={pincode}
            onChange={(event) =>
              setPincode(event.target.value.replace(/[^0-9]/g, "").slice(0, 6))
            }
            className={inputClass}
            placeholder="110032"
          />
          {fieldErrors.pincode ? <p className="mt-1 text-xs text-rose-200">{fieldErrors.pincode}</p> : null}
        </div>
        <div>
          <label htmlFor="pincode-state" className={labelClass}>State *</label>
          <select id="pincode-state" value={state} onChange={(event) => setState(event.target.value as PincodeState)} className={inputClass}>
            <option value="serviceable">Serviceable</option>
            <option value="blocked">Blocked</option>
            <option value="manual">Manual confirmation</option>
          </select>
          {fieldErrors.state ? <p className="mt-1 text-xs text-rose-200">{fieldErrors.state}</p> : null}
        </div>
        <div>
          <label htmlFor="pincode-note" className={labelClass}>Note (optional)</label>
          <input id="pincode-note" value={note} onChange={(event) => setNote(event.target.value)} className={inputClass} placeholder="e.g. Same-day delivery zone" />
          {fieldErrors.note ? <p className="mt-1 text-xs text-rose-200">{fieldErrors.note}</p> : null}
        </div>
        <button type="submit" disabled={saving} className="btn btn-solid min-h-9 px-4 py-0 text-xs disabled:opacity-60">
          {saving ? "Saving…" : "Save rule"}
        </button>
        {formError ? (
          <p role="alert" className="text-xs text-rose-200 md:col-span-4">{formError}</p>
        ) : null}
      </form>

      <div className="overflow-x-auto border border-line/70">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead className="bg-surface/70 font-mono text-[0.66rem] uppercase tracking-[0.16em] text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Pincode</th>
              <th className="px-4 py-3 font-medium">State</th>
              <th className="px-4 py-3 font-medium">Note</th>
              <th className="px-4 py-3 font-medium">Updated</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-muted">
                  No pincode rules yet. Add a serviceable pincode to enable online order requests.
                </td>
              </tr>
            ) : (
              rows.map((rule) => (
                <tr key={rule.pincode}>
                  <td className="px-4 py-3 font-mono text-foreground">{rule.pincode}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        rule.state === "serviceable"
                          ? "border border-emerald-400/40 px-2 py-0.5 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-emerald-200"
                          : rule.state === "manual"
                            ? "border border-amber-400/40 px-2 py-0.5 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-amber-200"
                            : "border border-rose-400/40 px-2 py-0.5 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-rose-200"
                      }
                    >
                      {stateLabels[rule.state]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted">{rule.note ?? "—"}</td>
                  <td className="px-4 py-3 font-mono text-[0.68rem] text-muted">{rule.updatedAt}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => startEdit(rule)} className="btn btn-outline min-h-8 px-3 py-0 text-xs">
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(rule.pincode)}
                        className="font-mono text-[0.66rem] uppercase tracking-[0.14em] text-rose-200"
                      >
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
