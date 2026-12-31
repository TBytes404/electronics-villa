import {
  ArrowUpRight,
  Check,
  Clock,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";

import { MaskReveal } from "@/components/animations/MaskReveal";
import { Reveal } from "@/components/animations/Reveal";
import { ShowroomStatus } from "@/components/layout/ShowroomStatus";
import { ContactEnquiry } from "@/components/sections/ContactEnquiry";
import {
  CONTACT_CHANNELS,
  SHOWROOM_HOURS,
  SHOWROOM_SERVICES,
  SOCIAL_LINKS,
  siteConfig,
} from "@/data/site";
import { formatShowroomTime } from "@/lib/hours";

const CHANNEL_ICONS = {
  email: Mail,
  phone: Phone,
  address: MapPin,
} as const;

export function ContactSection() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="section-anchor border-b border-line/60 bg-background pt-16 pb-20 sm:pt-20 lg:pt-24 lg:pb-28"
    >
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <MaskReveal>
              <p className="eyebrow">
                <span aria-hidden="true" className="h-px w-6 bg-line" />
                07 / Contact
              </p>
            </MaskReveal>
            <MaskReveal className="mt-5">
              <h2
                id="contact-heading"
                tabIndex={-1}
                className="max-w-xl text-balance text-section font-semibold text-foreground outline-none"
              >
                Let&apos;s talk about what you&apos;re looking for.
              </h2>
            </MaskReveal>
            <Reveal>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                Have a question about a Samsung product or want to check
                availability? WhatsApp or call our showroom team for expert
                guidance and the latest offers.
              </p>
            </Reveal>

            <Reveal className="mt-8 grid gap-5 sm:grid-cols-2" delay={0.05}>
              <div className="rounded-panel border border-line/70 bg-surface/50 p-5 sm:p-6">
                <h3 className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.22em] text-accent-text">
                  Contact channels
                </h3>
                <ul className="mt-4 divide-y divide-line/70">
                  {CONTACT_CHANNELS.map((channel) => {
                    const Icon =
                      CHANNEL_ICONS[channel.id as keyof typeof CHANNEL_ICONS] ??
                      Mail;
                    const href =
                      channel.href ??
                      (channel.id === "email"
                        ? `mailto:${siteConfig.enquiryEmail}`
                        : undefined);
                    const isExternal = href?.startsWith("http");
                    return (
                      <li
                        key={channel.id}
                        className="py-3.5 first:pt-0 last:pb-0"
                      >
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-line/80 bg-background/60 text-accent-text">
                            <Icon aria-hidden="true" className="size-3.5" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-mono text-[0.72rem] uppercase tracking-[0.18em] text-muted">
                              {channel.label} · {channel.note}
                            </p>
                            {href ? (
                              <a
                                href={href}
                                target={isExternal ? "_blank" : undefined}
                                rel={isExternal ? "noreferrer" : undefined}
                                className="mt-1 inline-flex break-words text-sm text-foreground underline decoration-line underline-offset-4 transition-colors hover:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text motion-reduce:transition-none"
                              >
                                {channel.value}
                              </a>
                            ) : (
                              <p className="mt-1 break-words text-sm text-foreground/90">
                                {channel.value}
                              </p>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="flex flex-col gap-5">
                <div className="rounded-panel border border-line/70 bg-surface/50 p-5 sm:p-6">
                  <div className="flex items-center gap-2">
                    <Clock
                      aria-hidden="true"
                      className="size-3.5 text-accent-text"
                    />
                    <h3 className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.22em] text-accent-text">
                      Showroom hours
                    </h3>
                  </div>

                  <dl className="mt-4 divide-y divide-line/70 border-y border-line/70">
                    {SHOWROOM_HOURS.map((row) => (
                      <div
                        key={row.id}
                        className="flex items-baseline justify-between gap-4 py-2.5 text-sm"
                      >
                        <dt className="text-muted">{row.days}</dt>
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

                  <div className="mt-5 border-t border-line/70 pt-4">
                    <h4 className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.22em] text-accent-text">
                      Services
                    </h4>
                    <ul className="mt-3 grid gap-x-4 gap-y-2 sm:grid-cols-2">
                      {SHOWROOM_SERVICES.map((service) => (
                        <li
                          key={service}
                          className="flex items-center gap-2 text-xs leading-relaxed text-foreground/90"
                        >
                          <Check
                            aria-hidden="true"
                            className="size-3.5 shrink-0 text-accent-text"
                          />
                          {service}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 flex flex-col gap-2.5">
                    <a
                      href={siteConfig.directionsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-solid min-h-10 px-4"
                    >
                      <MapPin aria-hidden="true" className="size-4" />
                      Get directions
                      <ArrowUpRight
                        aria-hidden="true"
                        className="size-3.5"
                      />
                    </a>
                    <a
                      href={siteConfig.phoneHref}
                      className="btn btn-outline min-h-10 px-4"
                    >
                      <Phone aria-hidden="true" className="size-4" />
                      {siteConfig.phoneDisplay}
                    </a>
                  </div>

                  <p className="mt-4 text-xs leading-relaxed text-muted">
                    {siteConfig.showroomPromise}
                  </p>
                </div>

                <div className="rounded-panel border border-line/70 bg-surface/50 p-5 sm:p-6">
                  <h3 className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.22em] text-accent-text">
                    Follow our showroom
                  </h3>
                  <ul className="mt-4 flex flex-col gap-3">
                    {SOCIAL_LINKS.map((social) => (
                      <li
                        key={social.id}
                        className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-sm"
                      >
                        {social.href ? (
                          <a
                            href={social.href}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-foreground transition-colors hover:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text motion-reduce:transition-none"
                          >
                            {social.name}
                            <ArrowUpRight
                              aria-hidden="true"
                              className="size-3"
                            />
                          </a>
                        ) : (
                          <span className="text-foreground">
                            {social.name}
                          </span>
                        )}
                        <span className="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-muted">
                          {social.note}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal className="lg:col-span-5" delay={0.1}>
            <ContactEnquiry />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
