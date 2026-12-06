"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import { yearlySummary, type AmortizationRow } from "@/lib/calculations";
import { formatCurrency } from "@/lib/format";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

type AmortizationChartProps = {
  schedule: AmortizationRow[];
};

export default function AmortizationChart({
  schedule,
}: AmortizationChartProps) {
  const years = yearlySummary(schedule);

  const data = {
    labels: years.map((y) => `Year ${y.year}`),
    datasets: [
      {
        label: "Principal",
        data: years.map((y) => y.principal),
        backgroundColor: "#2563eb",
      },
      {
        label: "Interest",
        data: years.map((y) => y.interest),
        backgroundColor: "#f59e0b",
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { position: "bottom" as const }, // move the legend below the chart
    },
    scales: {
      x: { stacked: true },
      y: {
        stacked: true,
        ticks: {
          callback: (value: number | string) => formatCurrency(Number(value)),
        }, // "$15,000.00" instead of "15000"
      },
    },
  };

  return <Bar data={data} options={options} />;
}
