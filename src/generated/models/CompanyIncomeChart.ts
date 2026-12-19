import type { CompanyIncomeChartDay, CompanyIncomeChartTotals } from ".";

/** @category Models */
export type CompanyIncomeChart = {
  chart: CompanyIncomeChartDay[];
  totals: CompanyIncomeChartTotals;
};
