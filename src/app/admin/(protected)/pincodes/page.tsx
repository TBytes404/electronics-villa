import { AdminPincodes } from "@/app/admin/(protected)/pincodes/AdminPincodes";
import { listPincodes } from "@/lib/commerce/repositories/pincodes";

export const dynamic = "force-dynamic";

export default function AdminPincodesPage() {
  return <AdminPincodes initialPincodes={listPincodes()} />;
}
