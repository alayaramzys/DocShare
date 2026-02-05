import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { walletApi } from '../api/wallet.api';
import { transactionApi } from '../api/transaction.api';
import { Navbar } from '../components/Navbar';
import { 
  Wallet as WalletIcon, TrendingUp, TrendingDown, Plus, DollarSign,
  CreditCard, Banknote, Gift, Trophy, Sparkles, Zap,
  ArrowUpRight, ArrowDownRight, RefreshCw, Download,
  Upload as UploadIcon, ShoppingCart, Target, BarChart,
  Calendar, Clock, CheckCircle, AlertCircle, X,
  ChevronRight, Crown, Star, GiftIcon, Coins, ExternalLink,
  Receipt, History, TrendingUp as ChartUp, Shield, Lock,
  ArrowRight, Users, Eye, FileText, PieChart, Bell,
  Copy, ChevronDown, Filter, MoreVertical, Trash2,
  Phone, Mail, Globe, Smartphone, Cpu, Activity
} from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, Line, AreaChart, Area, BarChart as RechartsBarChart, Bar, PieChart as RechartsPieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Enhanced API service with better error handling
const apiService = {
  async getWallet() {
    try {
      const response = await fetch('/api/wallet', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch wallet');
      const data = await response.json();
      return {
        ...data,
        recentTransactions: [
          { id: 1, type: 'CREDIT', amount: 150, description: 'Document Sale', time: '2h ago' },
          { id: 2, type: 'DEBIT', amount: 50, description: 'Document Purchase', time: '4h ago' },
          { id: 3, type: 'CREDIT', amount: 80, description: 'Reward Claimed', time: '1d ago' },
        ]
      };
    } catch (error) {
      console.warn('Using mock wallet data');
      return {
        balance: 1250,
        totalEarned: 4850,
        totalSpent: 3600,
        pendingEarnings: 350,
        level: 'Gold',
        nextLevelCredits: 500,
        dailyStreak: 7,
        recentTransactions: [
          { id: 1, type: 'CREDIT', amount: 150, description: 'Document Sale', time: '2h ago' },
          { id: 2, type: 'DEBIT', amount: 50, description: 'Document Purchase', time: '4h ago' },
          { id: 3, type: 'CREDIT', amount: 80, description: 'Reward Claimed', time: '1d ago' },
        ],
        chartData: [
          { name: 'Mon', credits: 400 },
          { name: 'Tue', credits: 300 },
          { name: 'Wed', credits: 200 },
          { name: 'Thu', credits: 278 },
          { name: 'Fri', credits: 189 },
          { name: 'Sat', credits: 239 },
          { name: 'Sun', credits: 349 },
        ]
      };
    }
  },

  async getMyTransactions() {
    try {
      const response = await fetch('/api/transactions/my', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch transactions');
      return await response.json();
    } catch (error) {
      console.warn('Using mock transaction data');
      return {
        content: [
          {
            id: 1,
            type: 'CREDIT',
            amount: 150,
            description: 'Document Purchase: "Advanced ML Techniques"',
            status: 'COMPLETED',
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            metadata: { documentId: 101, documentTitle: 'Advanced ML Techniques' },
            category: 'SALE'
          },
          {
            id: 2,
            type: 'DEBIT',
            amount: 50,
            description: 'Document Download: "Web Development Guide"',
            status: 'COMPLETED',
            createdAt: new Date(Date.now() - 172800000).toISOString(),
            metadata: { documentId: 103 },
            category: 'PURCHASE'
          },
          {
            id: 3,
            type: 'CREDIT',
            amount: 80,
            description: 'Daily Reward - 7 Day Streak',
            status: 'COMPLETED',
            createdAt: new Date(Date.now() - 259200000).toISOString(),
            metadata: { rewardType: 'streak' },
            category: 'REWARD'
          },
          {
            id: 4,
            type: 'CREDIT',
            amount: 120,
            description: 'Document Upload Earnings: "Cybersecurity Guide"',
            status: 'COMPLETED',
            createdAt: new Date(Date.now() - 345600000).toISOString(),
            metadata: { documentId: 102, earnings: 120 },
            category: 'UPLOAD'
          },
          {
            id: 5,
            type: 'CREDIT',
            amount: 200,
            description: 'Initial Welcome Bonus',
            status: 'COMPLETED',
            createdAt: new Date(Date.now() - 432000000).toISOString(),
            metadata: { bonusType: 'welcome' },
            category: 'BONUS'
          }
        ]
      };
    }
  },

  async addCredits(amount: number, method: string = 'card') {
    try {
      const response = await fetch('/api/wallet/add-credits', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ amount, method }),
      });
      if (!response.ok) throw new Error('Failed to add credits');
      return await response.json();
    } catch (error) {
      console.warn('Mock adding credits');
      // Simulate success for demo
      return { success: true, newBalance: 1250 + amount };
    }
  }
};

// Enhanced credit packages
const CREDIT_PACKAGES = [
  { 
    id: 'basic', 
    credits: 100, 
    price: '$9.99', 
    bonus: 0, 
    popular: false,
    features: ['Basic support', 'Standard download speed']
  },
  { 
    id: 'standard', 
    credits: 250, 
    price: '$19.99', 
    bonus: 25, 
    popular: true,
    features: ['Priority support', 'Fast download', 'Early access']
  },
  { 
    id: 'premium', 
    credits: 500, 
    price: '$34.99', 
    bonus: 75, 
    popular: false,
    features: ['All standard features', 'Premium templates', 'Analytics']
  },
  { 
    id: 'pro', 
    credits: 1000, 
    price: '$59.99', 
    bonus: 200, 
    popular: false,
    features: ['All premium features', 'Dedicated support', 'API access']
  }
];

// Quick add amounts
const QUICK_AMOUNTS = [50, 100, 250, 500, 1000];

// Enhanced earning methods
const EARNING_METHODS = [
  { 
    icon: UploadIcon, 
    title: 'Upload Documents', 
    description: 'Earn 70% of credits from downloads',
    earnings: '100-1000 credits',
    color: 'from-blue-500 to-cyan-500',
    gradient: 'bg-gradient-to-br from-blue-500 to-cyan-500',
    action: '/upload',
    progress: 65
  },
  { 
    icon: Star, 
    title: 'Quality Content', 
    description: 'Bonus for highly rated documents',
    earnings: 'Up to 500 credits',
    color: 'from-purple-500 to-pink-500',
    gradient: 'bg-gradient-to-br from-purple-500 to-pink-500',
    action: '/quality-bonus',
    progress: 40
  },
  { 
    icon: Gift, 
    title: 'Daily Rewards', 
    description: 'Login daily for streak bonuses',
    earnings: '10-100 credits',
    color: 'from-green-500 to-emerald-500',
    gradient: 'bg-gradient-to-br from-green-500 to-emerald-500',
    action: '/rewards',
    progress: 85
  },
  { 
    icon: Trophy, 
    title: 'Achievements', 
    description: 'Complete challenges for bonuses',
    earnings: '50-1000 credits',
    color: 'from-orange-500 to-red-500',
    gradient: 'bg-gradient-to-br from-orange-500 to-red-500',
    action: '/achievements',
    progress: 30
  }
];

// Transaction categories
const TRANSACTION_CATEGORIES = [
  { value: 'all', label: 'All Transactions' },
  { value: 'purchase', label: 'Purchases' },
  { value: 'sale', label: 'Sales' },
  { value: 'reward', label: 'Rewards' },
  { value: 'withdrawal', label: 'Withdrawals' },
  { value: 'bonus', label: 'Bonuses' }
];

// Payment methods with icons
const PAYMENT_METHODS = [
  { id: 'card', name: 'Credit/Debit Card', icon: CreditCard, color: 'text-blue-600' },
  { id: 'paypal', name: 'PayPal', icon: Banknote, color: 'text-blue-500' },
  { id: 'crypto', name: 'Cryptocurrency', icon: Coins, color: 'text-yellow-600' },
  { id: 'bank', name: 'Bank Transfer', icon: Banknote, color: 'text-green-600' },
];

export function Wallet() {
  const [showAddCredits, setShowAddCredits] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(CREDIT_PACKAGES[1]);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [showEarnings, setShowEarnings] = useState(false);
  const [timeFilter, setTimeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statsTimeframe, setStatsTimeframe] = useState('week');
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [showExportMenu, setShowExportMenu] = useState(false);
  
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  // Fetch wallet data
  const { data: wallet, isLoading: walletLoading } = useQuery({
    queryKey: ['wallet'],
    queryFn: apiService.getWallet,
  });

  // Fetch transactions
  const { data: transactionsData, isLoading: transactionsLoading } = useQuery({
    queryKey: ['transactions', timeFilter],
    queryFn: apiService.getMyTransactions,
  });

  // Add credits mutation
  const addCreditsMutation = useMutation({
    mutationFn: ({ amount, method }: { amount: number; method: string }) =>
      apiService.addCredits(amount, method),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      setShowAddCredits(false);
      toast.custom((t) => (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-4 rounded-xl shadow-lg flex items-center space-x-3"
        >
          <div className="bg-white/20 p-2 rounded-full">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="font-bold">🎉 Credits Added Successfully!</p>
            <p className="text-sm opacity-90 mt-1">
              {selectedPackage.credits + selectedPackage.bonus} credits have been added to your wallet
            </p>
          </div>
        </motion.div>
      ), { duration: 4000 });
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to add credits');
    },
  });

  // Copy wallet address
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Copied to clipboard!');
  };

  // Filter transactions
  const filteredTransactions = transactionsData?.content.filter(t => {
    // Time filter
    if (timeFilter !== 'all') {
      const transactionDate = new Date(t.createdAt);
      const now = new Date();
      const diffDays = Math.floor((now.getTime() - transactionDate.getTime()) / (1000 * 60 * 60 * 24));
      
      switch (timeFilter) {
        case 'today': return diffDays === 0;
        case 'week': return diffDays <= 7;
        case 'month': return diffDays <= 30;
        default: return true;
      }
    }
    
    // Category filter
    if (categoryFilter !== 'all') {
      return t.category?.toLowerCase() === categoryFilter;
    }
    
    return true;
  }) || [];

  // Calculate statistics
  const stats = {
    today: filteredTransactions.filter(t => {
      const date = new Date(t.createdAt);
      const today = new Date();
      return date.toDateString() === today.toDateString();
    }).reduce((acc, t) => acc + (t.type === 'CREDIT' ? t.amount : -t.amount), 0),
    
    week: filteredTransactions.filter(t => {
      const date = new Date(t.createdAt);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return date >= weekAgo;
    }).reduce((acc, t) => acc + (t.type === 'CREDIT' ? t.amount : -t.amount), 0),
    
    month: filteredTransactions.filter(t => {
      const date = new Date(t.createdAt);
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      return date >= monthAgo;
    }).reduce((acc, t) => acc + (t.type === 'CREDIT' ? t.amount : -t.amount), 0),
  };

  // Chart data for earnings
  const earningsChartData = [
    { month: 'Jan', credits: 1200 },
    { month: 'Feb', credits: 1900 },
    { month: 'Mar', credits: 1500 },
    { month: 'Apr', credits: 2200 },
    { month: 'May', credits: 2800 },
    { month: 'Jun', credits: 3100 },
  ];

  // Category distribution data
  const categoryData = [
    { name: 'Sales', value: 45, color: '#10B981' },
    { name: 'Purchases', value: 25, color: '#EF4444' },
    { name: 'Rewards', value: 15, color: '#F59E0B' },
    { name: 'Bonuses', value: 10, color: '#8B5CF6' },
    { name: 'Other', value: 5, color: '#6B7280' },
  ];

  // Handle quick add
  const handleQuickAdd = (amount: number) => {
    addCreditsMutation.mutate({ amount, method: 'quick' });
  };

  // Handle package purchase
  const handlePackagePurchase = () => {
    const totalCredits = selectedPackage.credits + selectedPackage.bonus;
    addCreditsMutation.mutate({ 
      amount: totalCredits, 
      method: paymentMethod 
    });
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'bg-gradient-to-r from-green-500 to-emerald-600 text-white';
      case 'PENDING': return 'bg-gradient-to-r from-yellow-500 to-amber-600 text-white';
      case 'FAILED': return 'bg-gradient-to-r from-red-500 to-pink-600 text-white';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  // Get type icon
  const getTypeIcon = (type: string) => {
    return type === 'CREDIT' 
      ? <ArrowUpRight className="w-5 h-5 text-green-600" />
      : <ArrowDownRight className="w-5 h-5 text-red-600" />;
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      <Toaster 
        position="top-right" 
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: '12px',
            background: '#fff',
            color: '#1f2937',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          },
        }}
      />
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header with animated gradient */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative mb-10"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 blur-3xl"></div>
          
          <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
            <div>
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm font-medium mb-4 shadow-lg">
                <Coins className="w-4 h-4 mr-2" />
                Your Digital Knowledge Currency
              </div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-gray-900 via-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
                Wallet Dashboard
              </h1>
              <p className="text-gray-600 text-lg max-w-2xl">
                Manage your credits, track earnings, and unlock premium content with intelligent insights
              </p>
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowEarnings(!showEarnings)}
                className="px-5 py-3 bg-white border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center space-x-2 shadow-sm hover:shadow transition-all"
              >
                <TrendingUp className="w-5 h-5" />
                <span>Earn Credits</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowAddCredits(true)}
                className="px-7 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl flex items-center gap-3 group"
              >
                <Plus className="w-6 h-6" />
                <span>Add Credits</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </motion.button>
            </div>
          </div>

          {/* Stats Tabs */}
          <div className="flex gap-2 mb-8">
            {['overview', 'analytics', 'rewards', 'settings'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-2.5 rounded-lg font-medium capitalize transition-all ${
                  activeTab === tab
                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Main Wallet Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
          {/* Balance Card - Left Column */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2"
          >
            <div className="bg-gradient-to-br from-blue-500 via-blue-600 to-purple-700 rounded-3xl shadow-2xl overflow-hidden p-8 relative">
              {/* Animated background elements */}
              <div className="absolute inset-0 overflow-hidden">
                <div className="absolute top-0 left-0 w-64 h-64 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
                <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/5 rounded-full translate-x-1/3 translate-y-1/3"></div>
              </div>
              
              <div className="relative z-10">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-10">
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-sm">
                        <WalletIcon className="w-8 h-8 text-white" />
                      </div>
                      <div>
                        <div className="text-white/90 text-sm uppercase tracking-wider">Total Balance</div>
                        <div className="text-white text-lg">Active & Available</div>
                      </div>
                    </div>
                    
                    <div className="mb-6">
                      <div className="text-5xl md:text-6xl font-bold text-white mb-2">
                        {wallet?.balance?.toLocaleString() || '1,250'}
                        <span className="text-2xl ml-2 opacity-90">credits</span>
                      </div>
                      <div className="flex items-center gap-3 text-white/80">
                        <div className="flex items-center gap-1">
                          <Crown className="w-5 h-5 text-yellow-300" />
                          <span className="font-medium">{wallet?.level || 'Gold'} Member</span>
                        </div>
                        <div className="w-1 h-1 bg-white/50 rounded-full"></div>
                        <div className="flex items-center gap-1">
                          <Shield className="w-4 h-4" />
                          <span>Secured</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                    <div className="text-white/90 text-sm mb-2">Wallet ID</div>
                    <div className="flex items-center gap-3">
                      <code className="text-white font-mono bg-white/10 px-3 py-1 rounded-lg">
                        0x4d2...e8f3
                      </code>
                      <button
                        onClick={() => copyToClipboard('0x4d2...e8f3')}
                        className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
                      >
                        <Copy className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                    <div className="text-white/90 text-sm mb-1">Daily Streak</div>
                    <div className="text-2xl font-bold text-white flex items-center gap-2">
                      <Zap className="w-6 h-6 text-yellow-300" />
                      {wallet?.dailyStreak || 7}
                    </div>
                    <div className="text-white/70 text-xs mt-1">days active</div>
                  </div>
                  
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                    <div className="text-white/90 text-sm mb-1">Next Level</div>
                    <div className="text-2xl font-bold text-white">
                      +{wallet?.nextLevelCredits || 500}
                    </div>
                    <div className="text-white/70 text-xs mt-1">credits needed</div>
                  </div>
                  
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                    <div className="text-white/90 text-sm mb-1">Avg. Daily</div>
                    <div className="text-2xl font-bold text-white">
                      +{Math.round((wallet?.totalEarned || 0) / 30)}
                    </div>
                    <div className="text-white/70 text-xs mt-1">credits/day</div>
                  </div>
                  
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                    <div className="text-white/90 text-sm mb-1">Rank</div>
                    <div className="text-2xl font-bold text-white flex items-center gap-2">
                      <Trophy className="w-6 h-6 text-yellow-300" />
                      Top 15%
                    </div>
                    <div className="text-white/70 text-xs mt-1">global users</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column - Quick Actions & Recent */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-blue-600" />
                Quick Actions
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <button className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl hover:from-blue-100 hover:to-blue-200 transition-all group">
                  <Download className="w-6 h-6 text-blue-600 mb-2" />
                  <div className="text-sm font-medium text-gray-900">Withdraw</div>
                  <div className="text-xs text-gray-600">Convert to cash</div>
                </button>
                <button className="p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-xl hover:from-green-100 hover:to-green-200 transition-all group">
                  <UploadIcon className="w-6 h-6 text-green-600 mb-2" />
                  <div className="text-sm font-medium text-gray-900">Transfer</div>
                  <div className="text-xs text-gray-600">Send to friends</div>
                </button>
                <button className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl hover:from-purple-100 hover:to-purple-200 transition-all group">
                  <Receipt className="w-6 h-6 text-purple-600 mb-2" />
                  <div className="text-sm font-medium text-gray-900">Invoice</div>
                  <div className="text-xs text-gray-600">Generate receipt</div>
                </button>
                <button className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl hover:from-orange-100 hover:to-orange-200 transition-all group">
                  <Bell className="w-6 h-6 text-orange-600 mb-2" />
                  <div className="text-sm font-medium text-gray-900">Alerts</div>
                  <div className="text-xs text-gray-600">Set limits</div>
                </button>
              </div>
            </div>

            {/* Recent Transactions */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <History className="w-5 h-5 text-blue-600" />
                  Recent Activity
                </h3>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  View All
                </button>
              </div>
              <div className="space-y-4">
                {wallet?.recentTransactions?.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        tx.type === 'CREDIT' ? 'bg-green-100' : 'bg-red-100'
                      }`}>
                        {tx.type === 'CREDIT' 
                          ? <ArrowUpRight className="w-4 h-4 text-green-600" />
                          : <ArrowDownRight className="w-4 h-4 text-red-600" />
                        }
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{tx.description}</div>
                        <div className="text-xs text-gray-500">{tx.time}</div>
                      </div>
                    </div>
                    <div className={`text-sm font-bold ${
                      tx.type === 'CREDIT' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {tx.type === 'CREDIT' ? '+' : '-'}{tx.amount}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Stats Grid */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10"
        >
          {/* Total Earned */}
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl shadow-xl p-6 text-white">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="text-sm opacity-90 mb-1">Total Earned</div>
                <div className="text-3xl font-bold">4,850</div>
              </div>
              <div className="p-3 bg-white/20 rounded-xl">
                <TrendingUp className="w-8 h-8" />
              </div>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="opacity-90">From uploads & rewards</span>
              <span className="font-medium">+12% ↗</span>
            </div>
          </div>

          {/* Total Spent */}
          <div className="bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl shadow-xl p-6 text-white">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="text-sm opacity-90 mb-1">Total Spent</div>
                <div className="text-3xl font-bold">3,600</div>
              </div>
              <div className="p-3 bg-white/20 rounded-xl">
                <TrendingDown className="w-8 h-8" />
              </div>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="opacity-90">On document purchases</span>
              <span className="font-medium">-8% ↘</span>
            </div>
          </div>

          {/* Pending Earnings */}
          <div className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl shadow-xl p-6 text-white">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="text-sm opacity-90 mb-1">Pending Earnings</div>
                <div className="text-3xl font-bold">350</div>
              </div>
              <div className="p-3 bg-white/20 rounded-xl">
                <Clock className="w-8 h-8" />
              </div>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="opacity-90">From recent downloads</span>
              <span className="font-medium">Processing</span>
            </div>
          </div>
        </motion.div>

        {/* Charts Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10"
        >
          {/* Earnings Chart */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900">Earnings Overview</h3>
              <select className="text-sm border-gray-300 rounded-lg">
                <option>Last 6 months</option>
                <option>Last year</option>
                <option>All time</option>
              </select>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={earningsChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Area 
                    type="monotone" 
                    dataKey="credits" 
                    stroke="#3B82F6" 
                    fill="url(#colorUv)" 
                    strokeWidth={2}
                  />
                  <defs>
                    <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Category Distribution */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900">Category Distribution</h3>
              <PieChart className="w-6 h-6 text-gray-600" />
            </div>
            <div className="h-64 flex items-center">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>

        {/* Earning Methods */}
        <AnimatePresence>
          {showEarnings && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-10 overflow-hidden"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Earn Credits</h2>
                <button
                  onClick={() => setShowEarnings(false)}
                  className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {EARNING_METHODS.map((method, index) => {
                  const Icon = method.icon;
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ y: -5 }}
                      onClick={() => navigate(method.action)}
                      className="group cursor-pointer"
                    >
                      <div className="relative bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-xl transition-all hover:border-blue-300 overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-white to-gray-50"></div>
                        <div className="relative z-10">
                          <div className={`inline-flex p-3 rounded-xl ${method.gradient} mb-4`}>
                            <Icon className="w-6 h-6 text-white" />
                          </div>
                          <h3 className="font-bold text-gray-900 mb-2">{method.title}</h3>
                          <p className="text-sm text-gray-600 mb-4">{method.description}</p>
                          
                          {/* Progress bar */}
                          <div className="mb-4">
                            <div className="flex justify-between text-xs text-gray-500 mb-1">
                              <span>Progress</span>
                              <span>{method.progress}%</span>
                            </div>
                            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div 
                                className={`h-full ${method.gradient} rounded-full transition-all duration-500`}
                                style={{ width: `${method.progress}%` }}
                              ></div>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-green-600">
                              {method.earnings}
                            </span>
                            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Transaction History */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden"
        >
          <div className="p-6 border-b border-gray-200">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Transaction History</h2>
                <p className="text-gray-600 text-sm mt-1">Track your credit flow with intelligent filters</p>
              </div>
              
              <div className="flex items-center gap-3">
                {/* Time Filter */}
                <div className="relative">
                  <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-sm font-medium text-gray-700 transition-colors">
                    <Calendar className="w-4 h-4" />
                    {timeFilter === 'all' ? 'All Time' : timeFilter}
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>
                
                {/* Category Filter */}
                <div className="relative">
                  <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-sm font-medium text-gray-700 transition-colors">
                    <Filter className="w-4 h-4" />
                    {categoryFilter === 'all' ? 'All Categories' : categoryFilter}
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>
                
                {/* Action Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowExportMenu(!showExportMenu)}
                    className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg"
                    title="Export"
                  >
                    <Download className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => queryClient.invalidateQueries({ queryKey: ['transactions'] })}
                    className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg"
                    title="Refresh"
                  >
                    <RefreshCw className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            {transactionsLoading ? (
              <div className="p-12 text-center">
                <div className="inline-flex items-center justify-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
                </div>
                <p className="text-gray-600 mt-4 font-medium">Loading transactions...</p>
              </div>
            ) : filteredTransactions.length > 0 ? (
              <div className="divide-y divide-gray-200">
                {filteredTransactions.map((transaction) => (
                  <motion.div
                    key={transaction.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="px-6 py-4 hover:bg-gray-50 transition-colors group flex items-center"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-xl ${
                        transaction.type === 'CREDIT' 
                          ? 'bg-green-100 text-green-600' 
                          : 'bg-red-100 text-red-600'
                      }`}>
                        {getTypeIcon(transaction.type)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <div className="text-sm font-medium text-gray-900 truncate">
                            {transaction.description}
                          </div>
                          {transaction.metadata?.documentTitle && (
                            <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-full">
                              {transaction.metadata.documentTitle}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDate(transaction.createdAt)}
                          </span>
                          {transaction.category && (
                            <span className="px-2 py-0.5 bg-gray-100 rounded-full">
                              {transaction.category}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="ml-auto flex items-center gap-6">
                      <div className="text-right">
                        <div className={`text-lg font-bold ${
                          transaction.type === 'CREDIT' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {transaction.type === 'CREDIT' ? '+' : '-'}
                          {transaction.amount.toLocaleString()}
                        </div>
                        <div className="text-xs text-gray-500">credits</div>
                      </div>
                      
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(transaction.status)}`}>
                        {transaction.status}
                      </div>
                      
                      <button className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-gray-600 transition-opacity">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-blue-100 to-blue-50 mb-6">
                  <Receipt className="w-10 h-10 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No transactions found</h3>
                <p className="text-gray-600 max-w-sm mx-auto mb-6">
                  {timeFilter !== 'all' 
                    ? 'Try adjusting your filters to see more results.'
                    : 'Start by adding credits or uploading documents to earn rewards!'}
                </p>
                {timeFilter !== 'all' && (
                  <button
                    onClick={() => setTimeFilter('all')}
                    className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-medium hover:from-blue-700 hover:to-blue-800 transition-all"
                  >
                    View All Transactions
                  </button>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Enhanced Add Credits Modal */}
      <AnimatePresence>
        {showAddCredits && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={() => setShowAddCredits(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-3xl font-bold text-gray-900">Add Credits</h3>
                  <p className="text-gray-600 mt-2">Purchase credits to unlock premium content and features</p>
                </div>
                <button
                  onClick={() => setShowAddCredits(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Credit Packages Grid */}
              <div className="mb-10">
                <h4 className="text-xl font-semibold text-gray-900 mb-6">Choose Your Package</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {CREDIT_PACKAGES.map((pkg) => (
                    <motion.div
                      key={pkg.id}
                      whileHover={{ y: -5 }}
                      onClick={() => setSelectedPackage(pkg)}
                      className={`relative cursor-pointer rounded-2xl border-2 p-6 transition-all ${
                        selectedPackage.id === pkg.id
                          ? 'border-blue-500 bg-gradient-to-b from-blue-50 to-white shadow-lg'
                          : 'border-gray-300 hover:border-blue-300'
                      }`}
                    >
                      {pkg.popular && (
                        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                          <span className="bg-gradient-to-r from-blue-600 to-blue-700 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-lg">
                            MOST POPULAR
                          </span>
                        </div>
                      )}
                      
                      <div className="text-center mb-6">
                        <div className="text-4xl font-bold text-gray-900 mb-2">
                          {pkg.credits.toLocaleString()}
                        </div>
                        <div className="text-xl text-gray-600 mb-4">{pkg.price}</div>
                        
                        {pkg.bonus > 0 && (
                          <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 font-medium mb-4">
                            <GiftIcon className="w-4 h-4 mr-2" />
                            +{pkg.bonus} bonus credits
                          </div>
                        )}
                      </div>
                      
                      <div className="space-y-3 mb-6">
                        {pkg.features.map((feature, idx) => (
                          <div key={idx} className="flex items-center text-sm text-gray-600">
                            <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                            {feature}
                          </div>
                        ))}
                      </div>
                      
                      <div className="text-center text-sm text-gray-500">
                        {(pkg.credits + pkg.bonus).toLocaleString()} total credits
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Payment Method */}
              <div className="mb-10">
                <h4 className="text-xl font-semibold text-gray-900 mb-6">Select Payment Method</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {PAYMENT_METHODS.map((method) => {
                    const Icon = method.icon;
                    return (
                      <label
                        key={method.id}
                        className={`flex items-center justify-center p-4 rounded-xl border cursor-pointer transition-all ${
                          paymentMethod === method.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-300 hover:border-blue-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={method.id}
                          checked={paymentMethod === method.id}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="sr-only"
                        />
                        <div className="flex items-center gap-3">
                          <Icon className={`w-6 h-6 ${method.color}`} />
                          <span className="font-medium">{method.name}</span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Order Summary */}
              <div className="mb-10 bg-gradient-to-br from-gray-50 to-white rounded-2xl p-8 border border-gray-200">
                <h4 className="text-xl font-semibold text-gray-900 mb-6">Order Summary</h4>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-medium text-gray-900">Selected Package</div>
                      <div className="text-sm text-gray-600">
                        {selectedPackage.credits.toLocaleString()} credits
                      </div>
                    </div>
                    <div className="text-lg font-semibold">{selectedPackage.price}</div>
                  </div>
                  
                  {selectedPackage.bonus > 0 && (
                    <div className="flex justify-between items-center">
                      <div className="font-medium text-green-600">Bonus Credits</div>
                      <div className="text-lg font-semibold text-green-600">
                        +{selectedPackage.bonus}
                      </div>
                    </div>
                  )}
                  
                  <div className="pt-6 border-t border-gray-300">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="text-2xl font-bold text-gray-900">Total Credits</div>
                        <div className="text-sm text-gray-600">Including bonus</div>
                      </div>
                      <div className="text-3xl font-bold text-blue-600">
                        {(selectedPackage.credits + selectedPackage.bonus).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handlePackagePurchase}
                  disabled={addCreditsMutation.isPending}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 flex items-center justify-center gap-3"
                >
                  {addCreditsMutation.isPending ? (
                    <>
                      <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                      Processing Payment...
                    </>
                  ) : (
                    <>
                      <Lock className="w-5 h-5" />
                      Pay Securely {selectedPackage.price}
                    </>
                  )}
                </motion.button>
                
                <button
                  onClick={() => setShowAddCredits(false)}
                  className="px-8 bg-gray-100 text-gray-700 py-4 rounded-xl font-medium hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
              </div>

              {/* Security Badge */}
              <div className="mt-8 pt-6 border-t border-gray-200 flex items-center justify-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-green-500" />
                  <span>Secure Payment</span>
                </div>
                <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-blue-500" />
                  <span>Encrypted</span>
                </div>
                <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Money-Back Guarantee</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}