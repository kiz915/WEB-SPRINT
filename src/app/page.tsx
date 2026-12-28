import Link from "next/link";
import { CampusForm } from "@/components/campus-form";
import { ContactDemo } from "@/components/contact-demo";
import { BrandMark, IconArrowRight } from "@/components/icons";
import { Navbar } from "@/components/navbar";
import { SwapPoster } from "@/components/swap-poster";
import { site } from "@/lib/site";

// Same weights as src/lib/match-score.ts.
const score = [
  { points: 50, label: "You can each teach the other", cls: "bg-brand text-white", grow: "50fr" },
  { points: 30, label: "They cover what you want to learn", cls: "bg-accent", grow: "30fr" },
  { points: 10, label: "You cover theirs", cls: "bg-slate-900 text-white", grow: "13fr" },
  { points: 10, label: "Endorsed by others", cls: "bg-slate-200", grow: "13fr" },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar siteName={site.name} />
      <main>
        <SwapPoster />

        <section className="section-container grid items-end gap-10 py-12 lg:grid-cols-[1fr_auto] lg:py-16">
          <p className="max-w-3xl text-2xl font-medium leading-snug tracking-tight text-balance lg:text-3xl">
            {site.name} finds the student on your campus who knows what you want to learn, and wants
            to learn what you know.
          </p>
          <div className="flex gap-3">
            <Link href="/login?mode=signup" className="btn px-8 py-5 text-lg">
              Find my swap
              <IconArrowRight className="h-5 w-5" />
            </Link>
            <Link href="/login" className="btn-outline px-8 py-5 text-lg">
              Log in
            </Link>
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-20 border-t-2 border-slate-900 py-20 lg:py-28">
          <div className="section-container">
            <h2 className="max-w-5xl text-5xl font-extrabold leading-none tracking-tighter text-balance lg:text-7xl">
              Every match gets a score out of 100
            </h2>
            <p className="mt-6 max-w-2xl text-xl leading-relaxed text-slate-600">
              Here is exactly what goes into it. If only one of you can teach, the first part drops
              from 50 to 20.
            </p>
            <ul
              className="mt-14 grid lg:h-80 lg:grid-cols-(--cols)"
              style={{ "--cols": score.map((s) => s.grow).join(" ") } as React.CSSProperties}
            >
              {score.map((s) => (
                <li key={s.label} className={`flex flex-col justify-between gap-6 p-6 ${s.cls}`}>
                  <span className="font-display text-6xl font-extrabold tracking-tighter lg:text-7xl">{s.points}</span>
                  <span className="max-w-56 text-lg font-semibold leading-tight">{s.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bg-slate-100 py-20 lg:py-28">
          <div className="section-container grid items-center gap-16 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <h2 className="text-5xl font-extrabold leading-none tracking-tighter text-balance lg:text-6xl">
                Nobody gets your number until you say yes
              </h2>
              <p className="mt-6 max-w-lg text-xl leading-relaxed text-slate-600">
                A request shows the skills and a message. Contact details unlock for both of you
                once it is accepted. Afterwards, endorse the skill you were taught.
              </p>
            </div>
            <ContactDemo />
          </div>
        </section>

        <section id="campus" className="scroll-mt-20 bg-slate-900 py-20 text-white lg:py-28">
          <div className="section-container grid gap-16 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <h2 className="text-5xl font-extrabold leading-none tracking-tighter text-balance lg:text-7xl">
                Know what your students want to learn
              </h2>
              <p className="mt-6 max-w-xl text-xl leading-relaxed text-slate-300">
                Students always use {site.name} for free. We plan to offer colleges a yearly
                subscription with a private campus network and reports on the skills students want
                but can&apos;t find a teacher for. We&apos;re looking for pilot campuses to shape it.
              </p>
            </div>
            <CampusForm />
          </div>
        </section>
      </main>
      <footer className="section-container flex items-center justify-between py-8 font-semibold">
        <span className="inline-flex items-center gap-2 text-lg font-bold">
          <BrandMark className="h-5 w-5" />
          {site.name}
        </span>
        <Link href="/login?mode=signup" className="underline underline-offset-4">Find my swap</Link>
      </footer>
    </div>
  );
}
