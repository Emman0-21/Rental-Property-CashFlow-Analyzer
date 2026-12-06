import { NextRequest, NextResponse } from "next/server";
import type { PropertyInputs } from "@/lib/calculations";
import { validate } from "@/lib/validation";
import { createProperty, listProperties } from "@/lib/db/properties";
import { auth } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  const body = await request.json();

  const inputs: PropertyInputs = {
    name: String(body.name ?? ""),
    purchasePrice: Number(body.purchasePrice),
    downPaymentPercent: Number(body.downPaymentPercent),
    closingCosts: Number(body.closingCosts),
    interestRate: Number(body.interestRate),
    loanTermYears: Number(body.loanTermYears),
    monthlyRent: Number(body.monthlyRent),
    vacancyRate: Number(body.vacancyRate),
    annualPropertyTax: Number(body.annualPropertyTax),
    annualInsurance: Number(body.annualInsurance),
    annualMaintenance: Number(body.annualMaintenance),
    annualPropertyManagement: Number(body.annualPropertyManagement),
    annualOtherExpenses: Number(body.annualOtherExpenses),
  };

  const errors = validate(inputs);
  if (errors.length > 0) {
    return NextResponse.json({ errors }, { status: 400 });
  }

  try {
    const property = await createProperty(session.user.id, inputs);
    return NextResponse.json(property, { status: 201 });
  } catch (error) {
    console.error("Failed to save property:", error);
    return NextResponse.json(
      { error: "Could not save property" },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  const properties = await listProperties(session.user.id);
  return NextResponse.json(properties);
}
