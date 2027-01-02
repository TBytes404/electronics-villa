import { AdminCatalogue } from "@/app/admin/(protected)/AdminCatalogue";
import { listAdminProducts } from "@/lib/commerce/repositories/products";

export const dynamic = "force-dynamic";

export default function AdminCataloguePage() {
  const products = listAdminProducts();
  return <AdminCatalogue initialProducts={products} />;
}
