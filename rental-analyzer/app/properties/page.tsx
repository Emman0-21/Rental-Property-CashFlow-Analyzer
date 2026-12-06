import { Suspense } from "react";
import Link from "next/link";
import SavedPropertiesList from "@/components/SavedPropertiesList";

export default function PropertiesPage() {
  return (
    <main className="max-w-5xl mx-auto p-6">
      <header className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">My Properties</h1>
        <Link href="/" className="text-sm underline">
          Analyze a new property
        </Link>
      </header>
      <Suspense
        fallback={
          <p className="text-sm text-gray-500">Loading your properties…</p>
        }
      >
        <SavedPropertiesList />
      </Suspense>
    </main>
  );
}
