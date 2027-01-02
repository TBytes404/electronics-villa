import { headers } from "next/headers";

export async function getRequestSource(): Promise<string> {
  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  return first || headerStore.get("x-real-ip")?.trim() || "local";
}
