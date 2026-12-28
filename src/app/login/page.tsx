import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { BrandMark } from "@/components/icons";
import { GuitarCard, ReactCard } from "@/components/skill-card";
import { site } from "@/lib/site";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const { mode } = await searchParams;
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[1fr_1.1fr]">
      <main className="flex flex-col px-6 py-8 lg:px-14">
        <Link href="/" className="inline-flex w-fit items-center gap-2.5 text-xl font-semibold tracking-tight">
          <BrandMark className="h-6 w-6 text-brand" />
          {site.name}
        </Link>
        <div className="rise mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
          <AuthForm initialMode={mode === "signup" ? "signup" : "login"} />
        </div>
      </main>
      <aside aria-hidden="true" className="stagger sticky top-0 hidden h-screen grid-cols-2 gap-5 bg-white p-10 lg:grid">
        <GuitarCard className="mb-32" />
        <ReactCard className="mt-32" />
      </aside>
    </div>
  );
}
