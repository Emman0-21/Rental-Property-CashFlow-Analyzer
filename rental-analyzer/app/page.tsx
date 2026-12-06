import { Suspense } from "react";
import PropertyForm from "@/components/PropertyForm";
import UserMenu from "@/components/UserMenu";

export default function Home() {
  return (
    <main className="max-w-5xl mx-auto p-6">
      <header className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Rental Property Analyzer</h1>
        <Suspense
          fallback={<div className="text-sm text-gray-400">Loading…</div>}
        >
          <UserMenu />
        </Suspense>
      </header>
      <PropertyForm />
    </main>
  );
}
