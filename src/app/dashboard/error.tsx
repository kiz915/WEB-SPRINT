"use client";

export default function DashboardError() {
  return (
    <div className="card">
      <p>We couldn&apos;t load this page.</p>
      <button className="btn mt-4" onClick={() => window.location.reload()}>Try again</button>
    </div>
  );
}
