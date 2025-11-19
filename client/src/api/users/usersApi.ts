import api from "../api";
import { PageResponse } from "../pageResponse";
import { UserDto } from "../auth/models/login";

export async function listUsers(params: { page?: number; size?: number; sort?: string; q?: string } = {}): Promise<PageResponse<UserDto>> {
  const resp = await api.get<PageResponse<UserDto>>(`/users`, { params });
  return resp.data;
}

