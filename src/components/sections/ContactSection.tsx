import { ArrowUpRight, MapPin, Phone, Mail } from "lucide-react";

import { Reveal } from "@/components/animations/Reveal";
import { ContactEnquiry } from "@/components/sections/ContactEnquiry";
import {
  CONTACT_CHANNELS,
  SOCIAL_LINKS,
  siteConfig,
} from "@/data/site";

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
      className="section-anchor section-space border-b border-line/60 bg-background"
    >
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="eyebrow">
                <span aria-hidden="true" className="h-px w-6 bg-line" />
                05 / Contact
              </p>
              <h2
                id="contact-heading"
                tabIndex={-1}
                className="mt-5 max-w-xl text-balance text-section font-semibold text-foreground outline-none"
              >
                Let&apos;s talk about what you&apos;re looking for.
              </h2>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                Have a question about a Samsung product or want to check
                availability? Reach out to our team for expert guidance and the
                latest showroom offers.
              </p>
            </Reveal>

            <Reveal
              className="mt-8 grid gap-5 sm:grid-cols-2"
              delay={0.05}
            >
              <div className="rounded-panel border border-line/70 bg-surface/50 p-5 sm:p-6">
                <h3 className="font-mono text-[0.62rem] font-medium uppercase tracking-[0.24em] text-accent-soft">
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
                          <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-line/80 bg-background/60 text-accent-soft">
                            <Icon aria-hidden="true" className="size-3.5" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-mono text-[0.54rem] uppercase tracking-[0.2em] text-muted">
                              {channel.label} · {channel.note}
                            </p>
                            {href ? (
                              <a
                                href={href}
                                target={isExternal ? "_blank" : undefined}
                                rel={isExternal ? "noreferrer" : undefined}
                                className="mt-1 inline-flex break-words text-sm text-foreground transition-colors hover:text-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft motion-reduce:transition-none"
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
                  <h3 className="font-mono text-[0.62rem] font-medium uppercase tracking-[0.24em] text-accent-soft">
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
                            className="inline-flex items-center gap-1.5 text-foreground/90 transition-colors hover:text-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft motion-reduce:transition-none"
                          >
                            {social.name}
                            <ArrowUpRight
                              aria-hidden="true"
                              className="size-3"
                            />
                          </a>
                        ) : (
                          <span className="text-foreground/90">
                            {social.name}
                          </span>
                        )}
                        <span className="font-mono text-[0.52rem] uppercase tracking-[0.14em] text-muted/80">
                          {social.note}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-panel border border-line/70 bg-surface/50 p-4 sm:p-5">
                  <p className="font-mono text-[0.56rem] font-medium uppercase tracking-[0.22em] text-accent-soft">
                    {siteConfig.showroomLine}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">
                    {siteConfig.showroomPromise}
                  </p>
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
