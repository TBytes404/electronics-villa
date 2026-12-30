"use client";

import { useStorefront } from "@/components/storefront/StorefrontContext";
import {
  categoryFilters,
} from "@/data/categories";
import {
  CONTACT_CHANNELS,
  primaryNav,
  siteConfig,
  SOCIAL_LINKS,
} from "@/data/site";

export interface SiteFooterProps {
  year: number;
}

export function SiteFooter({ year }: SiteFooterProps) {
  const { filterAndScroll } = useStorefront();
  const categoryShortcuts = categoryFilters.filter(
    (filter) => filter.id !== "all",
  );

  return (
    <footer
      id="site-footer"
      className="border-t border-line/70 bg-background"
    >
      <div className="shell py-14 lg:py-20">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.25fr_0.8fr_0.9fr_1.05fr] lg:gap-8">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="inline-flex size-9 items-center justify-center rounded-full border border-accent-soft/40 bg-surface font-mono text-[0.58rem] font-semibold text-accent-soft"
              >
                EV
              </span>
              <p className="font-mono text-[0.68rem] font-medium uppercase tracking-[0.28em] text-foreground">
                {siteConfig.brandName}
              </p>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {siteConfig.footerTagline}
            </p>
            <p className="mt-5 rounded-panel border border-line/70 bg-surface/60 p-3.5 text-xs leading-relaxed text-muted">
              <span className="mb-1 block font-mono text-[0.56rem] font-medium uppercase tracking-[0.2em] text-accent-soft">
                {siteConfig.showroomLine}
              </span>
              {siteConfig.showroomPromise}
            </p>
          </div>

          <nav aria-label="Footer primary">
            <h2 className="font-mono text-[0.6rem] font-medium uppercase tracking-[0.24em] text-accent-soft">
              Explore
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm">
              {primaryNav.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className="inline-flex min-h-6 items-center text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-soft motion-reduce:transition-none"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Footer categories">
            <h2 className="font-mono text-[0.6rem] font-medium uppercase tracking-[0.24em] text-accent-soft">
              Shop by category
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm">
              {categoryShortcuts.map((filter) => (
                <li key={filter.id}>
                  <a
                    href="#products"
                    onClick={() => filterAndScroll(filter.id)}
                    className="inline-flex min-h-6 items-center text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-soft motion-reduce:transition-none"
                  >
                    {filter.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="font-mono text-[0.6rem] font-medium uppercase tracking-[0.24em] text-accent-soft">
              Contact & social
            </h2>
            <ul className="mt-4 flex flex-col gap-3 text-sm">
              {CONTACT_CHANNELS.map((channel) => (
                <li key={channel.id} className="text-muted">
                  <span className="block font-mono text-[0.54rem] uppercase tracking-[0.18em] text-muted/70">
                    {channel.label} · {channel.note}
                  </span>
                  <span className="mt-0.5 block break-words text-xs text-foreground/85">
                    {channel.value}
                  </span>
                </li>
              ))}
              {SOCIAL_LINKS.map((social) => (
                <li key={social.id} className="text-muted">
                  {social.href ? (
                    <a
                      href={social.href}
                      className="inline-flex min-h-6 items-center text-foreground/85 transition-colors hover:text-accent-soft focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-soft motion-reduce:transition-none"
                    >
                      {social.name}
                    </a>
                  ) : (
                    <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="text-xs text-foreground/85">
                        {social.name}
                      </span>
                      <span className="font-mono text-[0.52rem] uppercase tracking-[0.14em] text-muted/75">
                        {social.note}
                      </span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-line/70 pt-5 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteConfig.copyrightName}
          </p>
          <p>Samsung Authorised Brand Showroom · New Delhi</p>
        </div>
      </div>
    </footer>
  );
}
