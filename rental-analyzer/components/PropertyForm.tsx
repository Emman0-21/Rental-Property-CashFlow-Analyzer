"use client";

import { useState } from "react";
import {
  analyzeProperty,
  PropertyInputs,
  PropertyResults,
} from "@/lib/calculations";
import { formatCurrency, formatPercent } from "@/lib/format";
import AmortizationChart from "./AmortizationChart";
import { validate } from "@/lib/validation";

const initialForm = {
  name: "",
  purchasePrice: "",
  downPaymentPercent: "",
  closingCosts: "",
  interestRate: "",
  loanTermYears: "",
  monthlyRent: "",
  vacancyRate: "",
  annualPropertyTax: "",
  annualInsurance: "",
  annualMaintenance: "",
  annualPropertyManagement: "",
  annualOtherExpenses: "",
};

type FormValues = typeof initialForm;

const fields: {
  name: keyof FormValues;
  label: string;
  type: string;
  placeholder: string;
}[] = [
  {
    name: "purchasePrice",
    label: "Purchase Price",
    type: "number",
    placeholder: "i.e. 250000",
  },
  {
    name: "downPaymentPercent",
    label: "Down Payment %",
    type: "number",
    placeholder: "i.e. 20",
  },
  {
    name: "closingCosts",
    label: "Closing Costs",
    type: "number",
    placeholder: "i.e. 7500",
  },
  {
    name: "interestRate",
    label: "Interest Rate %",
    type: "number",
    placeholder: "i.e. 7",
  },
  {
    name: "loanTermYears",
    label: "Loan Term (Years)",
    type: "number",
    placeholder: "i.e. 30",
  },
  {
    name: "monthlyRent",
    label: "Monthly Rent",
    type: "number",
    placeholder: "i.e. 2500",
  },
  {
    name: "vacancyRate",
    label: "Vacancy Rate %",
    type: "number",
    placeholder: "i.e. 5",
  },
  {
    name: "annualPropertyTax",
    label: "Annual Property Tax",
    type: "number",
    placeholder: "i.e. 4500",
  },
  {
    name: "annualInsurance",
    label: "Annual Insurance",
    type: "number",
    placeholder: "i.e. 1800",
  },
  {
    name: "annualMaintenance",
    label: "Annual Maintenance",
    type: "number",
    placeholder: "i.e. 2400",
  },
  {
    name: "annualPropertyManagement",
    label: "Annual Property Management",
    type: "number",
    placeholder: "i.e. 2400",
  },
  {
    name: "annualOtherExpenses",
    label: "Annual Other Expenses",
    type: "number",
    placeholder: "i.e. 0",
  },
];

function toPropertyInputs(form: FormValues): PropertyInputs {
  return {
    name: form.name,
    purchasePrice: Number(form.purchasePrice),
    downPaymentPercent: Number(form.downPaymentPercent) / 100,
    closingCosts: Number(form.closingCosts),
    interestRate: Number(form.interestRate) / 100,
    loanTermYears: Number(form.loanTermYears),
    monthlyRent: Number(form.monthlyRent),
    vacancyRate: Number(form.vacancyRate) / 100,
    annualPropertyTax: Number(form.annualPropertyTax),
    annualInsurance: Number(form.annualInsurance),
    annualMaintenance: Number(form.annualMaintenance),
    annualPropertyManagement: Number(form.annualPropertyManagement),
    annualOtherExpenses: Number(form.annualOtherExpenses),
  };
}

export default function PropertyForm() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [results, setResults] = useState<PropertyResults | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setResults(null);
    setSaveMessage(null);
  };

  async function handleLookup() {
    setLoading(true);
    setLookupError(null);

    try {
      const res = await fetch(
        `/api/lookup?address=${encodeURIComponent(form.name)}`,
      );

      if (!res.ok) {
        setLookupError(
          "Couldn't find data for that address. You can still enter values manually.",
        );
        return;
      }

      const data = await res.json();

      setForm((prev) => ({
        ...prev,
        purchasePrice:
          data.purchasePrice != null
            ? String(data.purchasePrice)
            : prev.purchasePrice,
        monthlyRent:
          data.monthlyRent != null
            ? String(data.monthlyRent)
            : prev.monthlyRent,
      }));
      setResults(null);
    } catch {
      setLookupError("Network error. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleCalculate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const allFilled = Object.values(form).every((v) => v.trim() !== "");
    if (!allFilled) {
      setFormError("Please fill in every field before calculating.");
      return;
    }

    const inputs = toPropertyInputs(form);
    const errors = validate(inputs);
    if (errors.length > 0) {
      setFormError(errors.join(" "));
      return;
    }

    setFormError(null);
    setResults(analyzeProperty(inputs));
  }

  async function handleSave() {
    setSaving(true);
    setSaveMessage(null);

    try {
      const res = await fetch("/api/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toPropertyInputs(form)),
      });

      if (!res.ok) {
        setSaveMessage(
          res.status === 401
            ? "Please sign in to save properties."
            : "Couldn't save this property. Please try again.",
        );
        return;
      }

      setSaveMessage("Saved!");
    } catch {
      setSaveMessage("Network error. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }
  const resultRows = results
    ? [
        {
          label: "Monthly Mortgage",
          value: formatCurrency(results.monthlyMortgage),
        },
        {
          label: "Total Cash Invested",
          value: formatCurrency(results.totalCashInvested),
        },
        { label: "NOI", value: formatCurrency(results.noi) },
        { label: "Cap Rate", value: formatPercent(results.capRate) },
        {
          label: "Annual Cash Flow",
          value: formatCurrency(results.annualCashFlow),
        },
        { label: "Cash on Cash", value: formatPercent(results.cashOnCash) },
        { label: "ROI", value: formatPercent(results.roi) },
      ]
    : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <form
        onSubmit={handleCalculate}
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        <div className="sm:col-span-2 flex flex-col gap-1 text-sm">
          <label htmlFor="address">Property Address</label>
          <div className="flex gap-2">
            <input
              id="address"
              className="border rounded px-3 py-2 flex-1"
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="123 Main St, Houston, TX 77002"
            />
            <button
              type="button"
              onClick={handleLookup}
              disabled={loading || !form.name}
              className="border rounded px-4 py-2 disabled:opacity-50"
            >
              {loading ? "Looking up…" : "Look up"}
            </button>
          </div>
          {lookupError && <p className="text-red-600">{lookupError}</p>}
        </div>

        {fields.map((field) => (
          <label key={field.name} className="flex flex-col gap-1 text-sm">
            {field.label}
            <input
              className="border rounded px-3 py-2"
              type={field.type}
              name={field.name}
              value={form[field.name]}
              onChange={handleChange}
              placeholder={field.placeholder}
            />
          </label>
        ))}

        {formError && (
          <p className="sm:col-span-2 text-sm text-red-600">{formError}</p>
        )}

        <button
          type="submit"
          className="sm:col-span-2 rounded px-4 py-2 bg-blue-600 text-white font-medium"
        >
          Calculate
        </button>
      </form>

      <section className="border rounded-lg p-6 flex flex-col gap-3 h-fit">
        <h2 className="text-lg font-semibold">Results</h2>
        {results ? (
          <>
            {resultRows.map((row) => (
              <div key={row.label} className="flex justify-between">
                <span>{row.label}</span>
                <span className="font-medium">{row.value}</span>
              </div>
            ))}

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="mt-2 rounded px-4 py-2 bg-green-600 text-white font-medium disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save Property"}
            </button>

            {saveMessage && <p className="text-sm">{saveMessage}</p>}
          </>
        ) : (
          <p className="text-sm text-gray-500">
            Enter the property details and click Calculate.
          </p>
        )}
      </section>

      {results && (
        <section className="lg:col-span-2">
          <AmortizationChart schedule={results.schedule} />
        </section>
      )}
    </div>
  );
}
