import api from "../api";
import { PageResponse } from "../pageResponse";

export interface HouseholdGoalDto {
  id: number;
  householdId: number;
  name: string;
  targetAmount: string;
  savedAmount: string;
  dueDate?: string | null; 
}

export async function listHouseholdGoals(
  householdId: number,
  params: { page?: number; size?: number; sort?: string } = {}
): Promise<PageResponse<HouseholdGoalDto>> {
  const resp = await api.get<PageResponse<HouseholdGoalDto>>(
    `/households/${householdId}/goals`,
    { params }
  );
  return resp.data;
}

export interface UpdateHouseholdGoalRequest {
  name?: string;
  targetAmount?: string;
  savedAmount?: string | null;
  dueDate?: string | null; 
}

export async function updateHouseholdGoal(
  householdId: number,
  id: number,
  body: UpdateHouseholdGoalRequest
): Promise<HouseholdGoalDto> {
  const resp = await api.put<HouseholdGoalDto>(
    `/households/${householdId}/goals/${id}`,
    body
  );
  return resp.data;
}

export interface CreateHouseholdGoalRequest {
  name: string;
  targetAmount: string;
  savedAmount?: string;
  dueDate?: string | null; 
}

export async function createHouseholdGoal(
  householdId: number,
  body: CreateHouseholdGoalRequest
): Promise<HouseholdGoalDto> {
  const resp = await api.post<HouseholdGoalDto>(
    `/households/${householdId}/goals`,
    body
  );
  return resp.data;
}

export async function deleteHouseholdGoal(
  householdId: number,
  id: number
): Promise<void> {
  await api.delete(`/households/${householdId}/goals/${id}`);
}
