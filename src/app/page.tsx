import Link from "next/link";
import { CampusForm } from "@/components/campus-form";
import { BrandMark, IconArrowRight } from "@/components/icons";
import { Navbar } from "@/components/navbar";
import { SwapArt } from "@/components/swap-art";
import { site } from "@/lib/site";

const steps = [
  {
    title: "List your skills",
    text: "Choose what you can teach and what you want to learn.",
  },
  {
    title: "See who fits",
    text: "Every match has a score and the reason behind it. Two-way matches come first.",
  },
  {
    title: "Ask for a swap",
    text: "Send a short message. Your contact details stay hidden until the other student accepts.",
  },
  {
    title: "Meet, learn, endorse",
    text: "Mark the swap complete and endorse the skill your partner taught you.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      <Navbar siteName={site.name} />

      <main>
        <section className="section-container grid items-center gap-12 pb-20 pt-10 sm:pt-16 lg:grid-cols-[1.1fr_1fr] lg:pb-28">
          <div>
            <h1 className="text-5xl font-extrabold leading-[0.98] tracking-tighter text-balance sm:text-7xl">
              {site.tagline}
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-600">
              {site.name} pairs you with a student who has the skill you want and wants the skill
              you have. No fees, just time.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/login?mode=signup" className="btn px-6 py-3.5 text-base">
                Create your account
                <IconArrowRight className="h-5 w-5" />
              </Link>
              <Link href="/login" className="btn-outline px-6 py-3.5 text-base">
                Log in
              </Link>
            </div>
          </div>
          <SwapArt />
        </section>

        <section id="why" className="scroll-mt-20 bg-accent py-16 sm:py-24">
          <div className="section-container">
            <p className="max-w-4xl font-display text-3xl font-bold leading-tight tracking-tight text-balance sm:text-5xl">
              The person who can teach you is probably one classroom away. You just don&apos;t know
              who they are yet.
            </p>
          </div>
        </section>

        <section id="how-it-works" className="section-container scroll-mt-20 py-20 sm:py-28">
          <h2 className="text-4xl font-extrabold tracking-tighter sm:text-5xl">How a swap works</h2>
          <ol className="mt-10 border-t border-slate-300">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="grid gap-x-8 gap-y-1 border-b border-slate-300 py-6 sm:grid-cols-[4rem_1fr_1.2fr] sm:items-baseline"
              >
                <span className="font-display text-2xl font-bold text-learn">{index + 1}</span>
                <h3 className="font-display text-2xl font-bold tracking-tight">{step.title}</h3>
                <p className="leading-relaxed text-slate-600">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="campus" className="scroll-mt-20 bg-brand py-20 text-white sm:py-28">
          <div className="section-container grid gap-12 lg:grid-cols-2">
            <div>
              <h2 className="text-4xl font-extrabold tracking-tighter text-balance sm:text-5xl">
                Bring {site.name} to your campus
              </h2>
              <p className="mt-5 max-w-lg text-lg leading-relaxed text-brand-muted">
                Students always use {site.name} for free. We plan to offer colleges a yearly
                subscription, and we&apos;re looking for pilot campuses to shape it.
              </p>
              <dl className="mt-10 max-w-lg space-y-6">
                <div>
                  <dt className="font-display text-xl font-bold">A private campus network</dt>
                  <dd className="mt-1 text-brand-muted">Swaps and posts kept to your own students.</dd>
                </div>
                <div>
                  <dt className="font-display text-xl font-bold">Skill demand reports</dt>
                  <dd className="mt-1 text-brand-muted">
                    What students want to learn but can&apos;t find a teacher for, so you know which
                    workshops to run.
                  </dd>
                </div>
              </dl>
            </div>
            <CampusForm />
          </div>
        </section>
      </main>

      <footer className="section-container flex flex-wrap items-center justify-between gap-4 py-8">
        <span className="inline-flex items-center gap-2 font-display text-lg font-bold">
          <BrandMark className="h-5 w-5 text-brand" />
          {site.name}
        </span>
        <Link href="/login?mode=signup" className="text-sm font-semibold underline underline-offset-4">
          Create your account
        </Link>
      </footer>
    </div>
  );
}
