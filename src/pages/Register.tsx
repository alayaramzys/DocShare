import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../api/auth.api';
import { useAuthStore } from '../store/auth.store';
import { 
  BookOpen, Lock, User, Mail, Eye, EyeOff, CheckCircle,
  AlertCircle, Sparkles, Zap, Shield, Gift, ArrowRight,
  Chrome, Github, Twitter, Smartphone, Users, Trophy,
  ChevronRight, KeyRound, FileText, TrendingUp,
  Linkedin
} from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';

// AnimatedBackground component
const AnimatedBackground = () => (
  <div className="absolute inset-0 overflow-hidden">
    {/* Floating gradient orbs */}
    <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-emerald-400/20 to-cyan-400/20 rounded-full blur-3xl animate-pulse" />
    <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-purple-400/20 to-pink-400/20 rounded-full blur-3xl animate-pulse delay-1000" />
    <div className="absolute top-2/3 right-2/3 w-64 h-64 bg-gradient-to-r from-blue-400/20 to-indigo-400/20 rounded-full blur-3xl animate-pulse delay-500" />
    
    {/* Floating icons */}
    <div className="absolute top-20 right-20 animate-float-slow">
      <FileText className="w-8 h-8 text-white/30" />
    </div>
    <div className="absolute bottom-32 left-20 animate-float-medium">
      <TrendingUp className="w-7 h-7 text-white/30" />
    </div>
    <div className="absolute top-40 left-40 animate-float-fast">
      <Trophy className="w-6 h-6 text-white/30" />
    </div>
    <div className="absolute bottom-40 right-40 animate-float-slow">
      <Users className="w-8 h-8 text-white/30" />
    </div>
    
    {/* Grid pattern */}
    <div className="absolute inset-0 opacity-5">
      <div className="absolute inset-0" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        backgroundSize: '60px 60px'
      }} />
    </div>
  </div>
);

// Benefits of registration
const REGISTRATION_BENEFITS = [
  { icon: Gift, title: '200 Welcome Credits', description: 'Start with free credits to explore' },
  { icon: Shield, title: 'Secure Platform', description: 'Military-grade encryption' },
  { icon: Zap, title: 'Instant Access', description: 'Download documents immediately' },
  { icon: Users, title: 'Global Community', description: 'Connect with experts worldwide' }
];

// Password strength checker
const checkPasswordStrength = (password: string) => {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
};

export function Register() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();
  const { setUser } = useAuthStore();

  // Calculate password strength
  const passwordStrength = checkPasswordStrength(formData.password);
  const passwordStrengthText = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'][passwordStrength];
  const passwordStrengthColor = [
    'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 
    'bg-blue-500', 'bg-green-500', 'bg-emerald-600'
  ][passwordStrength];

  // Register mutation
  const registerMutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: (response) => {
      if (response.data) {
        setUser(response.data);
        
        toast.success(
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <div>
              <div className="font-semibold">Welcome to DocShare! 🎉</div>
              <div className="text-sm">200 welcome credits have been added to your account</div>
            </div>
          </div>,
          { duration: 5000 }
        );
        
        // Animated redirect
        setTimeout(() => {
          navigate('/dashboard');
        }, 1500);
      }
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || 'Registration failed. Please try again.';
      
      toast.error(
        <div className="flex items-start gap-2">
          <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
          <div>
            <div className="font-medium">Registration Failed</div>
            <div className="text-sm">{errorMessage}</div>
          </div>
        </div>,
        { duration: 5000 }
      );
    },
  });

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        if (!formData.username.trim() || formData.username.length < 3) {
          toast.error('Username must be at least 3 characters');
          return false;
        }
        if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
          toast.error('Please enter a valid email address');
          return false;
        }
        return true;
      case 2:
        if (formData.password.length < 8) {
          toast.error('Password must be at least 8 characters');
          return false;
        }
        if (passwordStrength < 3) {
          toast.error('Please choose a stronger password');
          return false;
        }
        if (formData.password !== formData.confirmPassword) {
          toast.error('Passwords do not match');
          return false;
        }
        return true;
      case 3:
        if (!formData.acceptTerms) {
          toast.error('Please accept the terms and conditions');
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 3));
    }
  };

  const handlePrevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateStep(3)) return;
    
    registerMutation.mutate({
      username: formData.username,
      email: formData.email,
      password: formData.password,
      confirmPassword: formData.confirmPassword
    });
  };

  const handleSocialRegister = (provider: string) => {
    toast(`Register with ${provider}`, {
      icon: <Chrome className="w-5 h-5" />
    });
    // Implement actual OAuth flow here
  };

  // Add custom animations to global styles
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes float-slow {
        0%, 100% { transform: translateY(0px) rotate(0deg); }
        50% { transform: translateY(-20px) rotate(5deg); }
      }
      @keyframes float-medium {
        0%, 100% { transform: translateY(0px) rotate(0deg); }
        50% { transform: translateY(-15px) rotate(-5deg); }
      }
      @keyframes float-fast {
        0%, 100% { transform: translateY(0px) rotate(0deg); }
        50% { transform: translateY(-10px) rotate(3deg); }
      }
      @keyframes shimmer {
        0% { background-position: -200% center; }
        100% { background-position: 200% center; }
      }
      .animate-float-slow { animation: float-slow 6s ease-in-out infinite; }
      .animate-float-medium { animation: float-medium 4s ease-in-out infinite; }
      .animate-float-fast { animation: float-fast 3s ease-in-out infinite; }
      .animate-shimmer { 
        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
        background-size: 200% 100%;
        animation: shimmer 2s infinite;
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-green-900 to-teal-900 flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <Toaster position="top-right" />
      <AnimatedBackground />
      
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500" />
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-500 via-green-500 to-emerald-500" />
      
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
        {/* Left side - Brand & Benefits */}
        <div className="text-white">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl blur-lg opacity-70" />
                <div className="relative bg-gradient-to-br from-emerald-600 to-teal-700 p-3 rounded-xl">
                  <BookOpen className="w-10 h-10" />
                </div>
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-emerald-200 bg-clip-text text-transparent">
                  Join DocShare
                </h1>
                <p className="text-emerald-200 text-lg">Start Your Knowledge Journey</p>
              </div>
            </div>
            
            <p className="text-xl text-emerald-100 mb-8 leading-relaxed">
              Join thousands of learners, researchers, and professionals sharing knowledge 
              and earning credits in our collaborative ecosystem.
            </p>
          </div>

          {/* Registration Benefits */}
          <div className="space-y-6 mb-8">
            {REGISTRATION_BENEFITS.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <div key={index} className="flex items-start gap-4 group">
                  <div className="flex-shrink-0">
                    <div className="p-2 bg-white/10 rounded-lg group-hover:bg-white/20 transition-colors">
                      <Icon className="w-6 h-6 text-emerald-300" />
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-white text-lg mb-1">
                      {benefit.title}
                    </h3>
                    <p className="text-emerald-200/80 text-sm">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-white/5 rounded-xl backdrop-blur-sm">
              <div className="text-2xl font-bold text-white">200+</div>
              <div className="text-sm text-emerald-200">Free Credits</div>
            </div>
            <div className="text-center p-4 bg-white/5 rounded-xl backdrop-blur-sm">
              <div className="text-2xl font-bold text-white">5K+</div>
              <div className="text-sm text-emerald-200">Active Members</div>
            </div>
            <div className="text-center p-4 bg-white/5 rounded-xl backdrop-blur-sm">
              <div className="text-2xl font-bold text-white">100K+</div>
              <div className="text-sm text-emerald-200">Documents Shared</div>
            </div>
          </div>
        </div>

        {/* Right side - Registration Form */}
        <div className="relative">
          <div className="absolute -inset-1 bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 rounded-3xl blur-lg opacity-50" />
          <div className="relative bg-gray-900/90 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 mb-4">
                <KeyRound className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-white mb-2">
                Create Account
              </h2>
              <p className="text-gray-400">
                Join the knowledge revolution in 3 easy steps
              </p>
            </div>

            {/* Step Indicator */}
            <div className="flex items-center justify-center mb-8">
              <div className="flex items-center">
                {[1, 2, 3].map((step) => (
                  <div key={step} className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                      step === currentStep 
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white scale-110'
                        : step < currentStep
                        ? 'bg-emerald-700 text-white'
                        : 'bg-gray-800 text-gray-400'
                    }`}>
                      {step < currentStep ? <CheckCircle className="w-4 h-4" /> : step}
                    </div>
                    {step < 3 && (
                      <div className={`w-12 h-1 mx-2 ${
                        step < currentStep 
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-600'
                          : 'bg-gray-700'
                      }`} />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Step Labels */}
            <div className="flex justify-between mb-8 text-sm">
              <span className={`${currentStep >= 1 ? 'text-emerald-400' : 'text-gray-500'}`}>
                Personal Info
              </span>
              <span className={`${currentStep >= 2 ? 'text-emerald-400' : 'text-gray-500'}`}>
                Security
              </span>
              <span className={`${currentStep >= 3 ? 'text-emerald-400' : 'text-gray-500'}`}>
                Terms
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Step 1: Personal Info */}
              {currentStep === 1 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-2">
                  <div className="group">
                    <label className="block text-sm font-medium text-gray-300 mb-2 group-hover:text-emerald-400 transition-colors">
                      Username
                    </label>
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="relative flex items-center">
                        <User className="absolute left-4 w-5 h-5 text-gray-400 group-hover:text-emerald-400 transition-colors" />
                        <input
                          type="text"
                          value={formData.username}
                          onChange={(e) => handleInputChange('username', e.target.value)}
                          className="w-full pl-12 pr-4 py-3.5 bg-gray-800/50 border border-gray-700 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-white placeholder-gray-500"
                          placeholder="Choose a unique username"
                          required
                        />
                      </div>
                    </div>
                    <div className="text-xs text-gray-400 mt-2">
                      Minimum 3 characters. This will be your public display name.
                    </div>
                  </div>

                  <div className="group">
                    <label className="block text-sm font-medium text-gray-300 mb-2 group-hover:text-emerald-400 transition-colors">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="relative flex items-center">
                        <Mail className="absolute left-4 w-5 h-5 text-gray-400 group-hover:text-emerald-400 transition-colors" />
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          className="w-full pl-12 pr-4 py-3.5 bg-gray-800/50 border border-gray-700 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-white placeholder-gray-500"
                          placeholder="your.email@example.com"
                          required
                        />
                      </div>
                    </div>
                    <div className="text-xs text-gray-400 mt-2">
                      We'll send a verification email to this address.
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Password */}
              {currentStep === 2 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-2">
                  <div className="group">
                    <label className="block text-sm font-medium text-gray-300 mb-2 group-hover:text-emerald-400 transition-colors">
                      Create Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="relative flex items-center">
                        <Lock className="absolute left-4 w-5 h-5 text-gray-400 group-hover:text-emerald-400 transition-colors" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={formData.password}
                          onChange={(e) => handleInputChange('password', e.target.value)}
                          className="w-full pl-12 pr-12 py-3.5 bg-gray-800/50 border border-gray-700 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-white placeholder-gray-500"
                          placeholder="••••••••"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 p-1 text-gray-400 hover:text-white transition-colors"
                        >
                          {showPassword ? (
                            <EyeOff className="w-5 h-5" />
                          ) : (
                            <Eye className="w-5 h-5" />
                          )}
                        </button>
                      </div>
                    </div>
                    
                    {/* Password Strength */}
                    {formData.password && (
                      <div className="mt-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-gray-400">Password Strength:</span>
                          <span className={`text-xs font-medium ${
                            passwordStrength >= 4 ? 'text-emerald-400' :
                            passwordStrength >= 2 ? 'text-yellow-400' : 'text-red-400'
                          }`}>
                            {passwordStrengthText}
                          </span>
                        </div>
                        <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${passwordStrengthColor} transition-all duration-300`}
                            style={{ width: `${(passwordStrength / 5) * 100}%` }}
                          />
                        </div>
                        
                        {/* Password Requirements */}
                        <div className="grid grid-cols-2 gap-2 mt-3">
                          <div className="flex items-center gap-2">
                            <div className={`w-3 h-3 rounded-full flex items-center justify-center ${
                              formData.password.length >= 8 ? 'bg-emerald-500' : 'bg-gray-700'
                            }`}>
                              {formData.password.length >= 8 && <CheckCircle className="w-2 h-2 text-white" />}
                            </div>
                            <span className="text-xs text-gray-400">8+ characters</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className={`w-3 h-3 rounded-full flex items-center justify-center ${
                              /[A-Z]/.test(formData.password) ? 'bg-emerald-500' : 'bg-gray-700'
                            }`}>
                              {/[A-Z]/.test(formData.password) && <CheckCircle className="w-2 h-2 text-white" />}
                            </div>
                            <span className="text-xs text-gray-400">Uppercase letter</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className={`w-3 h-3 rounded-full flex items-center justify-center ${
                              /[0-9]/.test(formData.password) ? 'bg-emerald-500' : 'bg-gray-700'
                            }`}>
                              {/[0-9]/.test(formData.password) && <CheckCircle className="w-2 h-2 text-white" />}
                            </div>
                            <span className="text-xs text-gray-400">Number</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className={`w-3 h-3 rounded-full flex items-center justify-center ${
                              /[^A-Za-z0-9]/.test(formData.password) ? 'bg-emerald-500' : 'bg-gray-700'
                            }`}>
                              {/[^A-Za-z0-9]/.test(formData.password) && <CheckCircle className="w-2 h-2 text-white" />}
                            </div>
                            <span className="text-xs text-gray-400">Special character</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="group">
                    <label className="block text-sm font-medium text-gray-300 mb-2 group-hover:text-emerald-400 transition-colors">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="relative flex items-center">
                        <Lock className="absolute left-4 w-5 h-5 text-gray-400 group-hover:text-emerald-400 transition-colors" />
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          value={formData.confirmPassword}
                          onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                          className="w-full pl-12 pr-12 py-3.5 bg-gray-800/50 border border-gray-700 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-white placeholder-gray-500"
                          placeholder="••••••••"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-4 p-1 text-gray-400 hover:text-white transition-colors"
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="w-5 h-5" />
                          ) : (
                            <Eye className="w-5 h-5" />
                          )}
                        </button>
                      </div>
                    </div>
                    {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                      <div className="text-xs text-red-400 mt-2 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        Passwords don't match
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Step 3: Terms */}
              {currentStep === 3 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-2">
                  {/* Terms and Conditions */}
                  <div className="bg-gray-800/30 rounded-xl p-4 max-h-48 overflow-y-auto">
                    <h4 className="text-sm font-semibold text-white mb-3">Terms & Conditions</h4>
                    <div className="text-xs text-gray-400 space-y-2">
                      <p>By creating an account, you agree to:</p>
                      <ul className="list-disc pl-4 space-y-1">
                        <li>Respect copyright and intellectual property rights</li>
                        <li>Only upload documents you have the right to share</li>
                        <li>Maintain respectful communication with other users</li>
                        <li>Not engage in spam, fraud, or malicious activities</li>
                        <li>Accept that earned credits are non-transferable and non-refundable</li>
                        <li>Allow us to process your data for platform functionality</li>
                      </ul>
                      <p className="mt-3">You will receive 200 welcome credits upon registration.</p>
                    </div>
                  </div>

                  {/* Privacy Notice */}
                  <div className="bg-gray-800/30 rounded-xl p-4">
                    <h4 className="text-sm font-semibold text-white mb-2">Privacy Notice</h4>
                    <p className="text-xs text-gray-400">
                      We protect your data with industry-standard encryption. 
                      Your email will only be used for account verification and important notifications. 
                      Document uploads are reviewed for quality and compliance.
                    </p>
                  </div>

                  {/* Terms Checkbox */}
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={formData.acceptTerms}
                      onChange={(e) => handleInputChange('acceptTerms', e.target.checked)}
                      className="mt-1 w-4 h-4 text-emerald-600 bg-gray-700 border-gray-600 rounded focus:ring-emerald-500 focus:ring-offset-gray-800"
                    />
                    <div>
                      <span className="text-sm text-gray-300">
                        I agree to the{' '}
                        <Link to="/terms" className="text-emerald-400 hover:text-emerald-300">
                          Terms of Service
                        </Link>
                        {' '}and{' '}
                        <Link to="/privacy" className="text-emerald-400 hover:text-emerald-300">
                          Privacy Policy
                        </Link>
                      </span>
                      <p className="text-xs text-gray-500 mt-1">
                        I confirm that I am at least 13 years old and agree to receive platform updates.
                      </p>
                    </div>
                  </label>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex gap-3 pt-4">
                {currentStep > 1 && (
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className="flex-1 px-4 py-3 border border-gray-700 text-gray-300 rounded-xl hover:bg-gray-800 transition-colors"
                  >
                    Back
                  </button>
                )}
                
                {currentStep < 3 ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-xl font-medium hover:from-emerald-700 hover:to-teal-800 transition-all shadow-sm hover:shadow flex items-center justify-center gap-2"
                  >
                    Continue
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={registerMutation.isPending}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-xl font-medium hover:from-emerald-700 hover:to-teal-800 transition-all shadow-sm hover:shadow disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {registerMutation.isPending ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Creating Account...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5" />
                        Create Account
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-700"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-gray-900 text-gray-400">Or register with</span>
                </div>
              </div>

              {/* Social Registration Buttons */}
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => handleSocialRegister('Google')}
                  className="flex items-center justify-center gap-2 p-3 bg-gray-800/50 border border-gray-700 rounded-xl text-gray-300 hover:bg-gray-800 hover:border-gray-600 transition-all hover:scale-105"
                >
                  <Chrome className="w-5 h-5" />
                  <span className="text-sm font-medium">Google</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSocialRegister('GitHub')}
                  className="flex items-center justify-center gap-2 p-3 bg-gray-800/50 border border-gray-700 rounded-xl text-gray-300 hover:bg-gray-800 hover:border-gray-600 transition-all hover:scale-105"
                >
                  <Github className="w-5 h-5" />
                  <span className="text-sm font-medium">GitHub</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSocialRegister('Linkedin')}
                  className="flex items-center justify-center gap-2 p-3 bg-gray-800/50 border border-gray-700 rounded-xl text-gray-300 hover:bg-gray-800 hover:border-gray-600 transition-all hover:scale-105"
                >
                  <Linkedin className="w-5 h-5" />
                  <span className="text-sm font-medium">LinkedIn</span>
                </button>
              </div>
            </form>

            {/* Footer */}
            <div className="mt-8 pt-6 border-t border-gray-800 text-center">
              <p className="text-gray-400 text-sm">
                Already have an account?{' '}
                <Link 
                  to="/login" 
                  className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors group"
                >
                  Sign in now
                  <ArrowRight className="w-4 h-4 inline-block ml-1 group-hover:translate-x-1 transition-transform" />
                </Link>
              </p>
              <p className="text-xs text-gray-500 mt-3">
                Need help?{' '}
                <Link to="/contact" className="text-gray-400 hover:text-white">Contact support</Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Floating particles effect */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white/30 rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${2 + Math.random() * 3}s`
            }}
          />
        ))}
      </div>
    </div>
  );
}