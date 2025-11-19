import api from "../api";
import { PageResponse } from "../pageResponse";

export interface HouseholdMemberDto {
  householdId: number;
  userId: number;
  role: string;
}

export async function listHouseholdMembers(
  householdId: number,
  params: { page?: number; size?: number; sort?: string } = {}
): Promise<PageResponse<HouseholdMemberDto>> {
  const resp = await api.get<PageResponse<HouseholdMemberDto>>(
    `/households/${householdId}/members`,
    { params }
  );
  return resp.data;
}

export async function addHouseholdMember(
  householdId: number,
  payload: { userId: number; role: string }
): Promise<HouseholdMemberDto> {
  const resp = await api.post<HouseholdMemberDto>(
    `/households/${householdId}/members`,
    payload
  );
  return resp.data;
}

export async function removeHouseholdMember(
  householdId: number,
  userId: number
): Promise<void> {
  await api.delete(`/households/${householdId}/members/${userId}`);
}
