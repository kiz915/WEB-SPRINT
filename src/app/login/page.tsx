import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { site } from "@/lib/site";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const { mode } = await searchParams;
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-4 py-10">
      <Link href="/" className="mb-6 text-lg font-bold">{site.name}</Link>
      <AuthForm initialMode={mode === "signup" ? "signup" : "login"} />
    </main>
  );
}
