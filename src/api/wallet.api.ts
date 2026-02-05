import axiosInstance from './axios';
import { WalletDTO, ApiResponse } from '../types';

export const walletApi = {
  getWallet: async (): Promise<WalletDTO> => {
    const response = await axiosInstance.get<WalletDTO>('/wallet/my-wallet');
    return response.data;
  },

  addCredits: async (amount: number): Promise<ApiResponse<WalletDTO>> => {
    const response = await axiosInstance.post<ApiResponse<WalletDTO>>('/wallet/add-credits', { amount });
    return response.data;
  },

  getBalance: async (): Promise<number> => {
    const response = await axiosInstance.get<number>('/wallet/balance');
    return response.data;
  },
};
