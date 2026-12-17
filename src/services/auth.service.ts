import axios from 'axios';
import type { LoginCredentials, LoginResponse } from '../types/auth';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error('VITE_API_BASE_URL is not configured.');
}

const authClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: '*/*',
  },
  timeout: 15000,
});

export async function loginRequest(credentials: LoginCredentials): Promise<LoginResponse> {
  const response = await authClient.post<LoginResponse>('/api/auth/login', credentials);

  if (typeof response.data?.token !== 'string' || response.data.token.length === 0) {
    throw new Error('The server returned an invalid login response.');
  }

  return response.data;
}
