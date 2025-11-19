import api from "../api";

export interface RecurringRuleDto {
  id: number;
  accountId: number;
  categoryId: number;
  amount: string;
  note?: string | null;
  cron: string;
  timezone: string;
  active: boolean;
}

export interface CreateRecurringRuleRequest {
  userId?: number;
  accountId: number;
  categoryId: number;
  amount: string;
  note?: string;
  cron: string;
  timezone: string;
  active: boolean;
}

export async function createRecurringRule(
  req: CreateRecurringRuleRequest
): Promise<RecurringRuleDto> {
  const resp = await api.post<RecurringRuleDto>("/recurring", req);
  return resp.data;
}

