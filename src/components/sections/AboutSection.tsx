import { ArrowRight, ArrowUpRight } from "lucide-react";

import { MaskReveal } from "@/components/animations/MaskReveal";
import { Reveal } from "@/components/animations/Reveal";
import { siteConfig } from "@/data/site";

const ABOUT_PILLARS = [
  {
    label: "Showroom range",
    detail:
      "Samsung smartphones, televisions, laptops, audio, tablets, wearables and home appliances in one showroom.",
  },
  {
    label: "In-person help",
    detail:
      "Talk to our team about models, finishes, availability and what fits your space.",
  },
  {
    label: "Pricing on request",
    detail:
      "Ask the showroom for current pricing and any Samsung offers running at the time of your visit.",
  },
];

const SHOWROOM_FACTS = [
  { value: "Delhi", label: "Seelampur showroom" },
  { value: "Tue–Sun", label: "11:00 – 20:30" },
  { value: "Samsung", label: "Authorised brand showroom" },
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
                Your Samsung showroom in{" "}
                <span className="text-accent-text">Seelampur, Delhi</span>.
              </h2>
            </MaskReveal>
            <Reveal>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
                {siteConfig.brandName} is a {siteConfig.showroomLine} in
                Seelampur, Delhi, with Samsung smartphones, TVs, laptops,
                audio, tablets, appliances and wearables under one roof.
              </p>

              <dl className="mt-8 grid grid-cols-1 divide-y divide-line/70 border-y border-line/70 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                {SHOWROOM_FACTS.map((fact) => (
                  <div
                    key={fact.label}
                    className="flex flex-col py-4 sm:px-4 sm:first:pl-0 sm:last:pr-0"
                  >
                    <dt className="order-2 mt-1 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-muted">
                      {fact.label}
                    </dt>
                    <dd className="order-1 text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl">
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
              From choosing a Galaxy phone to fitting a Bespoke kitchen, our
              team helps you compare models, check availability and request
              pricing on the products you are considering.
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
