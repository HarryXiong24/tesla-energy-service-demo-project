import request from '@/lib/request';
import { type ApiResponse } from '@/lib/request';

export interface User {
  id: number;
  email: string;
}

export interface UpdateUserParams {
  email?: string;
  password?: string;
}

export const getUser = (id?: number): Promise<ApiResponse<User>> => {
  return request.get(`/api/users/get-profile`, { params: { id } });
};

export const updateUser = (id: number, data: UpdateUserParams): Promise<ApiResponse<User>> => {
  return request.put(`/api/users/update-profile`, data, { params: { id } });
};

export const signout = (): Promise<ApiResponse> => {
  return request.post(`/api/users/signout`);
};
