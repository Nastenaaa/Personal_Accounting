import api from "../api";
import {
  AccountAggregateDto,
  CashflowAggregateDto,
  CategoryAggregateDto,
  ForecastReportDto,
} from "./reportsModels";

export async function getCashflow(params: {
  dateFrom?: string;
  dateTo?: string;
  accountId?: number;
}): Promise<CashflowAggregateDto[]> {
  const resp = await api.get<CashflowAggregateDto[]>("/reports/cashflow", {
    params,
  });
  return resp.data;
}

export async function getByCategory(params: {
  dateFrom?: string;
  dateTo?: string;
  accountId?: number;
  categoryType?: string;
}): Promise<CategoryAggregateDto[]> {
  const resp = await api.get<CategoryAggregateDto[]>(
    "/reports/by-category",
    { params }
  );
  return resp.data;
}

export async function getByAccount(params: {
  dateFrom?: string;
  dateTo?: string;
}): Promise<AccountAggregateDto[]> {
  const resp = await api.get<AccountAggregateDto[]>(
    "/reports/by-account",
    { params }
  );
  return resp.data;
}

export async function getForecast(params: {
  dateFrom: string;
  dateTo: string;
}): Promise<ForecastReportDto> {
  const resp = await api.get<ForecastReportDto>("/reports/forecast", {
    params: { dateFrom: params.dateFrom, dateTo: params.dateTo },
  });
  return resp.data;
}

