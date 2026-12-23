import type { CompanyIncomeChartStock } from ".";

/** @category Models */
export type CompanyIncomeChartDay = {
  timestamp: number;
  income: number;
  stock: CompanyIncomeChartStock[];
};
