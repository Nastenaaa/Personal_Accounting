export interface CashflowAggregateDto {
  month: string;
  income: string; 
  expense: string; 
  balance: string; 
}

export interface CategoryAggregateDto {
  categoryId: number;
  categoryName: string;
  total: string; 
}

export interface AccountAggregateDto {
  accountId: number;
  accountName: string;
  income: string;
  expense: string;
}

export interface ForecastPointDto {
  date: string;
  expectedBalance: string;
}

export interface ForecastReportDto {
  from: string;
  to: string;
  points: ForecastPointDto[];
}

