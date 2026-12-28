import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { BrandMark } from "@/components/icons";
import { SwapArt } from "@/components/swap-art";
import { site } from "@/lib/site";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const { mode } = await searchParams;

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2">
      <main className="flex flex-col px-4 py-6 sm:px-10">
        <Link href="/" className="inline-flex w-fit items-center gap-2 font-display text-xl font-bold">
          <BrandMark className="h-6 w-6 text-brand" />
          {site.name}
        </Link>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
          <AuthForm initialMode={mode === "signup" ? "signup" : "login"} />
        </div>
      </main>
      <aside className="hidden flex-col justify-center gap-12 border-l border-slate-200 p-12 lg:flex xl:p-16">
        <SwapArt />
        <p className="font-display text-3xl font-bold tracking-tight text-balance">{site.tagline}</p>
      </aside>
    </div>
  );
}
