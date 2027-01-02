import { AdminImport } from "@/app/admin/(protected)/imports/AdminImport";
import { listImportJobs } from "@/lib/commerce/repositories/imports";

export const dynamic = "force-dynamic";

export default function AdminImportPage() {
  const jobs = listImportJobs(50);
  return <AdminImport initialJobs={jobs} />;
}
