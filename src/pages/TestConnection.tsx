import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { Link } from 'react-router-dom';

const TestConnection: React.FC = () => {
  const [backendStatus, setBackendStatus] = useState<string>('checking...');
  const [apiInfo, setApiInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const testConnection = async () => {
      try {
        setLoading(true);
        
        // Test public endpoint
        const infoResponse = await axiosInstance.get('/public/info');
        setApiInfo(infoResponse.data);
        
        // Test health endpoint
        const healthResponse = await axiosInstance.get('/health');
        setBackendStatus(healthResponse.data.status);
        
        setError(null);
      } catch (err: any) {
        console.error('Connection test failed:', err);
        setBackendStatus('DOWN');
        setError(err.message || 'Failed to connect to backend');
      } finally {
        setLoading(false);
      }
    };

    testConnection();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Backend-Frontend Connection Test
          </h1>
          <p className="text-gray-600">
            This page tests the connection between your React frontend and Spring Boot backend
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Frontend Status */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Frontend Status</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Environment:</span>
                <span className="font-medium">{import.meta.env.MODE}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">API Base URL:</span>
                <span className="font-medium text-blue-600">{import.meta.env.VITE_API_URL}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Frontend URL:</span>
                <span className="font-medium">{window.location.origin}</span>
              </div>
            </div>
          </div>

          {/* Backend Status */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Backend Status</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Status:</span>
                <span className={`px-3 py-1 rounded-full font-medium ${
                  backendStatus === 'UP' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {loading ? 'Checking...' : backendStatus}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Response Time:</span>
                <span className="font-medium">
                  {loading ? '...' : 'Connected'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* API Information */}
        {apiInfo && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">API Information</h2>
            <div className="space-y-3">
              {Object.entries(apiInfo).map(([key, value]) => (
                <div key={key} className="flex justify-between">
                  <span className="text-gray-600 capitalize">{key}:</span>
                  <span className="font-medium">{String(value)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-8">
            <h2 className="text-xl font-semibold text-red-800 mb-2">Connection Error</h2>
            <p className="text-red-700 mb-4">{error}</p>
            <div className="space-y-2">
              <h3 className="font-medium text-red-800">Troubleshooting Steps:</h3>
              <ol className="list-decimal list-inside text-red-700 space-y-1">
                <li>Make sure the backend server is running on port 8080</li>
                <li>Check if CORS is properly configured in the backend</li>
                <li>Verify the API URL in your .env file: {import.meta.env.VITE_API_URL}</li>
                <li>Check browser console for detailed error messages</li>
              </ol>
            </div>
          </div>
        )}

        {/* Next Steps */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-blue-800 mb-4">Next Steps</h2>
          <div className="space-y-3">
            <p className="text-blue-700">
              If the connection is successful, you can proceed with:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link 
                to="/login" 
                className="bg-white border border-blue-300 rounded-lg p-4 text-center hover:bg-blue-50 transition-colors"
              >
                <div className="font-medium text-blue-700 mb-2">Test Login</div>
                <p className="text-sm text-blue-600">Try the authentication system</p>
              </Link>
              <Link 
                to="/register" 
                className="bg-white border border-blue-300 rounded-lg p-4 text-center hover:bg-blue-50 transition-colors"
              >
                <div className="font-medium text-blue-700 mb-2">Test Registration</div>
                <p className="text-sm text-blue-600">Create a new user account</p>
              </Link>
              <Link 
                to="/dashboard" 
                className="bg-white border border-blue-300 rounded-lg p-4 text-center hover:bg-blue-50 transition-colors"
              >
                <div className="font-medium text-blue-700 mb-2">Test Dashboard</div>
                <p className="text-sm text-blue-600">Access authenticated pages</p>
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 flex justify-center space-x-4">
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Retry Connection
          </button>
          <Link
            to="/"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TestConnection;