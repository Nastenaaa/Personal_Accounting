import api from "../api";
import { AuthResponse, LoginRequest, UserDto } from "./models/login";
import { RegisterRequest } from "./models/register";

const AUTH = "/auth";

export async function login(request: LoginRequest): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>(`${AUTH}/login`, request);
  return response.data;
}

export async function register(
  request: RegisterRequest
) {
  const reponse = await api.post(`${AUTH}/register`, {...request, name: "test"});
  return reponse.data;
}

export async function me(): Promise<AuthResponse> {
  const reponse = await api.get(`${AUTH}/me`);
  return reponse.data;
}

export async function getUsers(): Promise<UserDto[]> {
  const response = await api.get<{ items: UserDto[] }>(`/users`, { params: { page: 0, size: 500 } });
  const anyResp: any = response.data as any;
  return Array.isArray(anyResp) ? (anyResp as UserDto[]) : (anyResp.items ?? []);
}
