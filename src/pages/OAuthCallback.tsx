// src/pages/OAuthCallback.tsx
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, CheckCircle, AlertCircle, Chrome, Github, Twitter } from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';

export function OAuthCallback() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();
  
  const code = searchParams.get('code');
  const provider = window.location.pathname.split('/').pop() as 'google' | 'github' | 'twitter';
  const error = searchParams.get('error');
  const state = searchParams.get('state');

  useEffect(() => {
    // Check if there's an OAuth error
    if (error) {
      setStatus('error');
      setErrorMessage(error === 'access_denied' 
        ? `You denied access to ${provider}. Please try again.` 
        : `OAuth error: ${error}`);
      setTimeout(() => navigate('/login'), 3000);
      return;
    }

    // Check if we're in development mode
    const isDevelopment = process.env.NODE_ENV === 'development';
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    
    if (!code || !provider) {
      setStatus('error');
      setErrorMessage('Missing OAuth parameters. Please try logging in again.');
      setTimeout(() => navigate('/login'), 3000);
      return;
    }

    // Show loading state
    setStatus('loading');

    // Simulate OAuth processing
    const processOAuth = async () => {
      try {
        // In development/localhost, use mock OAuth
        if (isDevelopment || isLocalhost) {
          await new Promise(resolve => setTimeout(resolve, 1500));
          
          // Create mock user data for development
          const mockUser = {
            id: `${provider}_${Date.now()}`,
            username: `${provider}_user_${Date.now().toString().slice(-6)}`,
            email: `${provider}_user_${Date.now().toString().slice(-6)}@${provider}.com`,
            role: 'USER' as const,
            token: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${provider}-${Date.now()}`,
            credits: 200,
            avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${provider}`,
            fullName: `${provider.charAt(0).toUpperCase() + provider.slice(1)} User`,
            createdAt: new Date().toISOString(),
            lastLoginAt: new Date().toISOString(),
          };

          // Store user data
          localStorage.setItem('token', mockUser.token);
          localStorage.setItem('user', JSON.stringify(mockUser));
          
          setStatus('success');
          toast.success(`Welcome! Signed in with ${provider}. 200 credits added.`);
          
          setTimeout(() => {
            navigate('/dashboard');
          }, 2000);
          
        } else {
          // In production, handle actual OAuth
          // This would make an API call to your backend
          const response = await fetch(`/api/auth/oauth2/${provider}/callback`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
              code, 
              state,
              redirect_uri: `${window.location.origin}/auth/callback/${provider}`
            }),
          });

          if (!response.ok) {
            throw new Error(`OAuth failed: ${response.statusText}`);
          }

          const userData = await response.json();
          
          // Store user data
          localStorage.setItem('token', userData.token);
          localStorage.setItem('user', JSON.stringify(userData));
          
          setStatus('success');
          toast.success(`Welcome ${userData.username}! Signed in with ${provider}.`);
          
          setTimeout(() => {
            navigate('/dashboard');
          }, 2000);
        }
      } catch (error: any) {
        console.error(`${provider} OAuth callback failed:`, error);
        setStatus('error');
        setErrorMessage(error.message || `Failed to authenticate with ${provider}. Please try again.`);
        
        toast.error(
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
            <div>
              <div className="font-medium">{provider} Authentication Failed</div>
              <div className="text-sm">{error.message || 'Please try again'}</div>
            </div>
          </div>
        );
        
        setTimeout(() => navigate('/login'), 4000);
      }
    };

    processOAuth();
  }, [code, provider, error, state, navigate]);

  const getProviderIcon = () => {
    switch (provider) {
      case 'google': return <Chrome className="w-8 h-8" />;
      case 'github': return <Github className="w-8 h-8" />;
      case 'twitter': return <Twitter className="w-8 h-8" />;
      default: return <CheckCircle className="w-8 h-8" />;
    }
  };

  const getProviderName = () => {
    return provider ? provider.charAt(0).toUpperCase() + provider.slice(1) : 'OAuth';
  };

  const getStatusColor = () => {
    switch (status) {
      case 'loading': return 'from-blue-500 to-purple-600';
      case 'success': return 'from-green-500 to-emerald-600';
      case 'error': return 'from-red-500 to-rose-600';
      default: return 'from-blue-500 to-purple-600';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-4">
      <Toaster position="top-right" />
      
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r ${getStatusColor()} mb-6`}>
            {status === 'loading' ? (
              <Loader2 className="w-10 h-10 text-white animate-spin" />
            ) : status === 'success' ? (
              <CheckCircle className="w-10 h-10 text-white" />
            ) : (
              <AlertCircle className="w-10 h-10 text-white" />
            )}
          </div>
          
          <h2 className="text-3xl font-bold text-white mb-3">
            {status === 'loading' ? `Authenticating with ${getProviderName()}` :
             status === 'success' ? `Success! Welcome from ${getProviderName()}` :
             `Authentication Failed`}
          </h2>
          
          <div className="flex items-center justify-center gap-2 mb-4">
            {getProviderIcon()}
            <span className="text-gray-300 font-medium">{getProviderName()}</span>
          </div>
          
          <p className="text-gray-400 mb-6">
            {status === 'loading' ? 'Please wait while we complete the authentication process...' :
             status === 'success' ? 'Redirecting you to your dashboard...' :
             errorMessage}
          </p>
        </div>

        {/* Status Details */}
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700 p-6 mb-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Provider</span>
              <span className="text-white font-medium">{getProviderName()}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Status</span>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                status === 'loading' ? 'bg-blue-500/20 text-blue-400' :
                status === 'success' ? 'bg-green-500/20 text-green-400' :
                'bg-red-500/20 text-red-400'
              }`}>
                {status === 'loading' ? 'Processing...' :
                 status === 'success' ? 'Authenticated' :
                 'Failed'}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Environment</span>
              <span className="text-white font-medium">
                {process.env.NODE_ENV === 'development' ? 'Development' : 'Production'}
              </span>
            </div>
          </div>
        </div>

        {/* Development Mode Info */}
        {(process.env.NODE_ENV === 'development' || window.location.hostname === 'localhost') && (
          <div className="bg-blue-900/20 border border-blue-800/50 rounded-2xl p-5 mb-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Chrome className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h4 className="font-semibold text-blue-300">Development Mode</h4>
                <p className="text-sm text-blue-400/80">Using mock OAuth authentication</p>
              </div>
            </div>
            
            <div className="text-xs text-blue-300/70 space-y-2">
              <p>For production OAuth setup:</p>
              <ol className="list-decimal pl-4 space-y-1">
                <li>Create OAuth apps on Google Cloud, GitHub, etc.</li>
                <li>Add credentials to your .env file:</li>
                <code className="block bg-black/30 p-2 rounded text-xs font-mono mt-1">
                  VITE_GOOGLE_CLIENT_ID=your-client-id<br/>
                  VITE_GITHUB_CLIENT_ID=your-client-id
                </code>
                <li>Configure redirect URIs in your OAuth apps</li>
              </ol>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          {status === 'error' && (
            <button
              onClick={() => navigate('/login')}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-medium hover:from-blue-700 hover:to-blue-800 transition-all"
            >
              Back to Login
            </button>
          )}
          
          {status === 'success' && (
            <button
              onClick={() => navigate('/dashboard')}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-700 text-white rounded-xl font-medium hover:from-green-700 hover:to-emerald-800 transition-all"
            >
              Go to Dashboard
            </button>
          )}
          
          <button
            onClick={() => navigate('/')}
            className="flex-1 px-6 py-3 bg-gray-800 text-gray-300 rounded-xl font-medium hover:bg-gray-700 transition-colors"
          >
            Go Home
          </button>
        </div>

        {/* Progress Bar */}
        {status === 'loading' && (
          <div className="mt-6">
            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-purple-600 animate-pulse"
                style={{ width: '75%' }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-2">
              <span>Authenticating...</span>
              <span>75%</span>
            </div>
          </div>
        )}
      </div>

      {/* Background Animation */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>
    </div>
  );
}