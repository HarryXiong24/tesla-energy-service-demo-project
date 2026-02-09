import request from '@/lib/request';
import { type ApiResponse } from '@/lib/request';

export interface Plan {
  id: number;
  user_id: number;
  name: string;
  megapack_xl: number;
  megapack_2: number;
  megapack: number;
  powerpack: number;
  transformers: number;
  cost: number;
  energy: number;
  area: number;
  created_at: string;
  updated_at: string;
}

export interface PlanParams {
  name: string;
  megapack_xl: number;
  megapack_2: number;
  megapack: number;
  powerpack: number;
  transformers: number;
  cost: number;
  energy: number;
  area: number;
}

export const getPlans = (): Promise<ApiResponse<Plan[]>> => {
  return request.get('/api/users/plans/get-plans');
};

export const getPlan = (id: number): Promise<ApiResponse<Plan>> => {
  return request.get(`/api/users/plans/get-plans/${id}`);
};

export const createPlan = (data: PlanParams): Promise<ApiResponse<Plan>> => {
  return request.post('/api/users/plans/create-plan', data);
};

export const updatePlan = (id: number, data: PlanParams): Promise<ApiResponse<Plan>> => {
  return request.put(`/api/users/plans/update-plan/${id}`, data);
};

export const deletePlan = (id: number): Promise<ApiResponse<void>> => {
  return request.delete(`/api/users/plans/delete-plan/${id}`);
};
