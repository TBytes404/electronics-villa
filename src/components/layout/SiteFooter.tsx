"use client";

import Image from "next/image";
import {
  ArrowUpRight,
  Clock,
  MapPin,
  Phone,
} from "lucide-react";

import { ShowroomStatus } from "@/components/layout/ShowroomStatus";
import { useStorefront } from "@/components/storefront/StorefrontContext";
import { categoryFilters } from "@/data/categories";
import { brandMedia, mediaUrl } from "@/data/media";
import {
  CONTACT_CHANNELS,
  primaryNav,
  SHOWROOM_HOURS,
  siteConfig,
  SOCIAL_LINKS,
} from "@/data/site";
import { formatShowroomTime } from "@/lib/hours";

export interface SiteFooterProps {
  year: number;
}

export function SiteFooter({ year }: SiteFooterProps) {
  const { filterAndScroll } = useStorefront();
  const markUrl = mediaUrl(brandMedia.electronicsVillaMark);
  const categoryShortcuts = categoryFilters.filter(
    (filter) => filter.id !== "all",
  );

  return (
    <footer id="site-footer" className="border-t border-line/70 bg-background">
      {/* Closing call-to-action band */}
      <div className="border-b border-line/70 bg-surface/40">
        <div className="shell py-14 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-8">
            <div className="lg:col-span-7">
              <p className="eyebrow">
                <span aria-hidden="true" className="h-px w-6 bg-line" />
                Visit the showroom
              </p>
              <h2 className="mt-4 max-w-2xl text-balance text-section font-semibold text-foreground">
                See the full Samsung lineup in person.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                Compare models side by side, ask about today&apos;s offers and
                get expert advice from our team in Seelampur, Delhi.
              </p>
            </div>

            <div className="lg:col-span-4 lg:col-start-9">
              <dl className="divide-y divide-line/70 border-y border-line/70">
                {SHOWROOM_HOURS.map((row) => (
                  <div
                    key={row.id}
                    className="flex items-baseline justify-between gap-4 py-3 text-sm"
                  >
                    <dt className="flex items-center gap-2 text-muted">
                      <Clock
                        aria-hidden="true"
                        className="size-3.5 text-accent-text"
                      />
                      {row.days}
                    </dt>
                    <dd
                      className={
                        row.closed
                          ? "text-right font-mono text-[0.72rem] uppercase tracking-[0.1em] text-muted"
                          : "text-right font-mono text-[0.72rem] uppercase tracking-[0.1em] text-foreground"
                      }
                    >
                      {row.closed
                        ? "Closed"
                        : `${formatShowroomTime(row.open)} – ${formatShowroomTime(row.close)}`}
                    </dd>
                  </div>
                ))}
              </dl>

              <ShowroomStatus className="mt-4" />

              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={siteConfig.directionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-solid group"
                >
                  <MapPin aria-hidden="true" className="size-4" />
                  Get directions
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
                  />
                </a>
                <a href={siteConfig.phoneHref} className="btn btn-outline">
                  <Phone aria-hidden="true" className="size-4" />
                  Call showroom
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="shell py-14 lg:py-20">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.25fr_0.8fr_0.9fr_1.05fr] lg:gap-8">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              {markUrl ? (
                <Image
                  src={markUrl}
                  alt=""
                  width={36}
                  height={36}
                  unoptimized
                  className="size-9 shrink-0 object-contain"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="inline-flex size-9 items-center justify-center rounded-full border border-accent-text/40 bg-surface font-mono text-[0.72rem] font-semibold text-accent-text"
                >
                  EV
                </span>
              )}
              <p className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.24em] text-foreground">
                {siteConfig.brandName}
              </p>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {siteConfig.footerTagline}
            </p>
            <p className="mt-5 rounded-panel border border-line/70 bg-surface/60 p-3.5 text-xs leading-relaxed text-muted">
              <span className="mb-1 block font-mono text-[0.72rem] font-medium uppercase tracking-[0.18em] text-accent-text">
                {siteConfig.showroomLine}
              </span>
              {siteConfig.showroomPromise}
            </p>
          </div>

          <nav aria-label="Footer primary">
            <h2 className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.22em] text-accent-text">
              Explore
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm">
              {primaryNav.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className="inline-flex min-h-6 items-center text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-text motion-reduce:transition-none"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Footer categories">
            <h2 className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.22em] text-accent-text">
              Shop by category
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm">
              {categoryShortcuts.map((filter) => (
                <li key={filter.id}>
                  <a
                    href="#products"
                    onClick={() => filterAndScroll(filter.id)}
                    className="inline-flex min-h-6 items-center text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-text motion-reduce:transition-none"
                  >
                    {filter.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.22em] text-accent-text">
              Contact & social
            </h2>
            <ul className="mt-4 flex flex-col gap-3 text-sm">
              {CONTACT_CHANNELS.map((channel) => {
                const href =
                  channel.href ??
                  (channel.id === "email"
                    ? `mailto:${siteConfig.enquiryEmail}`
                    : undefined);
                const isExternal = href?.startsWith("http");
                return (
                  <li key={channel.id} className="text-muted">
                    <span className="block font-mono text-[0.72rem] uppercase tracking-[0.16em] text-muted">
                      {channel.label} · {channel.note}
                    </span>
                    {href ? (
                      <a
                        href={href}
                        target={isExternal ? "_blank" : undefined}
                        rel={isExternal ? "noreferrer" : undefined}
                        className="mt-0.5 block break-words text-xs text-foreground underline decoration-line underline-offset-4 transition-colors hover:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-text motion-reduce:transition-none"
                      >
                        {channel.value}
                      </a>
                    ) : (
                      <span className="mt-0.5 block break-words text-xs text-foreground">
                        {channel.value}
                      </span>
                    )}
                  </li>
                );
              })}
              {SOCIAL_LINKS.map((social) => (
                <li key={social.id} className="text-muted">
                  {social.href ? (
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-6 items-center gap-1 text-foreground transition-colors hover:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-text motion-reduce:transition-none"
                    >
                      {social.name}
                      <ArrowUpRight
                        aria-hidden="true"
                        className="size-3"
                      />
                    </a>
                  ) : (
                    <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="text-xs text-foreground">
                        {social.name}
                      </span>
                      <span className="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-muted">
                        {social.note}
                      </span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-line/70 pt-5 font-mono text-[0.72rem] uppercase tracking-[0.16em] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteConfig.copyrightName}
          </p>
          <p>Samsung Authorised Brand Showroom · New Delhi</p>
        </div>
      </div>
    </footer>
  );
}
