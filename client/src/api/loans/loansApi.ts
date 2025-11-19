import api from "../api";
import { PageResponse } from "../pageResponse";

export interface LoanDto {
  id: number;
  accountId: number;
  principal: string; 
  interestRate: string; 
  startDate: string; 
  endDate?: string | null;
  loanKindCode: string;
}

export interface CreateLoanRequest {
  accountId: number;
  principal: string; 
  interestRate: string; 
  startDate: string; 
  endDate?: string; 
  loanKindCode: string;
}

export type UpdateLoanRequest = Partial<CreateLoanRequest>;

export interface LoanKindDto { code: string; name: string }

const BASE = "/loans";

export async function listLoans(params: {
  page?: number; 
  size?: number;
  sort?: string;
  accountId?: number;
} = {}): Promise<PageResponse<LoanDto>> {
  const resp = await api.get<PageResponse<LoanDto>>(BASE, { params });
  return resp.data;
}

export async function getLoan(id: number): Promise<LoanDto> {
  const resp = await api.get<LoanDto>(`${BASE}/${id}`);
  return resp.data;
}

export async function createLoan(req: CreateLoanRequest): Promise<LoanDto> {
  const resp = await api.post<LoanDto>(BASE, req);
  return resp.data;
}

export async function updateLoan(id: number, req: UpdateLoanRequest): Promise<LoanDto> {
  const resp = await api.put<LoanDto>(`${BASE}/${id}`, req);
  return resp.data;
}

export async function deleteLoan(id: number): Promise<void> {
  await api.delete(`${BASE}/${id}`);
}

export async function listLoanKinds(): Promise<LoanKindDto[]> {
  const resp = await api.get<LoanKindDto[]>("/lookups/loan-kinds");
  return resp.data;
}

