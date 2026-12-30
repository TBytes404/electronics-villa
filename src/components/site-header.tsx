import Image from "next/image";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "#home", label: "Overview" },
  { href: "#products", label: "Shop" },
  { href: "#categories", label: "Categories" },
  { href: "#support", label: "Support" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-[4.5rem] max-w-[1240px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
        <a
          href="#home"
          aria-label="Electronics Villa home"
          className="inline-flex shrink-0 items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        >
          <Image
            src="/brand/logo-mark.png"
            alt=""
            width={123}
            height={176}
            priority
            className="h-10 w-auto sm:h-11"
          />
          <span className="flex flex-col leading-none">
            <span className="text-[0.76rem] font-bold uppercase tracking-[0.16em] text-foreground sm:text-[0.82rem]">
              Electronics
            </span>
            <span className="mt-1.5 text-[0.66rem] font-bold uppercase tracking-[0.25em] text-accent-soft sm:text-[0.7rem]">
              Villa
            </span>
          </span>
        </a>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-8 md:flex"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-sm py-1 text-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background",
                link.label === "Shop"
                  ? "font-medium text-foreground"
                  : "text-muted-foreground",
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <a
          href="#products"
          className="inline-flex shrink-0 items-center justify-center rounded-full bg-foreground px-5 py-2.5 text-sm font-semibold text-background transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Shop
        </a>
      </div>
    </header>
  );
}
