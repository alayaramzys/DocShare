import axiosInstance from './axios';
import { LibraryDTO, ApiResponse } from '../types';

export const libraryApi = {
  getMyLibrary: async (): Promise<LibraryDTO[]> => {
    const response = await axiosInstance.get<LibraryDTO[]>('/library/my-library');
    return response.data;
  },

  addToLibrary: async (documentId: number): Promise<ApiResponse<LibraryDTO>> => {
    const response = await axiosInstance.post<ApiResponse<LibraryDTO>>(`/library/add/${documentId}`);
    return response.data;
  },

  removeFromLibrary: async (documentId: number): Promise<ApiResponse<void>> => {
    const response = await axiosInstance.delete<ApiResponse<void>>(`/library/remove/${documentId}`);
    return response.data;
  },

  isInLibrary: async (documentId: number): Promise<boolean> => {
    const response = await axiosInstance.get<boolean>(`/library/check/${documentId}`);
    return response.data;
  },
};
