import axios from 'axios';

// Base URL for API - using environment variable with fallback
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

console.log('🔧 API Base URL configured:', API_BASE_URL);

// Test backend connection on startup
const testBackendConnection = async () => {
  console.log('🔄 Testing backend connection...');
  
  try {
    const response = await axios.get(`${API_BASE_URL.replace('/api', '')}/api/health`, {
      timeout: 5000
    });
    
    console.log('✅ Backend is running:', response.data);
    return true;
    
  } catch (error: any) {
    console.error('❌ Cannot connect to backend:', error.message);
    console.log('💡 Make sure the backend is running:');
    console.log('   - Java backend: cd backend && mvn spring-boot:run');
    console.log('   - Python backend: python3 python_backend.py');
    return false;
  }
};

// Test connection when module loads
testBackendConnection();

// Create axios instance with configuration
export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    console.log(`📤 ${config.method?.toUpperCase()} ${config.url}`);
    
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('🔑 Token added to request');
    }
    
    return config;
  },
  (error) => {
    console.error('❌ Request error:', error.message);
    return Promise.reject(error);
  }
);

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    console.log(`📥 Response ${response.status} from ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('❌ Response error:', error.message);
    
    if (error.code === 'ECONNREFUSED' || error.message.includes('CONNECTION_REFUSED')) {
      console.error('🛑 Backend is not running!');
      console.error('   Please start the backend server first.');
      console.error('   Options:');
      console.error('   1. Python (quick): python3 python_backend.py');
      console.error('   2. Java: cd backend && mvn spring-boot:run');
      
      // Show alert to user
      if (typeof window !== 'undefined') {
        alert('❌ Cannot connect to backend server.\n\nPlease make sure the backend is running:\n1. Start Python backend: python3 python_backend.py\n2. OR start Java backend: cd backend && mvn spring-boot:run');
      }
    }
    
    if (!error.response) {
      return Promise.reject(new Error('Network error. Please check if backend is running.'));
    }
    
    return Promise.reject(error);
  }
);

export default axiosInstance;