import request from '@/lib/request';
import { type ApiResponse } from '@/lib/request';

export interface AuthParams {
  email: string;
  password: string;
}

export interface AuthResponse {
  id: number;
  email: string;
  token: string;
}

export const signin = (data: AuthParams): Promise<ApiResponse<AuthResponse>> => {
  return request.post(`/api/signin`, data);
};

export const signup = (data: AuthParams): Promise<ApiResponse<AuthResponse>> => {
  return request.post(`/api/signup`, data);
};
