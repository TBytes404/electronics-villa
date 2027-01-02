"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";

import { siteConfig } from "@/data/site";

interface ServiceabilityResponse {
  ok?: boolean;
  pincode?: string;
  state?: "serviceable" | "not_serviceable" | "manual_confirmation";
  message?: string;
  guidance?: string;
  error?: string;
}

export interface PincodeCheckerProps {
  className?: string;
  inputId?: string;
}

/**
 * Pincode-only serviceability lookup. Uses only the configured pincode list;
 * never requests device location or coordinates.
 */
export function PincodeChecker({ className, inputId }: PincodeCheckerProps) {
  const [pincode, setPincode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ServiceabilityResponse | null>(null);

  async function handleCheck(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = pincode.trim();
    if (!/^[1-9][0-9]{5}$/.test(trimmed)) {
      setResult({
        ok: false,
        error: "Enter a valid six-digit pincode (for example 110032).",
      });
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(
        `/api/serviceability?pincode=${encodeURIComponent(trimmed)}`,
        { cache: "no-store" },
      );
      const data = (await response.json()) as ServiceabilityResponse;
      setResult(data);
    } catch {
      setResult({
        ok: false,
        error: "Could not check serviceability. Please try again or call the showroom.",
      });
    } finally {
      setLoading(false);
    }
  }

  const stateColor =
    result?.state === "serviceable"
      ? "border-emerald-400/40 text-emerald-200"
      : result?.state === "manual_confirmation"
        ? "border-amber-400/40 text-amber-200"
        : "border-rose-400/40 text-rose-200";

  return (
    <div className={className} data-pincode-checker="">
      <form onSubmit={handleCheck} className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor={inputId ?? "serviceability-pincode"} className="sr-only">
          Delivery pincode
        </label>
        <div className="relative flex-1">
          <MapPin
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
          />
          <input
            id={inputId ?? "serviceability-pincode"}
            type="text"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={6}
            value={pincode}
            onChange={(event) =>
              setPincode(event.target.value.replace(/[^0-9]/g, "").slice(0, 6))
            }
            placeholder="Enter 6-digit delivery pincode"
            className="min-h-10 w-full border border-line bg-background/70 pl-9 pr-3 text-sm text-foreground placeholder:text-muted focus:border-accent-soft"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="btn btn-outline min-h-10 shrink-0 px-4 disabled:opacity-60"
        >
          {loading ? "Checking…" : "Check pincode"}
        </button>
      </form>
      <div role="status" aria-live="polite" className="mt-2 text-xs leading-relaxed">
        {result ? (
          result.error ? (
            <p className="text-rose-200">{result.error}</p>
          ) : (
            <div className="space-y-1">
              <p
                data-serviceability-state={result.state}
                className={`inline-flex border px-2 py-1 font-mono text-[0.68rem] uppercase tracking-[0.14em] ${stateColor}`}
              >
                {result.pincode}: {result.message}
              </p>
              {result.guidance ? (
                <p className="text-muted">
                  {result.guidance}{" "}
                  <a
                    href={siteConfig.phoneHref}
                    className="text-foreground underline decoration-line underline-offset-4"
                  >
                    Call {siteConfig.phoneDisplay}
                  </a>
                </p>
              ) : null}
            </div>
          )
        ) : (
          <p className="text-muted">
            Checks only our serviceable pincode list — no location access needed.
          </p>
        )}
      </div>
    </div>
  );
}
