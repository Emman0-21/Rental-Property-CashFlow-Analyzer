import { headers } from "next/headers";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { getPropertiesByIds } from "@/lib/db/properties";
import { analyzeProperty, type PropertyResults } from "@/lib/calculations";
import { formatCurrency, formatPercent } from "@/lib/format";
import type { SavedProperty } from "@/lib/db/properties";

type Metric = {
  label: string;
  get: (p: SavedProperty, r: PropertyResults) => number;
  format: (n: number) => string;
  higherIsBetter: boolean;
};

const metrics: Metric[] = [
  {
    label: "Purchase Price",
    get: (p) => p.purchasePrice,
    format: formatCurrency,
    higherIsBetter: false,
  },
  {
    label: "Monthly Rent",
    get: (p) => p.monthlyRent,
    format: formatCurrency,
    higherIsBetter: true,
  },
  {
    label: "Total Cash Invested",
    get: (_, r) => r.totalCashInvested,
    format: formatCurrency,
    higherIsBetter: false,
  },
  {
    label: "Monthly Mortgage",
    get: (_, r) => r.monthlyMortgage,
    format: formatCurrency,
    higherIsBetter: false,
  },
  {
    label: "NOI",
    get: (_, r) => r.noi,
    format: formatCurrency,
    higherIsBetter: true,
  },
  {
    label: "Cap Rate",
    get: (_, r) => r.capRate,
    format: formatPercent,
    higherIsBetter: true,
  },
  {
    label: "Annual Cash Flow",
    get: (_, r) => r.annualCashFlow,
    format: formatCurrency,
    higherIsBetter: true,
  },
  {
    label: "Cash on Cash",
    get: (_, r) => r.cashOnCash,
    format: formatPercent,
    higherIsBetter: true,
  },
  {
    label: "ROI",
    get: (_, r) => r.roi,
    format: formatPercent,
    higherIsBetter: true,
  },
];

export default async function ComparisonView({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string | string[] }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return (
      <p className="text-sm">
        <Link href="/sign-in" className="underline">
          Sign in
        </Link>{" "}
        to compare properties.
      </p>
    );
  }

  const { ids } = await searchParams;
  const idList = (Array.isArray(ids) ? ids : ids ? [ids] : [])
    .map(Number)
    .filter(Number.isInteger);

  if (idList.length < 2 || idList.length > 3) {
    return (
      <p className="text-sm">
        Select 2 or 3 properties to compare.{" "}
        <Link href="/properties" className="underline">
          Go back
        </Link>
      </p>
    );
  }

  const properties = await getPropertiesByIds(idList, session.user.id);
  if (properties.length < 2) {
    return <p className="text-sm">Those properties couldn&apos;t be found.</p>;
  }

  const analyzed = properties.map((p) => ({
    property: p,
    results: analyzeProperty(p),
  }));

  return (
    <div className="overflow-x-auto border rounded-lg">
      <table className="w-full text-sm">
        <thead className="bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-gray-100">
          <tr>
            <th className="p-3 text-left">Metric</th>
            {analyzed.map(({ property }) => (
              <th key={property.id} className="p-3 text-right">
                {property.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {metrics.map((metric) => {
            const values = analyzed.map(({ property, results }) =>
              metric.get(property, results),
            );
            const best = metric.higherIsBetter
              ? Math.max(...values)
              : Math.min(...values);

            return (
              <tr key={metric.label} className="border-t">
                <td className="p-3">{metric.label}</td>
                {values.map((value, i) => (
                  <td
                    key={analyzed[i].property.id}
                    className={`p-3 text-right ${
                      value === best
                        ? "font-semibold text-green-600 dark:text-green-400"
                        : ""
                    }`}
                  >
                    {metric.format(value)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
