import Link from "next/link";
import {
  BrandMark,
  IconArrowRight,
  IconCheckCircle,
  IconShield,
  IconUsers,
} from "@/components/icons";
import { Navbar } from "@/components/navbar";
import { site } from "@/lib/site";

const steps = [
  {
    number: "1",
    title: "List your skills",
    text: "Pick the skills you can teach and the skills you want to learn from the campus skill list.",
  },
  {
    number: "2",
    title: "Find your matches",
    text: "See real students who teach what you want or want what you teach. Two-way matches appear first.",
  },
  {
    number: "3",
    title: "Request a swap",
    text: "Send a short message and your contact detail. Contact info stays private until accepted.",
  },
  {
    number: "4",
    title: "Complete and endorse",
    text: "Once you swap, mark it complete and endorse the skill your partner taught you.",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar siteName={site.name} />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b-2 border-slate-200 bg-white py-16 sm:py-24">
          <div className="section-container max-w-4xl">
            <p className="inline-block rounded-full border-2 border-brand-muted bg-brand-soft px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-brand-dark">
              Campus skill exchange
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-6xl">
              {site.tagline}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-700 sm:text-xl">
              {site.description}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/login?mode=signup" className="btn px-6 py-3 text-base">
                Create free account
                <IconArrowRight className="h-5 w-5" />
              </Link>
              <Link href="/login" className="btn-outline px-6 py-3 text-base">
                Log in
              </Link>
            </div>
          </div>
        </section>

        {/* Problem */}
        <section id="problem" className="scroll-mt-20 py-16 sm:py-20">
          <div className="section-container grid gap-6 md:grid-cols-2">
            <div className="card border-slate-300 bg-white p-6 sm:p-8">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-amber-50 text-amber-800 border border-amber-300">
                <IconUsers className="h-5 w-5" />
              </span>
              <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
                The problem on campus
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-700">
                One student wants to learn React but can&apos;t afford another paid course. In the
                next classroom, another student already knows React and wants to learn guitar. They
                never find each other.
              </p>
            </div>
            <div className="card border-brand-muted bg-brand-soft p-6 sm:p-8">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand text-white">
                <IconShield className="h-5 w-5" />
              </span>
              <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
                How {site.name} solves it
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-800">
                List what you teach and what you want to learn. {site.name} automatically finds
                mutual matches, keeps contact details private until both students agree, and lets
                you endorse each other once a swap is complete.
              </p>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="scroll-mt-20 border-y-2 border-slate-200 bg-white py-16 sm:py-20"
        >
          <div className="section-container">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">How it works</h2>
            <p className="mt-2 max-w-2xl text-base text-slate-700">
              Start swapping skills with classmates in four simple steps.
            </p>
            <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step) => (
                <li key={step.number} className="card flex flex-col bg-slate-50">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-sm font-bold text-white">
                    {step.number}
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Guarantees & CTA */}
        <section className="py-16 sm:py-20">
          <div className="section-container">
            <div className="card border-slate-900 bg-slate-900 p-8 text-white sm:p-12">
              <h2 className="max-w-2xl text-2xl font-bold tracking-tight sm:text-4xl">
                Ready to trade skills with fellow students?
              </h2>
              <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-slate-200">
                <li className="inline-flex items-center gap-2">
                  <IconCheckCircle className="h-4 w-4 text-emerald-400" />
                  Contact details shared only after accept
                </li>
                <li className="inline-flex items-center gap-2">
                  <IconCheckCircle className="h-4 w-4 text-emerald-400" />
                  Two-way matches prioritized first
                </li>
                <li className="inline-flex items-center gap-2">
                  <IconCheckCircle className="h-4 w-4 text-emerald-400" />
                  Free campus peer learning
                </li>
              </ul>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/login?mode=signup"
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-base font-bold text-slate-900 hover:bg-slate-100"
                >
                  Sign up and pick skills
                  <IconArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex cursor-pointer items-center justify-center rounded-lg border-2 border-slate-600 px-6 py-3 text-base font-semibold text-white hover:bg-slate-800"
                >
                  I already have an account
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-slate-200 bg-white py-6">
        <div className="section-container flex flex-wrap items-center justify-between gap-4 text-sm text-slate-700">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand text-white">
              <BrandMark className="h-4 w-4" />
            </span>
            <span>{site.name}</span>
          </div>
          <p className="font-medium text-slate-600">Social Networking + Skill Development</p>
        </div>
      </footer>
    </div>
  );
}
