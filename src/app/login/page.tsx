import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { BrandMark, IconCheckCircle } from "@/components/icons";
import { site } from "@/lib/site";

const points = [
  "One student account—teach and learn any skill",
  "Two-way matches appear first on your Matches page",
  "Contact details stay hidden until a swap is accepted",
];

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const { mode } = await searchParams;

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-12">
      <aside className="hidden flex-col justify-between bg-slate-900 p-10 text-white lg:col-span-5 lg:flex xl:p-14">
        <Link href="/" className="inline-flex w-fit items-center gap-2.5 font-bold text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-white">
            <BrandMark className="h-5 w-5" />
          </span>
          <span className="text-lg">{site.name}</span>
        </Link>

        <div className="my-12 max-w-md">
          <h2 className="text-3xl font-bold leading-tight tracking-tight">{site.tagline}</h2>
          <p className="mt-4 text-base leading-relaxed text-slate-300">{site.description}</p>
          <ul className="mt-8 space-y-3">
            {points.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-sm font-medium text-slate-100">
                <IconCheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <Link href="/" className="text-sm font-semibold text-slate-300 underline underline-offset-4 hover:text-white">
          Back to homepage
        </Link>
      </aside>

      <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10 sm:px-6 lg:col-span-7">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Link href="/" className="inline-flex items-center gap-2 font-bold text-slate-900">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white">
                <BrandMark className="h-4.5 w-4.5" />
              </span>
              <span>{site.name}</span>
            </Link>
            <Link href="/" className="text-sm font-semibold text-slate-700 hover:text-slate-900">
              Home
            </Link>
          </div>
          <AuthForm initialMode={mode === "signup" ? "signup" : "login"} />
        </div>
      </main>
    </div>
  );
}
