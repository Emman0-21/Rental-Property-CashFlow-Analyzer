import { headers } from "next/headers";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { listProperties, type SavedProperty } from "@/lib/db/properties";
import { analyzeProperty, type PropertyResults } from "@/lib/calculations";
import { formatCurrency, formatPercent } from "@/lib/format";
import DeletePropertyButton from "@/components/DeletePropertyButton";

const columns: {
  label: string;
  value: (p: SavedProperty, r: PropertyResults) => string;
}[] = [
  { label: "Price", value: (p) => formatCurrency(p.purchasePrice) },
  { label: "Rent / mo", value: (p) => formatCurrency(p.monthlyRent) },
  {
    label: "Cash Flow / yr",
    value: (_, r) => formatCurrency(r.annualCashFlow),
  },
  { label: "Cap Rate", value: (_, r) => formatPercent(r.capRate) },
  { label: "Cash on Cash", value: (_, r) => formatPercent(r.cashOnCash) },
  { label: "ROI", value: (_, r) => formatPercent(r.roi) },
];

export default async function SavedPropertiesList() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    return (
      <p className="text-sm">
        <Link href="/sign-in" className="underline">
          Sign in
        </Link>{" "}
        to see your saved properties.
      </p>
    );
  }

  const properties = await listProperties(session.user.id);

  if (properties.length === 0) {
    return (
      <p className="text-sm text-gray-500 dark:text-gray-400">
        You haven&apos;t saved any properties yet.{" "}
        <Link href="/" className="underline">
          Analyze one
        </Link>{" "}
        to get started.
      </p>
    );
  }

  return (
    <form method="GET" action="/compare" className="flex flex-col gap-4">
      <div className="overflow-x-auto border rounded-lg">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-gray-100 text-left">
            <tr>
              <th className="p-3"></th>
              <th className="p-3">Address</th>
              {columns.map((col) => (
                <th key={col.label} className="p-3 text-right">
                  {col.label}
                </th>
              ))}
              <th className="p-3 text-right">Saved</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {properties.map((p) => {
              const results = analyzeProperty(p);
              return (
                <tr key={p.id} className="border-t">
                  <td className="p-3">
                    <input
                      type="checkbox"
                      name="ids"
                      value={p.id}
                      aria-label={`Select ${p.name}`}
                    />
                  </td>
                  <td className="p-3">{p.name}</td>
                  {columns.map((col) => (
                    <td key={col.label} className="p-3 text-right">
                      {col.value(p, results)}
                    </td>
                  ))}
                  <td className="p-3 text-right">
                    {p.createdAt.toLocaleDateString("en-US")}
                  </td>
                  <td className="p-3 text-right">
                    <DeletePropertyButton id={p.id} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <button
        type="submit"
        className="self-start rounded px-4 py-2 bg-blue-600 text-white font-medium"
      >
        Compare selected
      </button>
    </form>
  );
}
