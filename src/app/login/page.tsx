import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { BrandMark } from "@/components/icons";
import { site } from "@/lib/site";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const { mode } = await searchParams;
  const word = "flex items-end p-10 font-display text-[9vw] font-extrabold leading-[0.85] tracking-[-0.055em]";
  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-[1.25fr_1fr]">
      <aside aria-hidden="true" className="sticky top-0 hidden h-screen grid-rows-2 lg:grid">
        <p className={`${word} bg-accent`}>Teach.</p>
        <p className={`${word} bg-brand text-white`}>Learn.</p>
      </aside>
      <main className="flex flex-col px-6 py-8 lg:px-14">
        <Link href="/" className="inline-flex w-fit items-center gap-2 text-xl font-bold">
          <BrandMark className="h-6 w-6" />
          {site.name}
        </Link>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
          <AuthForm initialMode={mode === "signup" ? "signup" : "login"} />
        </div>
      </main>
    </div>
  );
}
