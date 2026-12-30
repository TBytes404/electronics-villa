import { ArrowDown } from "lucide-react";

export function Hero() {
  return (
    <section
      id="home"
      className="scroll-mt-24 pb-8 pt-12 sm:pb-10 sm:pt-16 lg:pb-12 lg:pt-20"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-10">
        <h1 className="max-w-5xl text-balance text-[clamp(2.2rem,6.4vw,4.75rem)] font-bold leading-[1.02] tracking-[-0.05em] text-foreground">
          Store.{" "}
          <span className="block font-semibold italic text-neutral-400 sm:inline">
            Find your SAMSUNG.
          </span>
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
          Powering Your Digital Life. Choose the model that fits your
          lifestyle.
        </p>
        <a
          href="#products"
          className="group mt-7 inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Explore Products
          <ArrowDown
            className="size-4 transition-transform duration-200 group-hover:translate-y-0.5 motion-reduce:transform-none motion-reduce:transition-none"
            aria-hidden="true"
          />
        </a>
      </div>
    </section>
  );
}
