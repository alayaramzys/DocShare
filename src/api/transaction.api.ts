import axiosInstance from './axios';
import { TransactionDTO, PaginatedResponse } from '../types';

export const transactionApi = {
  getMyTransactions: async (page = 0, size = 10): Promise<PaginatedResponse<TransactionDTO>> => {
    const response = await axiosInstance.get<PaginatedResponse<TransactionDTO>>('/transactions/my-transactions', {
      params: { page, size },
    });
    return response.data;
  },

  getTransactionById: async (id: number): Promise<TransactionDTO> => {
    const response = await axiosInstance.get<TransactionDTO>(`/transactions/${id}`);
    return response.data;
  },
};
