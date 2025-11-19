import api from "../api";
import { PageResponse } from "../pageResponse";

export interface AccountDto {
  id: number;
  userId: number;
  householdId: number | null;
  name: string;
  balance: string;
  currency: string;
  accountNumber: string;
  type?: CodeRef;
  state?: CodeRef;
}

export async function listAccounts(params: {
  page?: number;
  size?: number;
  sort?: string;
  q?: string;
} = {}): Promise<PageResponse<AccountDto>> {
  const response = await api.get<PageResponse<AccountDto>>("/accounts", {
    params,
  });
  return response.data;
}

export interface CodeRef { code: string }
export interface AccountTypeDto { code: string; name: string }
export interface AccountStateDto { code: string; name: string }
export interface CreateAccountRequest {
  userId: number;
  householdId?: number | null;
  name: string;
  currency: string;
  accountNumber?: string | null;
  type: CodeRef; 
  state: CodeRef;
  balance: string;
}

export type UpdateAccountRequest = Partial<CreateAccountRequest> & { userId?: number };

export async function createAccount(body: CreateAccountRequest): Promise<AccountDto> {
  const resp = await api.post<AccountDto>("/accounts", body);
  return resp.data;
}

export async function updateAccount(id: number, body: UpdateAccountRequest): Promise<AccountDto> {
  const resp = await api.put<AccountDto>(`/accounts/${id}`, body);
  return resp.data;
}

export async function deleteAccount(id: number): Promise<void> {
  await api.delete(`/accounts/${id}`);
}

export async function getAccount(id: number): Promise<AccountDto> {
  const resp = await api.get<AccountDto>(`/accounts/${id}`);
  return resp.data;
}

export async function attachAccountToHousehold(id: number, householdId: number): Promise<AccountDto> {
  const resp = await api.patch<AccountDto>(`/accounts/${id}/household`, { householdId });
  return resp.data;
}

export async function detachAccountFromHousehold(id: number): Promise<AccountDto> {
  const resp = await api.delete<AccountDto>(`/accounts/${id}/household`);
  return resp.data;
}

export async function listAccountTypes(): Promise<AccountTypeDto[]> {
  const resp = await api.get<AccountTypeDto[]>("/lookups/account-types");
  return resp.data;
}

export async function listAccountStates(): Promise<AccountStateDto[]> {
  const resp = await api.get<AccountStateDto[]>("/lookups/account-states");
  return resp.data;
}
