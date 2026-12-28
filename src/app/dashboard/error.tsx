"use client";

import Link from "next/link";
import { IconAlertCircle } from "@/components/icons";

export default function DashboardError() {
  return (
    <div role="alert" className="card mx-auto my-8 max-w-md border-red-300 bg-red-50 p-8 text-center">
      <IconAlertCircle className="mx-auto h-9 w-9 text-red-700" />
      <h1 className="mt-4 text-lg font-bold text-slate-900">
        We couldn&apos;t load this page
      </h1>
      <p className="mt-1.5 text-sm text-red-900">
        Check your connection and try again.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        <button type="button" className="btn" onClick={() => window.location.reload()}>
          Try again
        </button>
        <Link href="/dashboard" className="btn-outline">
          Dashboard
        </Link>
      </div>
    </div>
  );
}
