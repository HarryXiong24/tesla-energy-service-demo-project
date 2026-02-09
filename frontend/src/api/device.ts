import request from '@/lib/request';
import { type ApiResponse } from '@/lib/request';

export interface Device {
  id: number;
  device_id: string;
  device_name: string;
  width: number;
  depth: number;
  energy: number;
  cost: number;
  release_year: number;
}

export const getDevices = (): Promise<ApiResponse<Device[]>> => {
  return request.get('/api/devices');
};
