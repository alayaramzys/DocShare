import axiosInstance from './axios';
import { DocumentDTO, PaginatedResponse, ApiResponse } from '../types';

export const documentApi = {
  getAllDocuments: async (page = 0, size = 10): Promise<PaginatedResponse<DocumentDTO>> => {
    const response = await axiosInstance.get<PaginatedResponse<DocumentDTO>>('/documents', {
      params: { page, size },
    });
    return response.data;
  },

  getDocumentById: async (id: number): Promise<DocumentDTO> => {
    const response = await axiosInstance.get<DocumentDTO>(`/documents/${id}`);
    return response.data;
  },

  searchDocuments: async (query: string, page = 0, size = 10): Promise<PaginatedResponse<DocumentDTO>> => {
    const response = await axiosInstance.get<PaginatedResponse<DocumentDTO>>('/documents/search', {
      params: { query, page, size },
    });
    return response.data;
  },

  getDocumentsByCategory: async (category: string, page = 0, size = 10): Promise<PaginatedResponse<DocumentDTO>> => {
    const response = await axiosInstance.get<PaginatedResponse<DocumentDTO>>(`/documents/category/${category}`, {
      params: { page, size },
    });
    return response.data;
  },

  uploadDocument: async (formData: FormData): Promise<ApiResponse<DocumentDTO>> => {
    const response = await axiosInstance.post<ApiResponse<DocumentDTO>>('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  downloadDocument: async (id: number): Promise<Blob> => {
    const response = await axiosInstance.get(`/documents/${id}/download`, {
      responseType: 'blob',
    });
    return response.data;
  },

  deleteDocument: async (id: number): Promise<ApiResponse<void>> => {
    const response = await axiosInstance.delete<ApiResponse<void>>(`/documents/${id}`);
    return response.data;
  },

  getMyDocuments: async (): Promise<DocumentDTO[]> => {
    const response = await axiosInstance.get<DocumentDTO[]>('/documents/my-documents');
    return response.data;
  },
};
