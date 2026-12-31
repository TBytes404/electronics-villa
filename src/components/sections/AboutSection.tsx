import { ArrowRight, ArrowUpRight } from "lucide-react";

import { MaskReveal } from "@/components/animations/MaskReveal";
import { Reveal } from "@/components/animations/Reveal";
import { PRODUCT_CATEGORY_IDS } from "@/data/categories";
import { products } from "@/data/products";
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

const SHOWROOM_FACTS = [
  { value: String(products.length), label: "Samsung products" },
  { value: String(PRODUCT_CATEGORY_IDS.length), label: "Categories" },
  { value: "100%", label: "Authorised Samsung" },
];

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="section-anchor border-b border-line/60 bg-background pt-16 pb-20 sm:pt-20 lg:pt-24 lg:pb-28"
    >
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <MaskReveal>
              <p className="eyebrow">
                <span aria-hidden="true" className="h-px w-6 bg-line" />
                06 / About
              </p>
            </MaskReveal>
            <MaskReveal className="mt-5">
              <h2
                id="about-heading"
                className="max-w-xl text-balance text-section font-semibold text-foreground"
              >
                Your Samsung showroom in the heart of{" "}
                <span className="text-accent-text">Delhi</span>.
              </h2>
            </MaskReveal>
            <Reveal>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
                {siteConfig.brandName} is a {siteConfig.showroomLine} in
                Seelampur, Delhi, bringing the latest Galaxy smartphones, TVs,
                laptops, appliances and wearables together in one place.
              </p>

              <dl className="mt-8 grid grid-cols-3 gap-px border border-line/70 bg-line/60">
                {SHOWROOM_FACTS.map((fact) => (
                  <div
                    key={fact.label}
                    className="flex flex-col bg-background px-4 py-4"
                  >
                    <dt className="order-2 mt-1 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-muted">
                      {fact.label}
                    </dt>
                    <dd className="order-1 text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-3xl">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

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
                  <span className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.18em] text-accent-text">
                    {pillar.label}
                  </span>
                  <span className="text-sm leading-relaxed text-muted">
                    {pillar.detail}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#products" className="btn btn-solid group">
                Browse products
                <ArrowRight
                  aria-hidden="true"
                  className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                />
              </a>
              <a href="#contact" className="btn btn-outline group">
                Contact the store
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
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
