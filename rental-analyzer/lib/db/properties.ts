import { pool } from "@/lib/db";
import type { PropertyInputs } from "@/lib/calculations";

export type SavedProperty = PropertyInputs & {
  id: number;
  createdAt: Date;
  updatedAt: Date;
};

// What a row looks like coming out of PostgreSQL via pg.
// NUMERIC columns arrive as strings; INTEGER as numbers; TIMESTAMPTZ as Dates.
type PropertyRow = {
  id: number;
  address: string;
  purchase_price: string;
  down_payment_percent: string;
  closing_costs: string;
  interest_rate: string;
  loan_term_years: number;
  monthly_rent: string;
  vacancy_rate: string;
  annual_property_tax: string;
  annual_insurance: string;
  annual_maintenance: string;
  annual_property_management: string;
  annual_other_expenses: string;
  created_at: Date;
  updated_at: Date;
};

function toSavedProperty(row: PropertyRow): SavedProperty {
  return {
    id: row.id,
    name: row.address,
    purchasePrice: Number(row.purchase_price),
    downPaymentPercent: Number(row.down_payment_percent),
    closingCosts: Number(row.closing_costs),
    interestRate: Number(row.interest_rate),
    loanTermYears: row.loan_term_years,
    monthlyRent: Number(row.monthly_rent),
    vacancyRate: Number(row.vacancy_rate),
    annualPropertyTax: Number(row.annual_property_tax),
    annualInsurance: Number(row.annual_insurance),
    annualMaintenance: Number(row.annual_maintenance),
    annualPropertyManagement: Number(row.annual_property_management),
    annualOtherExpenses: Number(row.annual_other_expenses),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function createProperty(
  userId: string,
  inputs: PropertyInputs,
): Promise<SavedProperty> {
  const result = await pool.query<PropertyRow>(
    `INSERT INTO properties (
      user_id, address, purchase_price, down_payment_percent, closing_costs, interest_rate,
      loan_term_years, monthly_rent, vacancy_rate, annual_property_tax,
      annual_insurance, annual_maintenance, annual_property_management, annual_other_expenses
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
    RETURNING *`,
    [
      userId,
      inputs.name,
      inputs.purchasePrice,
      inputs.downPaymentPercent,
      inputs.closingCosts,
      inputs.interestRate,
      inputs.loanTermYears,
      inputs.monthlyRent,
      inputs.vacancyRate,
      inputs.annualPropertyTax,
      inputs.annualInsurance,
      inputs.annualMaintenance,
      inputs.annualPropertyManagement,
      inputs.annualOtherExpenses,
    ],
  );
  return toSavedProperty(result.rows[0]);
}

export async function listProperties(userId: string): Promise<SavedProperty[]> {
  const result = await pool.query<PropertyRow>(
    "SELECT * FROM properties WHERE user_id = $1 ORDER BY created_at DESC",
    [userId],
  );
  return result.rows.map(toSavedProperty);
}

export async function getProperty(
  id: number,
  userId: string,
): Promise<SavedProperty | null> {
  const result = await pool.query<PropertyRow>(
    "SELECT * FROM properties WHERE id = $1 AND user_id = $2",
    [id, userId],
  );
  return result.rows[0] ? toSavedProperty(result.rows[0]) : null;
}

export async function deleteProperty(
  id: number,
  userId: string,
): Promise<boolean> {
  const result = await pool.query(
    "DELETE FROM properties WHERE id = $1 AND user_id = $2",
    [id, userId],
  );
  return (result.rowCount ?? 0) > 0;
}

export async function getPropertiesByIds(
  ids: number[],
  userId: string,
): Promise<SavedProperty[]> {
  const result = await pool.query<PropertyRow>(
    "SELECT * FROM properties WHERE id = ANY($1) AND user_id = $2 ORDER BY created_at DESC",
    [ids, userId],
  );
  return result.rows.map(toSavedProperty);
}
