import Link from "next/link";
import { redirect } from "next/navigation";

import { AdminLoginForm } from "@/app/admin/login/AdminLoginForm";
import { getAdminCredential } from "@/lib/commerce/env";
import { getAdminSession } from "@/lib/commerce/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const credential = getAdminCredential();
  if (credential) {
    const session = await getAdminSession();
    if (session) {
      redirect("/admin");
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center px-5 py-12">
      <div className="w-full max-w-sm">
        <p className="eyebrow">Electronics Villa</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-[-0.02em]">
          Showroom admin
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Sign in with the administrator password configured on this server.
        </p>

        <div className="mt-7 border border-line/70 bg-surface/60 p-5 sm:p-6">
          {credential ? (
            <AdminLoginForm />
          ) : (
            <div role="alert" className="text-sm leading-relaxed text-rose-200">
              <p className="font-medium">Admin access is not configured.</p>
              <p className="mt-2 text-xs text-muted">
                Set <code className="text-foreground">ADMIN_PASSWORD_HASH</code>{" "}
                (preferred) or{" "}
                <code className="text-foreground">ADMIN_PASSWORD</code> for
                development, then restart the server. See{" "}
                <code className="text-foreground">.env.example</code>.
              </p>
            </div>
          )}
        </div>

        <p className="mt-5 text-xs text-muted">
          <Link
            href="/"
            className="underline decoration-line underline-offset-4 hover:text-foreground"
          >
            ← Back to storefront
          </Link>
        </p>
      </div>
    </main>
  );
}
