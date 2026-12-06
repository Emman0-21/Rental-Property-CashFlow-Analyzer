export type PropertyInputs = {
  name: string; // e.g. "123 Main St"

  // Purchase
  purchasePrice: number; // dollars
  downPaymentPercent: number; // decimal, e.g. 0.20 for 20%
  closingCosts: number; // dollars

  // Loan
  interestRate: number; // annual, decimal, e.g. 0.07 for 7%
  loanTermYears: number; // e.g. 30

  // Income
  monthlyRent: number; // dollars per month
  vacancyRate: number; // decimal, e.g. 0.05 for 5%

  // Expenses (all annual)
  annualPropertyTax: number; // dollars per year
  annualInsurance: number; // dollars per year
  annualMaintenance: number; // dollars per year
  annualPropertyManagement: number; // dollars per year
  annualOtherExpenses: number; // dollars per year
};

export function monthlyPayment(
  loanAmount: number,
  annualRate: number,
  years: number,
): number {
  const r = annualRate / 12; // monthly interest rate
  const n = years * 12; // total number of payments

  if (r === 0) {
    return loanAmount / n; // no interest case
  }

  const growth = (1 + r) ** n;
  return (loanAmount * r * growth) / (growth - 1);
}

export type AmortizationRow = {
  month: number;
  payment: number;
  interest: number;
  principal: number;
  balance: number; // remaining after this payment
};

export function amortizationSchedule(
  loanAmount: number,
  annualRate: number,
  years: number,
): AmortizationRow[] {
  const r = annualRate / 12; // monthly interest rate
  const n = years * 12; // total number of payments
  const payment = monthlyPayment(loanAmount, annualRate, years);

  let balance = loanAmount;
  const schedule: AmortizationRow[] = [];

  for (let month = 1; month <= n; month++) {
    const interest = balance * r;
    const principal = payment - interest;
    balance -= principal;

    schedule.push({
      month,
      payment,
      interest,
      principal,
      balance,
    });
  }

  return schedule;
}

export type PropertyResults = {
  downPayment: number; // dollars
  loanAmount: number; // dollars
  totalCashInvested: number; // down payment + closing costs
  monthlyMortgage: number;
  annualDebtService: number; // mortgage × 12
  grossAnnualRent: number;
  vacancyLoss: number;
  annualOperatingExpenses: number;
  noi: number;
  capRate: number; // decimal
  annualCashFlow: number;
  cashOnCash: number; // decimal
  year1PrincipalPaid: number;
  roi: number; // decimal
  schedule: AmortizationRow[]; // for the chart
};

export function analyzeProperty(inputs: PropertyInputs): PropertyResults {
  const downPayment = inputs.purchasePrice * inputs.downPaymentPercent;
  const loanAmount = inputs.purchasePrice - downPayment;
  const totalCashInvested = downPayment + inputs.closingCosts;

  const monthlyMortgage = monthlyPayment(
    loanAmount,
    inputs.interestRate,
    inputs.loanTermYears,
  );
  const annualDebtService = monthlyMortgage * 12;

  const grossAnnualRent = inputs.monthlyRent * 12;
  const vacancyLoss = grossAnnualRent * inputs.vacancyRate;

  const annualOperatingExpenses =
    inputs.annualPropertyTax +
    inputs.annualInsurance +
    inputs.annualMaintenance +
    inputs.annualPropertyManagement +
    inputs.annualOtherExpenses;

  const noi = grossAnnualRent - vacancyLoss - annualOperatingExpenses;
  const capRate = noi / inputs.purchasePrice;

  const annualCashFlow = noi - annualDebtService;
  const cashOnCash = annualCashFlow / totalCashInvested;
  const schedule = amortizationSchedule(
    loanAmount,
    inputs.interestRate,
    inputs.loanTermYears,
  );

  let year1PrincipalPaid = 0;
  for (let i = 0; i < 12 && i < schedule.length; i++) {
    year1PrincipalPaid += schedule[i].principal;
  }

  const roi = (annualCashFlow + year1PrincipalPaid) / totalCashInvested;

  return {
    downPayment,
    loanAmount,
    totalCashInvested,
    monthlyMortgage,
    annualDebtService,
    grossAnnualRent,
    vacancyLoss,
    annualOperatingExpenses,
    noi,
    capRate,
    annualCashFlow,
    cashOnCash,
    year1PrincipalPaid,
    roi,
    schedule,
  };
}

export type YearlySummary = {
  year: number;
  interest: number; // total interest paid that year
  principal: number; // total principal paid that year
};

export function yearlySummary(schedule: AmortizationRow[]): YearlySummary[] {
  const years: YearlySummary[] = [];

  for (const row of schedule) {
    // First month of a new year (1, 13, 25, ...): start a fresh total
    if (row.month % 12 === 1) {
      years.push({
        year: Math.ceil(row.month / 12),
        interest: 0,
        principal: 0,
      });
    }

    // Add this month to the current (last) year's totals
    const current = years[years.length - 1];
    current.interest += row.interest;
    current.principal += row.principal;
  }

  return years;
}
