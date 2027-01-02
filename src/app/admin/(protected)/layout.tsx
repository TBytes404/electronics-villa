import Link from "next/link";
import { redirect } from "next/navigation";

import { SignOutButton } from "@/app/admin/(protected)/SignOutButton";
import { getAdminCredential } from "@/lib/commerce/env";
import { getAdminSession } from "@/lib/commerce/auth/session";

export const dynamic = "force-dynamic";

const navItems = [
  { href: "/admin", label: "Catalogue" },
  { href: "/admin/imports", label: "Import" },
  { href: "/admin/pincodes", label: "Pincodes" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/audit", label: "Audit" },
];

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!getAdminCredential()) {
    return (
      <main className="flex min-h-dvh items-center justify-center px-5 py-12">
        <div
          role="alert"
          className="max-w-md border border-line/70 bg-surface/60 p-6 text-sm leading-relaxed text-rose-200"
        >
          <p className="font-medium">Admin access is not configured.</p>
          <p className="mt-2 text-xs text-muted">
            Missing server credential configuration. Set{" "}
            <code className="text-foreground">ADMIN_PASSWORD_HASH</code> or a
            development <code className="text-foreground">ADMIN_PASSWORD</code>{" "}
            and restart. See <code className="text-foreground">.env.example</code>.
          </p>
        </div>
      </main>
    );
  }

  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-dvh">
      <header className="border-b border-line/70 bg-surface/60">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              href="/admin"
              className="font-mono text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-foreground"
            >
              EV Admin
            </Link>
            <nav aria-label="Admin" className="flex flex-wrap items-center gap-4">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted transition-colors hover:text-foreground"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted hover:text-foreground"
            >
              View storefront ↗
            </Link>
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8">{children}</main>
    </div>
  );
}
