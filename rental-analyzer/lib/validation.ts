import { PropertyInputs } from "./calculations";

export function validate(inputs: PropertyInputs): string[] {
  const errors: string[] = [];

  if (inputs.purchasePrice <= 0) {
    errors.push("Purchase price must be greater than 0.");
  }

  // add the rest of the rules here
  if (inputs.loanTermYears <= 0) {
    errors.push("Loan term must be greater than 0.");
  }

  if (inputs.monthlyRent < 0) {
    errors.push("Rent must be $0 or more.");
  }

  if (inputs.downPaymentPercent < 0 || inputs.downPaymentPercent > 1) {
    errors.push("Down payment must be between 0% and 100%.");
  }

  if (inputs.vacancyRate < 0 || inputs.vacancyRate > 1) {
    errors.push("Vacancy rate must be between 0% and 100%.");
  }

  if (inputs.interestRate < 0) {
    errors.push("Interest rate must be 0% or more.");
  }

  if (inputs.closingCosts < 0) {
    errors.push("Closing costs must be $0 or more.");
  }

  const expenses = [
    { label: "Property tax", value: inputs.annualPropertyTax },
    { label: "Insurance", value: inputs.annualInsurance },
    { label: "Maintenance", value: inputs.annualMaintenance },
    { label: "Property management", value: inputs.annualPropertyManagement },
    { label: "Other expenses", value: inputs.annualOtherExpenses },
  ];

  for (const expense of expenses) {
    if (expense.value < 0) {
      errors.push(`${expense.label} must be $0 or more.`);
    }
  }

  const cashInvested =
    inputs.purchasePrice * inputs.downPaymentPercent + inputs.closingCosts;
  if (cashInvested <= 0) {
    errors.push("Down payment and closing costs can't both be zero.");
  }

  return errors;
}
