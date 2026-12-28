import Link from "next/link";
import { CampusForm } from "@/components/campus-form";
import { ContactDemo } from "@/components/contact-demo";
import { BrandMark, IconArrowRight } from "@/components/icons";
import { Navbar } from "@/components/navbar";
import { GuitarCard, ReactCard } from "@/components/skill-card";
import { site } from "@/lib/site";

// Same weights as src/lib/match-score.ts.
const score = [
  { points: 50, label: "You can each teach the other", bar: "bg-brand" },
  { points: 30, label: "They cover what you want to learn", bar: "bg-learn" },
  { points: 10, label: "You cover what they want to learn", bar: "bg-slate-400" },
  { points: 10, label: "Other students have endorsed them", bar: "bg-slate-400" },
];

const storyLine = "story-line text-6xl font-medium tracking-tight";

export default function Home() {
  return (
    <div className="min-h-screen">
      <div className="fixed inset-x-0 top-0 z-40">
        <Navbar siteName={site.name} />
      </div>
      <main>
        <section className="story" aria-label="How a swap works">
          <div className="story-pin px-6 pt-28 lg:px-0">
            <div className="story-hero px-6 text-center">
              <h1 className="rise mx-auto max-w-5xl text-5xl font-medium leading-[1.02] tracking-[-0.035em] text-balance lg:text-8xl">
                {site.tagline}
              </h1>
              <p className="rise mx-auto mt-6 max-w-xl text-xl leading-relaxed text-slate-600">
                Meet the student on your campus who has the skill you want, and wants the one you have.
              </p>
              <Link href="/login?mode=signup" className="rise btn mt-8 px-8 py-4 text-lg">
                Find my swap
                <IconArrowRight className="h-5 w-5" />
              </Link>
            </div>
            <p className={`${storyLine} story-line-1`}>You know guitar. They know React.</p>
            <p className={`${storyLine} story-line-2`}>So you trade an hour each.</p>
            <p className={`${storyLine} story-line-3`}>Now you both know something new.</p>
            <GuitarCard className="story-card story-card-a" />
            <ReactCard className="story-card story-card-b" />
            <p className="story-who story-who-a hidden text-center text-lg text-slate-600 lg:block">You</p>
            <p className="story-who story-who-b hidden text-center text-lg text-slate-600 lg:block">
              A student you haven&apos;t met yet
            </p>
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-16 bg-white py-24 lg:py-36">
          <div className="section-container grid gap-16 lg:grid-cols-[1fr_1.4fr]">
            <div className="lg:sticky lg:top-36 lg:self-start">
              <h2 className="text-5xl font-medium leading-[1.05] tracking-tight text-balance lg:text-6xl">
                Matches are scored, and you can see why
              </h2>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-slate-600">
                Each match is marked out of 100. If only one of you can teach, the first part counts
                for 20 instead of 50.
              </p>
            </div>
            <ul className="space-y-14">
              {score.map((s) => (
                <li key={s.label}>
                  <div className="flex items-baseline justify-between gap-6">
                    <span className="text-2xl font-medium tracking-tight">{s.label}</span>
                    <span className="text-5xl font-medium tabular-nums tracking-tight">{s.points}</span>
                  </div>
                  <div className="mt-5 h-3 rounded-full bg-slate-100">
                    <div className={`grow-scroll h-full rounded-full ${s.bar}`} style={{ width: `${s.points}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="py-24 lg:py-36">
          <div className="section-container grid items-center gap-16 lg:grid-cols-2">
            <div>
              <h2 className="text-5xl font-medium leading-[1.05] tracking-tight text-balance lg:text-6xl">
                <span className="read-in box-decoration-clone">Your number stays private until you say yes</span>
              </h2>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-slate-600">
                A request shows the skills and a message. Contact details unlock for both of you once
                it&apos;s accepted. Afterwards, you can endorse the skill you were taught.
              </p>
            </div>
            <ContactDemo />
          </div>
        </section>

        <section id="campus" className="open-panel scroll-mt-10 bg-brand py-24 text-white lg:py-36">
          <div className="section-container grid gap-16 lg:grid-cols-[1.2fr_1fr] lg:px-28">
            <div>
              <h2 className="text-5xl font-medium leading-[1.05] tracking-tight text-balance lg:text-6xl">
                See what your students want to learn
              </h2>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-brand-soft">
                Students always use {site.name} for free. We plan to offer colleges a yearly
                subscription with a private campus network and reports on the skills students want but
                can&apos;t find a teacher for. We&apos;re looking for pilot campuses to shape it.
              </p>
            </div>
            <CampusForm />
          </div>
        </section>
      </main>
      <footer className="section-container flex items-center justify-between py-10">
        <span className="inline-flex items-center gap-2 text-lg font-semibold">
          <BrandMark className="h-5 w-5 text-brand" />
          {site.name}
        </span>
        <Link href="/login?mode=signup" className="font-medium underline underline-offset-4">Find my swap</Link>
      </footer>
    </div>
  );
}
