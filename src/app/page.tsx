import { ArrowRight, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

const featureCards = [
  {
    title: "Scalable architecture",
    description:
      "Modular feature folders, typed contracts, and a clean service boundary ready for growth.",
    icon: Sparkles,
  },
  {
    title: "API-first client",
    description:
      "Axios with token refresh and error handling, built for secure customer-facing workflows.",
    icon: Zap,
  },
  {
    title: "Data-driven UX",
    description:
      "React Query provider and cache-aware state for fast, resilient user experiences.",
    icon: ShieldCheck,
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100 sm:px-10 lg:px-20">
      <section className="mx-auto flex max-w-7xl flex-col gap-12 pb-16">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div className="space-y-6">
            <p className="inline-flex items-center rounded-full bg-slate-800 px-4 py-2 text-sm font-semibold uppercase tracking-[0.2em] text-sky-300">
              Foundation ready
            </p>
            <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl">
              Enterprise-grade Next.js foundation for customer-facing applications.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-slate-300">
              Launch with a strictly typed architecture, Tailwind-powered UI utilities, and data fetching wired for scale.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <Button className="inline-flex items-center" variant="primary">
                Explore the stack
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <a
                href="https://nextjs.org/docs"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center rounded-full border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
              >
                Next.js docs
              </a>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800/80 bg-slate-900/80 p-8 shadow-xl shadow-slate-950/30 backdrop-blur-lg">
            <p className="text-sm uppercase tracking-[0.24em] text-sky-300">Ready for the next phase</p>
            <h2 className="mt-5 text-3xl font-semibold text-white">Build faster with a deliberate layout.</h2>
            <p className="mt-4 text-slate-400">
              This starter scaffold is optimized for UIs that need performance, mobile responsiveness, and maintainable feature boundaries.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl bg-slate-950/90 p-5">
                <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Core stack</p>
                <ul className="mt-4 space-y-3 text-slate-300">
                  <li>Next.js App Router</li>
                  <li>TypeScript strict mode</li>
                  <li>Tailwind CSS + clsx</li>
                </ul>
              </div>
              <div className="rounded-3xl bg-slate-950/90 p-5">
                <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Built for growth</p>
                <ul className="mt-4 space-y-3 text-slate-300">
                  <li>React Query provider</li>
                  <li>Axios auth interceptors</li>
                  <li>Modular feature structure</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl space-y-10">
        <div className="rounded-3xl bg-slate-900/80 p-8 ring-1 ring-slate-700/50 sm:p-10">
          <h2 className="text-2xl font-semibold text-white">Foundation highlights</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {featureCards.map((feature) => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.title}
                  className="rounded-3xl border border-slate-800/80 bg-slate-950/90 p-6 transition hover:border-sky-500/50 hover:bg-slate-900"
                >
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-300">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 text-xl font-semibold text-white">{feature.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-400">{feature.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
