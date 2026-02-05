import axiosInstance from './axios';
import { UserDTO, ApiResponse } from '../types';

export const userApi = {
  getProfile: async (): Promise<UserDTO> => {
    const response = await axiosInstance.get<UserDTO>('/users/profile');
    return response.data;
  },

  updateProfile: async (data: Partial<UserDTO>): Promise<ApiResponse<UserDTO>> => {
    const response = await axiosInstance.put<ApiResponse<UserDTO>>('/users/profile', data);
    return response.data;
  },

  getCredits: async (): Promise<number> => {
    const response = await axiosInstance.get<number>('/users/credits');
    return response.data;
  },
};
