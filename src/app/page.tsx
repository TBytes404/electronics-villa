import Image from "next/image";
import { cacheLife } from "next/cache";
import { Catalog } from "@/components/catalog";
import { Hero } from "@/components/hero";
import { SiteHeader } from "@/components/site-header";
import { categories, products } from "@/data/catalog";

async function getCurrentYear() {
  "use cache";
  cacheLife("weeks");
  return new Date().getFullYear();
}

export default async function Home() {
  const currentYear = await getCurrentYear();

  return (
    <>
      <SiteHeader />

      <main id="main-content" className="flex-1">
        <Hero />
        <Catalog products={products} categories={categories} />
      </main>

      <footer id="support" className="scroll-mt-24 border-t border-border">
        <div className="mx-auto grid max-w-[1240px] gap-8 px-5 py-12 sm:px-8 md:grid-cols-[1fr_auto] md:items-end lg:px-10">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Image
                src="/brand/logo-mark.png"
                alt=""
                width={123}
                height={176}
                className="h-9 w-auto"
              />
              <span className="flex flex-col leading-none">
                <span className="text-[0.72rem] font-bold uppercase tracking-[0.18em] text-foreground">
                  Electronics
                </span>
                <span className="mt-1 text-[0.64rem] font-bold uppercase tracking-[0.25em] text-accent-soft">
                  Villa
                </span>
              </span>
            </div>
            <p className="max-w-xl text-sm leading-6 text-muted-foreground">
              Demo storefront. Product data and imagery are shown for
              demonstration only and are not a live store. Prices,
              descriptions, and availability are unverified catalog content.
            </p>
            <p className="text-xs text-muted-foreground">
              © {currentYear} Electronics Villa. Demo showcase.
            </p>
          </div>

          <nav aria-label="Footer">
            <a
              href="#products"
              className="inline-flex items-center text-sm font-medium text-foreground transition-colors hover:text-accent-soft"
            >
              Products
            </a>
          </nav>
        </div>
      </footer>
    </>
  );
}
