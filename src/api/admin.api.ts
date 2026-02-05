import axiosInstance from './axios';
import { UserDTO, DocumentDTO, ReportDTO, ApiResponse, PaginatedResponse } from '../types';

export const adminApi = {
  getAllUsers: async (page = 0, size = 10): Promise<PaginatedResponse<UserDTO>> => {
    const response = await axiosInstance.get<PaginatedResponse<UserDTO>>('/admin/users', {
      params: { page, size },
    });
    return response.data;
  },

  deleteUser: async (id: number): Promise<ApiResponse<void>> => {
    const response = await axiosInstance.delete<ApiResponse<void>>(`/admin/users/${id}`);
    return response.data;
  },

  getAllDocuments: async (page = 0, size = 10): Promise<PaginatedResponse<DocumentDTO>> => {
    const response = await axiosInstance.get<PaginatedResponse<DocumentDTO>>('/admin/documents', {
      params: { page, size },
    });
    return response.data;
  },

  approveDocument: async (id: number): Promise<ApiResponse<DocumentDTO>> => {
    const response = await axiosInstance.put<ApiResponse<DocumentDTO>>(`/admin/documents/${id}/approve`);
    return response.data;
  },

  rejectDocument: async (id: number): Promise<ApiResponse<DocumentDTO>> => {
    const response = await axiosInstance.put<ApiResponse<DocumentDTO>>(`/admin/documents/${id}/reject`);
    return response.data;
  },

  deleteDocument: async (id: number): Promise<ApiResponse<void>> => {
    const response = await axiosInstance.delete<ApiResponse<void>>(`/admin/documents/${id}`);
    return response.data;
  },

  getAllReports: async (page = 0, size = 10): Promise<PaginatedResponse<ReportDTO>> => {
    const response = await axiosInstance.get<PaginatedResponse<ReportDTO>>('/admin/reports', {
      params: { page, size },
    });
    return response.data;
  },

  resolveReport: async (id: number): Promise<ApiResponse<ReportDTO>> => {
    const response = await axiosInstance.put<ApiResponse<ReportDTO>>(`/admin/reports/${id}/resolve`);
    return response.data;
  },

  getStatistics: async (): Promise<{
    totalUsers: number;
    totalDocuments: number;
    totalTransactions: number;
    totalReports: number;
  }> => {
    const response = await axiosInstance.get('/admin/statistics');
    return response.data;
  },
};
