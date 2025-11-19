import api from "../api";
import { PageResponse } from "../pageResponse";

export interface HouseholdDto {
  id: number;
  name: string;
  role?: string | null;
  accountsCount?: number;
  membersCount?: number;
}

export async function listHouseholds(params: {
  page?: number; 
  size?: number;
  sort?: string;
  q?: string;
} = {}): Promise<PageResponse<HouseholdDto>> {
  const resp = await api.get<PageResponse<HouseholdDto>>("/households", { params });
  return resp.data;
}

export async function getHousehold(id: number): Promise<HouseholdDto> {
  const resp = await api.get<HouseholdDto>(`/households/${id}`);
  return resp.data;
}

export async function createHousehold(body: { name: string }): Promise<HouseholdDto> {
  const resp = await api.post<HouseholdDto>(`/households`, body);
  return resp.data;
}

export async function updateHousehold(id: number, body: { name: string }): Promise<HouseholdDto> {
  const resp = await api.put<HouseholdDto>(`/households/${id}`, body);
  return resp.data;
}

export async function deleteHousehold(id: number): Promise<void> {
  await api.delete(`/households/${id}`);
}
