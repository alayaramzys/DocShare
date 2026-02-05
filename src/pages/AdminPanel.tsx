import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../api/admin.api';
import { Navbar } from '../components/Navbar';
import { 
  Users, FileText, Flag, TrendingUp, Check, X, Trash2, 
  Search, Filter, ChevronRight, Download, Eye, MoreVertical,
  AlertCircle, Clock, CheckCircle, XCircle, UserCheck, FileCheck
} from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';

// Type definitions (add these if not already defined)
interface User {
  id: string;
  username: string;
  email: string;
  role: 'ADMIN' | 'USER';
  credits: number;
  createdAt?: string;
}

interface Document {
  id: string;
  title: string;
  category: string;
  uploaderUsername: string;
  status: 'APPROVED' | 'PENDING' | 'REJECTED';
  createdAt?: string;
}

interface Report {
  id: string;
  reason: string;
  description: string;
  documentId: string;
  reporterUsername: string;
  status: 'PENDING' | 'RESOLVED';
  createdAt: string;
}

interface Stats {
  totalUsers: number;
  totalDocuments: number;
  totalTransactions: number;
  totalReports: number;
}

export function AdminPanel() {
  const [activeTab, setActiveTab] = useState<'stats' | 'users' | 'documents' | 'reports'>('stats');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const queryClient = useQueryClient();

  const { data: stats, isLoading: statsLoading } = useQuery<Stats>({
    queryKey: ['admin-stats'],
    queryFn: adminApi.getStatistics,
  });

  const { data: usersData, isLoading: usersLoading } = useQuery<{ content: User[] }>({
    queryKey: ['admin-users'],
    queryFn: () => adminApi.getAllUsers(),
    enabled: activeTab === 'users',
  });

  const { data: documentsData, isLoading: docsLoading } = useQuery<{ content: Document[] }>({
    queryKey: ['admin-documents'],
    queryFn: () => adminApi.getAllDocuments(),
    enabled: activeTab === 'documents',
  });

  const { data: reportsData, isLoading: reportsLoading } = useQuery<{ content: Report[] }>({
    queryKey: ['admin-reports'],
    queryFn: () => adminApi.getAllReports(),
    enabled: activeTab === 'reports',
  });

  // Enhanced mutation handlers with toast notifications
  const handleMutation = (mutationFn: () => Promise<any>, successMessage: string, loadingMessage?: string) => {
    const toastId = toast.loading(loadingMessage || 'Processing...');
    
    mutationFn()
      .then(() => {
        toast.success(successMessage, { id: toastId });
        queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      })
      .catch((error) => {
        toast.error(error.message || 'Operation failed', { id: toastId });
      });
  };

  const deleteUserMutation = useMutation({
    mutationFn: adminApi.deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success('User deleted successfully');
    },
    onError: (error) => toast.error(error.message || 'Failed to delete user'),
  });

  const approveDocMutation = useMutation({
    mutationFn: adminApi.approveDocument,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-documents'] });
      toast.success('Document approved');
    },
    onError: (error) => toast.error(error.message || 'Failed to approve document'),
  });

  const rejectDocMutation = useMutation({
    mutationFn: adminApi.rejectDocument,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-documents'] });
      toast.success('Document rejected');
    },
    onError: (error) => toast.error(error.message || 'Failed to reject document'),
  });

  const deleteDocMutation = useMutation({
    mutationFn: adminApi.deleteDocument,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-documents'] });
      toast.success('Document deleted');
    },
    onError: (error) => toast.error(error.message || 'Failed to delete document'),
  });

  const resolveReportMutation = useMutation({
    mutationFn: adminApi.resolveReport,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
      toast.success('Report resolved');
    },
    onError: (error) => toast.error(error.message || 'Failed to resolve report'),
  });

  // Filter functions
  const filteredUsers = usersData?.content.filter(user =>
    user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredDocuments = documentsData?.content.filter(doc =>
    (selectedStatus === 'all' || doc.status === selectedStatus) &&
    (doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
     doc.category.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const filteredReports = reportsData?.content.filter(report =>
    (selectedStatus === 'all' || report.status === selectedStatus) &&
    (report.reason.toLowerCase().includes(searchQuery.toLowerCase()) ||
     report.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED': case 'RESOLVED': return 'bg-green-50 text-green-700 ring-green-600/20';
      case 'PENDING': return 'bg-yellow-50 text-yellow-700 ring-yellow-600/20';
      case 'REJECTED': return 'bg-red-50 text-red-700 ring-red-600/20';
      default: return 'bg-gray-50 text-gray-700 ring-gray-600/20';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'APPROVED': case 'RESOLVED': return <CheckCircle className="w-4 h-4" />;
      case 'PENDING': return <Clock className="w-4 h-4" />;
      case 'REJECTED': return <XCircle className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  const getRoleColor = (role: string) => {
    return role === 'ADMIN' 
      ? 'bg-purple-50 text-purple-700 ring-purple-600/20' 
      : 'bg-blue-50 text-blue-700 ring-blue-600/20';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Toaster position="top-right" />
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                Admin Dashboard
              </h1>
              <p className="text-gray-500 mt-1">Manage your platform's content and users</p>
            </div>
            <div className="flex items-center space-x-3">
              <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center space-x-2">
                <Download className="w-4 h-4" />
                <span>Export</span>
              </button>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Users</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {statsLoading ? '...' : stats?.totalUsers || 0}
                  </p>
                </div>
                <div className="bg-blue-50 p-3 rounded-lg">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-xs text-green-600">
                <TrendingUp className="w-3 h-3 mr-1" />
                <span>12% increase</span>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Documents</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {statsLoading ? '...' : stats?.totalDocuments || 0}
                  </p>
                </div>
                <div className="bg-green-50 p-3 rounded-lg">
                  <FileText className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-xs text-green-600">
                <TrendingUp className="w-3 h-3 mr-1" />
                <span>8% increase</span>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Transactions</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {statsLoading ? '...' : stats?.totalTransactions || 0}
                  </p>
                </div>
                <div className="bg-purple-50 p-3 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-xs text-green-600">
                <TrendingUp className="w-3 h-3 mr-1" />
                <span>23% increase</span>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Reports</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {statsLoading ? '...' : stats?.totalReports || 0}
                  </p>
                </div>
                <div className="bg-red-50 p-3 rounded-lg">
                  <Flag className="w-6 h-6 text-red-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-xs text-red-600">
                <AlertCircle className="w-3 h-3 mr-1" />
                <span>Needs attention</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6 overflow-hidden">
          <div className="flex border-b border-gray-200">
            {[
              { id: 'stats', label: 'Overview', icon: TrendingUp },
              { id: 'users', label: 'Users', icon: Users },
              { id: 'documents', label: 'Documents', icon: FileText },
              { id: 'reports', label: 'Reports', icon: Flag },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center px-6 py-4 font-medium text-sm transition-all ${
                    activeTab === tab.id
                      ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Content Area */}
          <div className="p-6">
            {/* Search and Filter Bar */}
            {(activeTab === 'users' || activeTab === 'documents' || activeTab === 'reports') && (
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder={`Search ${activeTab}...`}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <select
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                      className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg appearance-none bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="all">All Status</option>
                      {activeTab === 'documents' && (
                        <>
                          <option value="APPROVED">Approved</option>
                          <option value="PENDING">Pending</option>
                          <option value="REJECTED">Rejected</option>
                        </>
                      )}
                      {activeTab === 'reports' && (
                        <>
                          <option value="PENDING">Pending</option>
                          <option value="RESOLVED">Resolved</option>
                        </>
                      )}
                    </select>
                    <ChevronRight className="absolute right-3 top-1/2 transform -translate-y-1/2 rotate-90 text-gray-400 w-4 h-4 pointer-events-none" />
                  </div>
                </div>
              </div>
            )}

            {/* Loading States */}
            {(usersLoading || docsLoading || reportsLoading) && (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && !usersLoading && (
              <div className="overflow-hidden rounded-lg border border-gray-200">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">User</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Role</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Credits</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredUsers?.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center">
                              <div className="h-10 w-10 flex-shrink-0">
                                <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                                  {user.username.charAt(0).toUpperCase()}
                                </div>
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">{user.username}</div>
                                <div className="text-sm text-gray-500">{user.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                              {user.role}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-900 font-medium">{user.credits}</div>
                            <div className="text-xs text-gray-500">credits</div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              <UserCheck className="w-3 h-3 mr-1" />
                              Active
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => {
                                  if (confirm(`Are you sure you want to delete ${user.username}?`)) {
                                    deleteUserMutation.mutate(user.id);
                                  }
                                }}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete User"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                                <MoreVertical className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Documents Tab */}
            {activeTab === 'documents' && !docsLoading && (
              <div className="space-y-4">
                {filteredDocuments?.map((doc) => (
                  <div key={doc.id} className="bg-white rounded-lg border border-gray-200 p-5 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">{doc.title}</h3>
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(doc.status)}`}>
                            {getStatusIcon(doc.status)}
                            {doc.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                          <span className="flex items-center">
                            <FileCheck className="w-4 h-4 mr-1" />
                            {doc.category}
                          </span>
                          <span>Uploaded by: {doc.uploaderUsername}</span>
                        </div>
                        {doc.createdAt && (
                          <p className="text-xs text-gray-500">
                            Uploaded: {new Date(doc.createdAt).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center space-x-2 ml-4">
                        {doc.status === 'PENDING' && (
                          <>
                            <button
                              onClick={() => approveDocMutation.mutate(doc.id)}
                              className="p-2 bg-green-100 text-green-700 hover:bg-green-200 rounded-lg transition-colors"
                              title="Approve"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => rejectDocMutation.mutate(doc.id)}
                              className="p-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition-colors"
                              title="Reject"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => {
                            if (confirm(`Delete "${doc.title}"?`)) {
                              deleteDocMutation.mutate(doc.id);
                            }
                          }}
                          className="p-2 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <button className="p-2 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors">
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Reports Tab */}
            {activeTab === 'reports' && !reportsLoading && (
              <div className="space-y-4">
                {filteredReports?.map((report) => (
                  <div key={report.id} className="bg-white rounded-lg border border-gray-200 p-5 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="p-2 bg-red-50 rounded-lg">
                            <AlertCircle className="w-5 h-5 text-red-600" />
                          </div>
                          <h3 className="text-lg font-semibold text-gray-900">{report.reason}</h3>
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                            {getStatusIcon(report.status)}
                            {report.status}
                          </span>
                        </div>
                        <p className="text-gray-700 mb-3">{report.description}</p>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span>Document ID: <span className="font-medium">{report.documentId}</span></span>
                          <span>Reported by: <span className="font-medium">{report.reporterUsername}</span></span>
                          <span className="text-gray-500">
                            {new Date(report.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        {report.status === 'PENDING' && (
                          <button
                            onClick={() => resolveReportMutation.mutate(report.id)}
                            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white text-sm font-medium rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-sm hover:shadow"
                          >
                            Resolve Report
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Empty States */}
            {((activeTab === 'users' && filteredUsers?.length === 0) ||
              (activeTab === 'documents' && filteredDocuments?.length === 0) ||
              (activeTab === 'reports' && filteredReports?.length === 0)) && (
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                  <Search className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No {activeTab} found</h3>
                <p className="text-gray-500 max-w-sm mx-auto">
                  {searchQuery || selectedStatus !== 'all' 
                    ? 'Try adjusting your search or filter to find what you\'re looking for.'
                    : `No ${activeTab} available at the moment.`}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}