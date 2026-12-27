import Link from "next/link";
import { site } from "@/lib/site";

const features = [
  { title: "Core flow", text: "Describe the main thing a user can do." },
  { title: "Live dashboard", text: "Describe the insight people get from the data." },
  { title: "Wow feature", text: "Describe the feature judges will remember." },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-4">
      <header className="flex items-center justify-between py-5">
        <span className="text-lg font-bold">{site.name}</span>
        <Link href="/login" className="btn-outline">Log in</Link>
      </header>
      <main>
        <section className="py-16 sm:py-24">
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">{site.tagline}</h1>
          <p className="mt-5 max-w-xl text-lg text-slate-600">{site.description}</p>
          <Link href="/login?mode=signup" className="btn mt-8">Get started</Link>
        </section>
        <section className="grid gap-4 pb-16 sm:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="card">
              <h2 className="font-semibold">{f.title}</h2>
              <p className="mt-1 text-slate-600">{f.text}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
