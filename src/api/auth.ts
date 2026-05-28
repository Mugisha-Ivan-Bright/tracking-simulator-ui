import { apiRequest } from './client.ts'
import type { AuthResponse, RegisterPayload, LoginPayload } from '../types/api.ts'

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: payload,
  })
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: payload,
  })
}

export async function refreshToken(token: string): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/auth/refresh', {
    method: 'POST',
    body: { refreshToken: token },
  })
}

export async function logout(token: string): Promise<void> {
  await apiRequest('/api/auth/logout', {
    method: 'POST',
    body: { refreshToken: token },
  })
}
