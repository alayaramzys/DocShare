export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  type: string;
  id: number;
  username: string;
  email: string;
  role: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface UserDTO {
  id: number;
  username: string;
  email: string;
  role: string;
  credits: number;
  createdAt: string;
}

export interface DocumentDTO {
  id: number;
  title: string;
  description: string;
  category: string;
  filePath: string;
  fileSize: number;
  fileType: string;
  price: number;
  downloadCount: number;
  uploaderId: number;
  uploaderUsername: string;
  uploadedAt: string;
  status: string;
}

export interface LibraryDTO {
  id: number;
  userId: number;
  documentId: number;
  document: DocumentDTO;
  addedAt: string;
}

export interface WalletDTO {
  id: number;
  userId: number;
  balance: number;
  totalEarned: number;
  totalSpent: number;
}

export interface TransactionDTO {
  id: number;
  walletId: number;
  type: string;
  amount: number;
  description: string;
  documentId?: number;
  createdAt: string;
}

export interface ReportDTO {
  id: number;
  documentId: number;
  reporterId: number;
  reporterUsername: string;
  reason: string;
  description: string;
  status: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}
