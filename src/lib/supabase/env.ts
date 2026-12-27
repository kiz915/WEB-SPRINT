// Must be read as full literals so Next.js can inline them in the browser bundle.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  throw new Error("Missing Supabase variables. Copy .env.example to .env.local and restart.");
}

export const supabaseUrl: string = url;
export const supabaseKey: string = key;
