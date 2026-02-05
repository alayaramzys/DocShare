import axiosInstance from './axios';
import { ReportDTO, ApiResponse, PaginatedResponse } from '../types';

export const reportApi = {
  createReport: async (documentId: number, reason: string, description: string): Promise<ApiResponse<ReportDTO>> => {
    const response = await axiosInstance.post<ApiResponse<ReportDTO>>('/reports/create', {
      documentId,
      reason,
      description,
    });
    return response.data;
  },

  getMyReports: async (): Promise<ReportDTO[]> => {
    const response = await axiosInstance.get<ReportDTO[]>('/reports/my-reports');
    return response.data;
  },
};
