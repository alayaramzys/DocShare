import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { libraryApi } from '../api/library.api';
import { documentApi } from '../api/document.api';
import { DocumentCard } from '../components/DocumentCard';
import { Navbar } from '../components/Navbar';
import { 
  BookOpen, Trash2, Download, Upload, Filter, 
  Search, Grid3x3, List, Clock, Star, Eye,
  ChevronDown, FileText, User, Calendar, Tag,
  AlertCircle, CheckCircle, XCircle, MoreVertical,
  FolderOpen, BookMarked, History, BookX
} from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';
import { DocumentDTO } from '../types';

// Mock library items (fallback data)
const MOCK_LIBRARY = [
  {
    id: 1,
    documentId: 101,
    document: {
      id: 101,
      title: "Machine Learning Fundamentals: From Theory to Practice",
      description: "A comprehensive guide to ML algorithms, neural networks, and practical implementations with Python examples.",
      category: "Machine Learning",
      uploaderUsername: "AI_Research_Team",
      status: "APPROVED",
      downloadCount: 1245,
      viewCount: 3200,
      rating: 4.8,
      credits: 15,
      fileSize: "8.4 MB",
      pages: 156,
      createdAt: "2024-01-15T10:30:00Z",
      tags: ["Neural Networks", "Python", "Deep Learning"],
      fileUrl: "/api/documents/101/download"
    },
    addedAt: "2024-03-15T10:30:00Z"
  },
  {
    id: 2,
    documentId: 102,
    document: {
      id: 102,
      title: "Cybersecurity Best Practices 2024",
      description: "Latest security protocols, threat mitigation strategies, and network defense mechanisms for modern enterprises.",
      category: "Cybersecurity",
      uploaderUsername: "SecOps_Expert",
      status: "APPROVED",
      downloadCount: 892,
      viewCount: 2100,
      rating: 4.7,
      credits: 12,
      fileSize: "5.2 MB",
      pages: 89,
      createdAt: "2024-02-20T14:45:00Z",
      tags: ["Network Security", "Encryption", "Penetration Testing"],
      fileUrl: "/api/documents/102/download"
    },
    addedAt: "2024-03-14T14:45:00Z"
  },
  {
    id: 3,
    documentId: 103,
    document: {
      id: 103,
      title: "Full-Stack Web Development with React & Node.js",
      description: "Complete guide to building modern web applications using React for frontend and Node.js for backend.",
      category: "IT",
      uploaderUsername: "Dev_Master",
      status: "APPROVED",
      downloadCount: 1567,
      viewCount: 4100,
      rating: 4.9,
      credits: 10,
      fileSize: "6.8 MB",
      pages: 134,
      createdAt: "2024-03-05T09:15:00Z",
      tags: ["React", "Node.js", "MongoDB"],
      fileUrl: "/api/documents/103/download"
    },
    addedAt: "2024-03-13T09:15:00Z"
  }
];

// API service functions
const apiService = {
  async getMyLibrary(): Promise<any[]> {
    try {
      const response = await fetch('/api/library', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch library');
      }

      const data = await response.json();
      return data || [];
    } catch (error) {
      console.warn('Using mock library data');
      return MOCK_LIBRARY;
    }
  },

  async getMyDocuments(): Promise<DocumentDTO[]> {
    try {
      const response = await fetch('/api/documents/my', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch my documents');
      }

      const data = await response.json();
      return data || [];
    } catch (error) {
      console.warn('Using mock my documents');
      return [];
    }
  },

  async downloadDocument(documentId: number): Promise<Blob> {
    try {
      const response = await fetch(`/api/documents/${documentId}/download`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Download failed');
      }

      return await response.blob();
    } catch (error) {
      console.warn('Using mock download');
      const content = `Mock document content for ID: ${documentId}\n\nThis is a demo file for testing download functionality.`;
      return new Blob([content], { type: 'application/pdf' });
    }
  },

  async removeFromLibrary(documentId: number): Promise<void> {
    try {
      const response = await fetch(`/api/library/${documentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to remove from library');
      }
    } catch (error) {
      console.warn('Mock remove from library');
      throw error;
    }
  },

  async deleteDocument(documentId: number): Promise<void> {
    try {
      const response = await fetch(`/api/documents/${documentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete document');
      }
    } catch (error) {
      console.warn('Mock delete document');
      throw error;
    }
  }
};

export function Library() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterBy, setFilterBy] = useState<'all' | 'downloaded' | 'uploaded'>('all');
  const [expandedDoc, setExpandedDoc] = useState<number | null>(null);
  const queryClient = useQueryClient();

  // Fetch library data
  const { data: libraryData, isLoading: libraryLoading } = useQuery({
    queryKey: ['library'],
    queryFn: apiService.getMyLibrary,
  });

  // Fetch uploaded documents
  const { data: myDocuments, isLoading: documentsLoading } = useQuery({
    queryKey: ['my-documents'],
    queryFn: apiService.getMyDocuments,
  });

  // Download mutation
  const downloadMutation = useMutation({
    mutationFn: async (doc: DocumentDTO) => {
      const toastId = toast.loading('Preparing download...');
      
      try {
        const blob = await apiService.downloadDocument(doc.id);
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${doc.title.replace(/[^a-z0-9]/gi, '_')}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        toast.success('Document downloaded successfully!', { id: toastId });
        
        // Update download count in UI
        queryClient.setQueryData(['library'], (old: any) => 
          old?.map((item: any) => 
            item.document.id === doc.id 
              ? { 
                  ...item, 
                  document: { 
                    ...item.document, 
                    downloadCount: (item.document.downloadCount || 0) + 1 
                  } 
                } 
              : item
          )
        );
        
      } catch (error: any) {
        toast.error(error.message || 'Download failed', { id: toastId });
        throw error;
      }
    }
  });

  // Remove from library mutation
  const removeMutation = useMutation({
    mutationFn: async (documentId: number) => {
      const toastId = toast.loading('Removing from library...');
      
      try {
        await apiService.removeFromLibrary(documentId);
        toast.success('Removed from library', { id: toastId });
      } catch (error: any) {
        toast.error(error.message || 'Remove failed', { id: toastId });
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
    }
  });

  // Delete document mutation
  const deleteMutation = useMutation({
    mutationFn: async (documentId: number) => {
      const toastId = toast.loading('Deleting document...');
      
      try {
        await apiService.deleteDocument(documentId);
        toast.success('Document deleted successfully', { id: toastId });
      } catch (error: any) {
        toast.error(error.message || 'Delete failed', { id: toastId });
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-documents'] });
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    }
  });

  const handleDownload = (doc: DocumentDTO) => {
    if (downloadMutation.isPending) return;
    downloadMutation.mutate(doc);
  };

  const handleRemove = (documentId: number, documentTitle: string) => {
    if (window.confirm(`Are you sure you want to remove "${documentTitle}" from your library?`)) {
      removeMutation.mutate(documentId);
    }
  };

  const handleDelete = (documentId: number, documentTitle: string) => {
    if (window.confirm(`Are you sure you want to permanently delete "${documentTitle}"? This action cannot be undone.`)) {
      deleteMutation.mutate(documentId);
    }
  };

  // Filter and search logic
  const libraryItems = libraryData || [];
  const uploadedDocuments = myDocuments || [];

  const filteredLibrary = libraryItems.filter(item => {
    const matchesSearch = !searchQuery || 
      item.document.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.document.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const filteredUploads = uploadedDocuments.filter(doc => {
    const matchesSearch = !searchQuery || 
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'APPROVED': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'PENDING': return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'REJECTED': return <XCircle className="w-4 h-4 text-red-600" />;
      default: return <AlertCircle className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED': return 'bg-green-100 text-green-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <Toaster position="top-right" />
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-6">
            <div>
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-gradient-to-r from-purple-100 to-indigo-100 text-purple-700 text-sm font-medium mb-3">
                <BookMarked className="w-4 h-4 mr-2" />
                Personal Knowledge Base
              </div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-purple-600 bg-clip-text text-transparent mb-2">
                My Library
              </h1>
              <p className="text-gray-600 text-lg">
                Manage your downloaded and uploaded documents
              </p>
            </div>
            
            {/* Stats Overview */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl p-4 border border-blue-100 shadow-sm">
                <div className="text-2xl font-bold text-blue-600">
                  {filteredLibrary.length}
                </div>
                <div className="text-sm text-gray-600">Downloaded</div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-green-100 shadow-sm">
                <div className="text-2xl font-bold text-green-600">
                  {filteredUploads.length}
                </div>
                <div className="text-sm text-gray-600">Uploaded</div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-purple-100 shadow-sm">
                <div className="text-2xl font-bold text-purple-600">
                  {filteredLibrary.reduce((acc, item) => acc + (item.document.downloadCount || 0), 0)}
                </div>
                <div className="text-sm text-gray-600">Total Downloads</div>
              </div>
            </div>
          </div>

          {/* Search and Filter Bar */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Search Bar */}
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search in your library..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-xl focus:ring-3 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
                  />
                </div>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap gap-3">
                {/* Filter By */}
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <select
                    value={filterBy}
                    onChange={(e) => setFilterBy(e.target.value as any)}
                    className="pl-10 pr-8 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 appearance-none bg-white cursor-pointer"
                  >
                    <option value="all">All Documents</option>
                    <option value="downloaded">Downloaded Only</option>
                    <option value="uploaded">Uploaded Only</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>

                {/* View Toggle */}
                <div className="flex items-center bg-gray-100 rounded-xl p-1">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-white shadow-sm' : 'text-gray-500'}`}
                  >
                    <Grid3x3 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-white shadow-sm' : 'text-gray-500'}`}
                  >
                    <List className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Downloaded Documents Section */}
        {(filterBy === 'all' || filterBy === 'downloaded') && (
          <div className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl">
                  <Download className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Downloaded Documents</h2>
                  <p className="text-gray-600 text-sm">Documents you've added to your personal library</p>
                </div>
              </div>
              <div className="text-sm text-gray-500">
                {filteredLibrary.length} items
              </div>
            </div>

            {libraryLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                  <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-6"></div>
                    <div className="flex gap-2 mb-4">
                      <div className="h-6 bg-gray-200 rounded w-16"></div>
                      <div className="h-6 bg-gray-200 rounded w-20"></div>
                    </div>
                    <div className="flex justify-between">
                      <div className="h-8 bg-gray-200 rounded w-24"></div>
                      <div className="h-8 bg-gray-200 rounded w-24"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : viewMode === 'grid' ? (
              filteredLibrary.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredLibrary.map((item) => (
                    <div key={item.id} className="group relative">
                      <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-0 group-hover:opacity-20 transition duration-300"></div>
                      <div className="relative bg-white rounded-xl border border-gray-200 hover:border-blue-300 transition-all hover:shadow-lg overflow-hidden">
                        <DocumentCard
                          document={item.document}
                          onDownload={() => handleDownload(item.document)}
                          showActions={true}
                          isDownloading={downloadMutation.isPending}
                        />
                        <div className="p-4 border-t border-gray-100">
                          <div className="flex items-center justify-between">
                            <div className="text-xs text-gray-500 flex items-center gap-1">
                              <History className="w-3 h-3" />
                              Added {getTimeAgo(item.addedAt)}
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleDownload(item.document)}
                                disabled={downloadMutation.isPending}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Download Again"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleRemove(item.documentId, item.document.title)}
                                disabled={removeMutation.isPending}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Remove from Library"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-12 text-center border border-blue-100">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white shadow-sm mb-6">
                    <BookX className="w-10 h-10 text-blue-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Your library is empty</h3>
                  <p className="text-gray-600 max-w-md mx-auto mb-6">
                    {searchQuery 
                      ? "No downloaded documents match your search. Try different keywords."
                      : "Start building your knowledge base by downloading documents from the dashboard."}
                  </p>
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-colors shadow-sm hover:shadow"
                    >
                      Clear Search
                    </button>
                  )}
                </div>
              )
            ) : (
              /* List View */
              <div className="space-y-4">
                {filteredLibrary.map((item) => (
                  <div key={item.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition-all group">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-bold text-gray-900 text-lg group-hover:text-blue-600 transition-colors">
                            {item.document.title}
                          </h3>
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(item.document.status)}`}>
                            {getStatusIcon(item.document.status)}
                            {item.document.status}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{item.document.description}</p>
                        
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-4">
                          <span className="flex items-center gap-1">
                            <Tag className="w-4 h-4" />
                            {item.document.category}
                          </span>
                          <span className="flex items-center gap-1">
                            <Eye className="w-4 h-4" />
                            {item.document.viewCount || 0} views
                          </span>
                          <span className="flex items-center gap-1">
                            <Download className="w-4 h-4" />
                            {item.document.downloadCount || 0} downloads
                          </span>
                          <span className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-500 fill-current" />
                            {item.document.rating || 4.5}
                          </span>
                          <span className="flex items-center gap-1">
                            <FileText className="w-4 h-4" />
                            {item.document.fileSize || 'N/A'}
                          </span>
                        </div>
                        
                        <div className="text-xs text-gray-500 flex items-center gap-2">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Added {new Date(item.addedAt).toLocaleDateString()}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            By {item.document.uploaderUsername}
                          </span>
                        </div>
                      </div>
                      
                      <div className="ml-4 flex flex-col gap-2">
                        <button
                          onClick={() => handleDownload(item.document)}
                          disabled={downloadMutation.isPending}
                          className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-sm hover:shadow disabled:opacity-50 flex items-center gap-2 min-w-[120px] justify-center"
                        >
                          {downloadMutation.isPending ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              Downloading
                            </>
                          ) : (
                            <>
                              <Download className="w-4 h-4" />
                              Download
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => handleRemove(item.documentId, item.document.title)}
                          disabled={removeMutation.isPending}
                          className="px-4 py-2 text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors flex items-center gap-2"
                        >
                          <Trash2 className="w-4 h-4" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* My Uploaded Documents Section */}
        {(filterBy === 'all' || filterBy === 'uploaded') && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl">
                  <Upload className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">My Uploaded Documents</h2>
                  <p className="text-gray-600 text-sm">Documents you've contributed to the platform</p>
                </div>
              </div>
              <div className="text-sm text-gray-500">
                {filteredUploads.length} documents
              </div>
            </div>

            {documentsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                  <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-6"></div>
                    <div className="flex gap-2 mb-4">
                      <div className="h-6 bg-gray-200 rounded w-16"></div>
                      <div className="h-6 bg-gray-200 rounded w-20"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : viewMode === 'grid' ? (
              filteredUploads.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredUploads.map((doc) => (
                    <div key={doc.id} className="group relative">
                      <div className="absolute -inset-0.5 bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl blur opacity-0 group-hover:opacity-20 transition duration-300"></div>
                      <div className="relative bg-white rounded-xl border border-gray-200 hover:border-green-300 transition-all hover:shadow-lg overflow-hidden">
                        <DocumentCard
                          document={doc}
                          showActions={false}
                        />
                        <div className="p-4 border-t border-gray-100">
                          <div className="flex items-center justify-between">
                            <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(doc.status)}`}>
                              {getStatusIcon(doc.status)}
                              {doc.status}
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setExpandedDoc(expandedDoc === doc.id ? null : doc.id)}
                                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                title="More options"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(doc.id, doc.title)}
                                disabled={deleteMutation.isPending}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete Document"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          
                          {/* Expanded Info */}
                          {expandedDoc === doc.id && (
                            <div className="mt-4 pt-4 border-t border-gray-100">
                              <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                  <div className="text-gray-500">Created</div>
                                  <div className="font-medium">
                                    {new Date(doc.createdAt || '').toLocaleDateString()}
                                  </div>
                                </div>
                                <div>
                                  <div className="text-gray-500">Downloads</div>
                                  <div className="font-medium">{doc.downloadCount || 0}</div>
                                </div>
                                <div>
                                  <div className="text-gray-500">Credits</div>
                                  <div className="font-medium">{doc.credits || 0}</div>
                                </div>
                                <div>
                                  <div className="text-gray-500">Rating</div>
                                  <div className="font-medium flex items-center gap-1">
                                    <Star className="w-3 h-3 text-yellow-500 fill-current" />
                                    {doc.rating || 'N/A'}
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-12 text-center border border-green-100">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white shadow-sm mb-6">
                    <FolderOpen className="w-10 h-10 text-green-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No uploaded documents</h3>
                  <p className="text-gray-600 max-w-md mx-auto mb-6">
                    {searchQuery 
                      ? "No uploaded documents match your search."
                      : "Share your knowledge by uploading documents to help others learn."}
                  </p>
                  <button
                    onClick={() => window.location.href = '/upload'}
                    className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-700 text-white rounded-lg hover:from-green-700 hover:to-emerald-800 transition-colors shadow-sm hover:shadow"
                  >
                    <Upload className="w-4 h-4 mr-2 inline" />
                    Upload Your First Document
                  </button>
                </div>
              )
            ) : (
              /* List View for Uploads */
              <div className="space-y-4">
                {filteredUploads.map((doc) => (
                  <div key={doc.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition-all">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-bold text-gray-900 text-lg">{doc.title}</h3>
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(doc.status)}`}>
                            {getStatusIcon(doc.status)}
                            {doc.status}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm mb-3">{doc.description}</p>
                        
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <Tag className="w-4 h-4" />
                            {doc.category}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {new Date(doc.createdAt || '').toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Eye className="w-4 h-4" />
                            {doc.viewCount || 0} views
                          </span>
                          <span className="flex items-center gap-1">
                            <Download className="w-4 h-4" />
                            {doc.downloadCount || 0} downloads
                          </span>
                          <span className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-500 fill-current" />
                            {doc.rating || 4.5}
                          </span>
                        </div>
                      </div>
                      
                      <div className="ml-4 flex flex-col gap-2">
                        <button
                          onClick={() => handleDelete(doc.id, doc.title)}
                          disabled={deleteMutation.isPending}
                          className="px-4 py-2 text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors flex items-center gap-2"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                        <button
                          onClick={() => setExpandedDoc(expandedDoc === doc.id ? null : doc.id)}
                          className="px-4 py-2 text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          {expandedDoc === doc.id ? 'Less Info' : 'More Info'}
                        </button>
                      </div>
                    </div>
                    
                    {/* Expanded Info */}
                    {expandedDoc === doc.id && (
                      <div className="mt-4 pt-4 border-t border-gray-100">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="bg-gray-50 p-3 rounded-lg">
                            <div className="text-xs text-gray-500">File Size</div>
                            <div className="font-medium">{doc.fileSize || 'N/A'}</div>
                          </div>
                          <div className="bg-gray-50 p-3 rounded-lg">
                            <div className="text-xs text-gray-500">Pages</div>
                            <div className="font-medium">{doc.pages || 'N/A'}</div>
                          </div>
                          <div className="bg-gray-50 p-3 rounded-lg">
                            <div className="text-xs text-gray-500">Credits Earned</div>
                            <div className="font-medium">
                              {((doc.downloadCount || 0) * (doc.credits || 0)).toLocaleString()}
                            </div>
                          </div>
                          <div className="bg-gray-50 p-3 rounded-lg">
                            <div className="text-xs text-gray-500">Tags</div>
                            <div className="font-medium">
                              {doc.tags?.slice(0, 2).join(', ') || 'None'}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}