import type {
  CompanyApplicationsResponse,
  CompanyEmployeesResponse,
  CompanyEmployeesResponseBasic,
  CompanyIncomeChartResponse,
  CompanyLookupResponse,
  CompanyProfileResponse,
  CompanyProfileResponseMixed,
  CompanyStockResponse,
  NewsResponse,
  TimestampResponse,
} from ".";

/** @category Models */
export type CompanyResponse =
  | CompanyApplicationsResponse
  | CompanyEmployeesResponse
  | CompanyEmployeesResponseBasic
  | CompanyProfileResponseMixed
  | CompanyProfileResponse
  | NewsResponse
  | CompanyIncomeChartResponse
  | CompanyStockResponse
  | CompanyLookupResponse
  | TimestampResponse;
