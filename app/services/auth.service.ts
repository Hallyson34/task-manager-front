import { api } from "@/lib/axios";
import type { AuthDto, LoginDto, RegisterDto } from "@/types/auth";

export async function loginUser(payload: LoginDto): Promise<AuthDto> {
  const { data } = await api.post<AuthDto>("/auth/login", payload);
  return data;
}

export async function registerUser(payload: RegisterDto): Promise<AuthDto> {
  const { data } = await api.post<AuthDto>("/auth/register", payload);
  return data;
}
