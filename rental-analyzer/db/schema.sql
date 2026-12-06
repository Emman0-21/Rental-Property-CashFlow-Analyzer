DROP TABLE IF EXISTS properties;

CREATE TABLE properties (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    address TEXT NOT NULL,
    purchase_price NUMERIC(12,2) NOT NULL CHECK (purchase_price > 0),
    down_payment_percent NUMERIC(6,5) NOT NULL CHECK (down_payment_percent BETWEEN 0 AND 1),
    closing_costs NUMERIC(12,2) NOT NULL CHECK (closing_costs >= 0),
    interest_rate NUMERIC(6,5) NOT NULL CHECK (interest_rate >= 0),
    loan_term_years INTEGER NOT NULL CHECK (loan_term_years > 0),
    monthly_rent NUMERIC(12,2) NOT NULL CHECK (monthly_rent >= 0),
    vacancy_rate NUMERIC(6,5) NOT NULL CHECK (vacancy_rate BETWEEN 0 AND 1),
    annual_property_tax NUMERIC(12,2) NOT NULL CHECK (annual_property_tax >= 0),
    annual_insurance NUMERIC(12,2) NOT NULL CHECK (annual_insurance >= 0),
    annual_maintenance NUMERIC(12,2) NOT NULL CHECK (annual_maintenance >= 0),
    annual_property_management NUMERIC(12,2) NOT NULL CHECK (annual_property_management >= 0),
    annual_other_expenses NUMERIC(12,2) NOT NULL CHECK (annual_other_expenses >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX properties_user_id_idx ON properties(user_id);