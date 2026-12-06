import { Suspense } from "react";
import Link from "next/link";
import ComparisonView from "@/components/ComparisonView";

export default function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string | string[] }>;
}) {
  return (
    <main className="max-w-5xl mx-auto p-6">
      <header className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Compare Properties</h1>
        <Link href="/properties" className="text-sm underline">
          Back to My Properties
        </Link>
      </header>
      <Suspense
        fallback={<p className="text-sm text-gray-500">Loading comparison…</p>}
      >
        <ComparisonView searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
