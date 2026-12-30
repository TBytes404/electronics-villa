import { ArrowRight, ArrowUpRight } from "lucide-react";

import { Reveal } from "@/components/animations/Reveal";
import { siteConfig } from "@/data/site";

const ABOUT_PILLARS = [
  {
    label: "Curated range",
    detail:
      "Explore the latest Samsung lineup across smartphones, televisions, laptops, audio, wearables and home appliances.",
  },
  {
    label: "Expert guidance",
    detail:
      "Talk to our showroom team for straightforward advice and help choosing the right product for your needs.",
  },
  {
    label: "Exclusive offers",
    detail:
      "Ask about current Samsung offers and benefits available at our Samsung Authorised Brand Showroom in Delhi.",
  },
];

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="section-anchor section-space border-b border-line/60 bg-background"
    >
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <Reveal className="lg:col-span-6">
            <p className="eyebrow">
              <span aria-hidden="true" className="h-px w-6 bg-line" />
              04 / About
            </p>
            <h2
              id="about-heading"
              className="mt-5 max-w-xl text-balance text-section font-semibold text-foreground"
            >
              Your Samsung showroom in the heart of{" "}
              <span className="text-accent-soft">Delhi</span>.
            </h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
              {siteConfig.brandName} is a{" "}
              {siteConfig.showroomLine.toLowerCase()} in Seelampur, Delhi,
              bringing the latest Galaxy smartphones, TVs, laptops, appliances
              and wearables together in one place.
            </p>
          </Reveal>

          <Reveal
            className="lg:col-span-6 lg:col-start-7 lg:pt-2"
            delay={0.08}
          >
            <p className="text-lg leading-relaxed text-foreground/90">
              From choosing your next Galaxy phone to upgrading your home with
              Bespoke appliances, our team helps you compare options, understand
              current offers and make a confident choice.
            </p>

            <ul className="mt-7 divide-y divide-line/70 border-y border-line/70">
              {ABOUT_PILLARS.map((pillar) => (
                <li
                  key={pillar.label}
                  className="grid gap-1.5 py-4 sm:grid-cols-[9.5rem_1fr] sm:gap-4"
                >
                  <span className="font-mono text-[0.62rem] font-medium uppercase tracking-[0.2em] text-accent-soft">
                    {pillar.label}
                  </span>
                  <span className="text-sm leading-relaxed text-muted">
                    {pillar.detail}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#products"
                className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-pill border border-foreground/70 px-5 py-2.5 font-mono text-[0.66rem] font-medium uppercase tracking-[0.18em] text-foreground transition-[background-color,color,border-color] duration-200 hover:border-foreground hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft motion-safe:active:scale-[0.98] motion-reduce:transition-none"
              >
                Browse Products
                <ArrowRight
                  aria-hidden="true"
                  className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                />
              </a>
              <a
                href="#contact"
                className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-pill border border-line px-5 py-2.5 font-mono text-[0.66rem] font-medium uppercase tracking-[0.18em] text-foreground transition-[background-color,border-color] duration-200 hover:border-accent-soft/50 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft motion-safe:active:scale-[0.98] motion-reduce:transition-none"
              >
                Contact the Store
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-3.5 text-accent-soft transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
                />
              </a>
            </div>

            <p className="mt-5 text-xs leading-relaxed text-muted">
              Visit us in Kanti Nagar Extension, Seelampur, Shahdara, New Delhi.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
