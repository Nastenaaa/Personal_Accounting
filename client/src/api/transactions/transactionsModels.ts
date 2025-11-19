import { PageResponse } from "../pageResponse";

export interface TransactionDto {
  id: number;
  accountId: number;
  categoryId?: number | null;
  categoryTypeCode: string;
  amount: number;
  date: string;
  note?: string | null;
  loanId?: number | null;
  goalId?: number | null;
  currency: string;
  createdAt?: string;
  updatedAt?: string;
  attachments?: AttachmentDto[];
}

export interface FilterTransactionsRequest {
  page: number; 
  size: number;
  sort?: string;
  accountId?: number;
  categoryId?: number;
  categoryType?: string;
  dateFrom?: string; 
  dateTo?: string; 
  amountMin?: string; 
  amountMax?: string; 
  q?: string;
}

export interface CreateTransactionRequest {
  accountId: number;
  categoryId?: number;
  amount: number;
  date: string;
  note?: string;
  loanId?: number;
  goalId?: number;
}

export interface UpdateTransactionRequest extends CreateTransactionRequest {}

export interface CurrencyTotalsDto {
  currency: string;
  income: string; 
  expense: string; 
  net: string; 
}

export interface TransactionsPageResponse<T> extends PageResponse<T> {
  totals: CurrencyTotalsDto[];
}

export interface AttachmentDto {
  id: number;
  fileName: string;
  contentType: string;
  sizeBytes: number;
}
