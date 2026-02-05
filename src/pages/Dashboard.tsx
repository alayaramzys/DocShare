import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { documentApi } from '../api/document.api';
import { libraryApi } from '../api/library.api';
import { reportApi } from '../api/report.api';
import { DocumentCard } from '../components/DocumentCard';
import { CreditBadge } from '../components/CreditBadge';
import { Navbar } from '../components/Navbar';
import { DocumentDTO } from '../types';
import { 
  Search, TrendingUp, Filter, Download, AlertTriangle, 
  Star, Sparkles, Clock, Eye, BookOpen, ChevronDown,
  BarChart3, Grid3x3, List, Cpu, Shield, Code, Brain,
  Database, Network, Lock, Terminal, Zap, Cloud
} from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';

// Mock IT/ML/Cybersecurity documents
const IT_ML_CYBERSEC_DOCS: DocumentDTO[] = [
  {
    id: 101,
    title: "Machine Learning Fundamentals: From Theory to Practice",
    description: "A comprehensive guide to ML algorithms, neural networks, and practical implementations with Python examples. Covers supervised and unsupervised learning techniques.",
    category: "Machine Learning",
    uploaderUsername: "Adnen Rouatbi",
    status: "APPROVED",
    downloadCount: 1245,
    viewCount: 3200,
    rating: 4.8,
    credits: 15,
    fileSize: "8.4 MB",
    pages: 156,
    createdAt: "2024-01-15T10:30:00Z",
    tags: ["Neural Networks", "Python", "Deep Learning", "Scikit-learn"]
  },
  {
    id: 102,
    title: "Cybersecurity Best Practices 2024",
    description: "Latest security protocols, threat mitigation strategies, and network defense mechanisms for modern enterprises. Includes case studies on recent cyber attacks.",
    category: "Cybersecurity",
    uploaderUsername: "Majdi",
    status: "APPROVED",
    downloadCount: 892,
    viewCount: 2100,
    rating: 4.7,
    credits: 12,
    fileSize: "5.2 MB",
    pages: 89,
    createdAt: "2024-02-20T14:45:00Z",
    tags: ["Network Security", "Encryption", "Penetration Testing", "Zero Trust"]
  },
  {
    id: 103,
    title: "Full-Stack Web Development with React & Node.js",
    description: "Complete guide to building modern web applications using React for frontend and Node.js for backend. Includes REST APIs, authentication, and deployment.",
    category: "IT",
    uploaderUsername: "Fawzi sakhraoui",
    status: "APPROVED",
    downloadCount: 1567,
    viewCount: 4100,
    rating: 4.9,
    credits: 10,
    fileSize: "6.8 MB",
    pages: 134,
    createdAt: "2024-03-05T09:15:00Z",
    tags: ["React", "Node.js", "MongoDB", "JWT", "Docker"]
  },
  {
    id: 104,
    title: "Cloud Computing Architecture & AWS Solutions",
    description: "Designing scalable cloud infrastructure using AWS services. Covers EC2, S3, Lambda, and best practices for cloud-native applications.",
    category: "IT",
    uploaderUsername: "Dalila souissi",
    status: "APPROVED",
    downloadCount: 734,
    viewCount: 1850,
    rating: 4.6,
    credits: 14,
    fileSize: "7.1 MB",
    pages: 112,
    createdAt: "2024-01-28T16:20:00Z",
    tags: ["AWS", "Microservices", "Serverless", "DevOps", "Kubernetes"]
  },
  {
    id: 105,
    title: "Advanced Neural Networks: Transformers & Attention",
    description: "Deep dive into transformer architectures, attention mechanisms, and their applications in NLP. Includes BERT, GPT models implementation.",
    category: "Machine Learning",
    uploaderUsername: "Med bouallagui",
    status: "APPROVED",
    downloadCount: 567,
    viewCount: 1250,
    rating: 4.9,
    credits: 18,
    fileSize: "9.3 MB",
    pages: 178,
    createdAt: "2024-02-14T11:10:00Z",
    tags: ["Transformers", "NLP", "BERT", "GPT", "PyTorch"]
  },
  {
    id: 106,
    title: "Ethical Hacking & Penetration Testing Guide",
    description: "Practical guide to ethical hacking methodologies, vulnerability assessment, and penetration testing techniques for security professionals.",
    category: "Cybersecurity",
    uploaderUsername: "Med Amine Znina",
    status: "APPROVED",
    downloadCount: 645,
    viewCount: 1680,
    rating: 4.8,
    credits: 16,
    fileSize: "8.9 MB",
    pages: 145,
    createdAt: "2024-03-10T13:25:00Z",
    tags: ["Penetration Testing", "Metasploit", "OWASP", "Kali Linux", "Forensics"]
  },
  {
    id: 107,
    title: "Data Engineering with Apache Spark & Kafka",
    description: "Building real-time data pipelines using Apache Spark for processing and Kafka for streaming. Includes performance optimization techniques.",
    category: "IT",
    uploaderUsername: "Souhail silian",
    status: "APPROVED",
    downloadCount: 423,
    viewCount: 980,
    rating: 4.5,
    credits: 13,
    fileSize: "5.7 MB",
    pages: 102,
    createdAt: "2024-02-05T08:45:00Z",
    tags: ["Spark", "Kafka", "Big Data", "Scala", "Data Lakes"]
  },
  {
    id: 108,
    title: "Computer Vision: From Basics to Advanced Applications",
    description: "Complete computer vision pipeline using OpenCV and TensorFlow. Covers object detection, image segmentation, and real-time video processing.",
    category: "Machine Learning",
    uploaderUsername: "Oussama chtioui",
    status: "APPROVED",
    downloadCount: 389,
    viewCount: 920,
    rating: 4.7,
    credits: 17,
    fileSize: "10.2 MB",
    pages: 165,
    createdAt: "2024-01-20T15:30:00Z",
    tags: ["OpenCV", "TensorFlow", "YOLO", "CNN", "Object Detection"]
  },
  {
    id: 109,
    title: "Network Security & Firewall Configuration",
    description: "Comprehensive guide to network security principles, firewall setup, intrusion detection systems, and secure network architecture design.",
    category: "Cybersecurity",
    uploaderUsername: "Safa Chriaa",
    status: "APPROVED",
    downloadCount: 512,
    viewCount: 1350,
    rating: 4.6,
    credits: 11,
    fileSize: "4.8 MB",
    pages: 96,
    createdAt: "2024-02-28T10:15:00Z",
    tags: ["Firewall", "IDS/IPS", "VPN", "Network Monitoring", "Cisco"]
  },
  {
    id: 110,
    title: "DevOps CI/CD Pipeline with Jenkins & Kubernetes",
    description: "Implementing complete CI/CD pipelines using Jenkins, Docker, and Kubernetes for automated deployment and scaling.",
    category: "IT",
    uploaderUsername: "Rabiee Bouden",
    status: "APPROVED",
    downloadCount: 678,
    viewCount: 1560,
    rating: 4.8,
    credits: 15,
    fileSize: "6.3 MB", // Fixed: Changed from FileSize to fileSize
    pages: 118,
    createdAt: "2024-03-15T14:50:00Z",
    tags: ["Jenkins", "Kubernetes", "Docker", "CI/CD", "GitOps"]
  }
];

export function Dashboard() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [reportingDoc, setReportingDoc] = useState<DocumentDTO | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [reportDescription, setReportDescription] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'recent' | 'popular' | 'rating'>('recent');
  const [expandedFilter, setExpandedFilter] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [documents, setDocuments] = useState<DocumentDTO[]>([]);
  const queryClient = useQueryClient();

  // Tech-specific categories and tags
  const categories = ['All', 'IT', 'Machine Learning', 'Cybersecurity', 'Web Development', 'Cloud Computing', 'Data Science'];
  
  const techTags = [
    'Python', 'React', 'AWS', 'Neural Networks', 'Security', 'Docker',
    'Kubernetes', 'NLP', 'Penetration Testing', 'DevOps', 'Data Engineering',
    'Computer Vision', 'Node.js', 'Spark', 'OpenCV', 'Firewall', 'Jenkins'
  ];

  const { data: apiDocuments, isLoading } = useQuery({
    queryKey: ['documents', searchQuery, selectedCategory],
    queryFn: async () => {
      try {
        if (searchQuery) {
          return await documentApi.searchDocuments(searchQuery);
        }
        if (selectedCategory && selectedCategory !== 'All') {
          return await documentApi.getDocumentsByCategory(selectedCategory);
        }
        return await documentApi.getAllDocuments();
      } catch (error) {
        console.error('Error fetching documents:', error);
        // Return empty array structure if API fails
        return { content: [] };
      }
    },
    retry: 1,
  });

  // Combine API data with mock IT/ML/Cybersecurity docs
  useEffect(() => {
    const apiDocs = apiDocuments?.content || [];
    // Ensure we don't duplicate documents by filtering out mock docs that might already exist in API response
    const existingIds = new Set(apiDocs.map(doc => doc.id));
    const uniqueMockDocs = IT_ML_CYBERSEC_DOCS.filter(doc => !existingIds.has(doc.id));
    
    setDocuments([...apiDocs, ...uniqueMockDocs]);
  }, [apiDocuments]);

  // Mock trending documents (IT/ML/Cybersecurity focused)
  const trendingDocuments = documents
    .filter(doc => ['IT', 'Machine Learning', 'Cybersecurity'].includes(doc.category))
    .sort((a, b) => (b.downloadCount || 0) - (a.downloadCount || 0))
    .slice(0, 3);

  // Filter documents based on search, category, and tags
  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = searchQuery === '' || 
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (doc.description && doc.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (doc.tags && doc.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())));

    const matchesCategory = selectedCategory === '' || selectedCategory === 'All' || 
      doc.category === selectedCategory;

    const matchesTags = selectedTags.length === 0 ||
      (doc.tags && selectedTags.every(tag => doc.tags?.includes(tag)));

    return matchesSearch && matchesCategory && matchesTags;
  });

  // Sort documents
  const sortedDocuments = [...filteredDocuments].sort((a, b) => {
    if (sortBy === 'recent') {
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    }
    if (sortBy === 'popular') {
      return (b.downloadCount || 0) - (a.downloadCount || 0);
    }
    return (b.rating || 0) - (a.rating || 0);
  });

  const downloadMutation = useMutation({
    mutationFn: async (doc: DocumentDTO) => {
      try {
        await libraryApi.addToLibrary(doc.id);
        const blob = await documentApi.downloadDocument(doc.id);
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${doc.title.replace(/[^a-z0-9]/gi, '_')}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } catch (error) {
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['library'] });
      toast.success('Document downloaded successfully!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to download document');
    },
  });

  const reportMutation = useMutation({
    mutationFn: ({ docId, reason, description }: { docId: number; reason: string; description: string }) =>
      reportApi.createReport(docId, reason, description),
    onSuccess: () => {
      setReportingDoc(null);
      setReportReason('');
      setReportDescription('');
      toast.success('Report submitted successfully!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to submit report');
    },
  });

  const handleDownload = (doc: DocumentDTO) => {
    downloadMutation.mutate(doc);
  };

  const handleReport = (doc: DocumentDTO) => {
    setReportingDoc(doc);
  };

  const submitReport = () => {
    if (!reportingDoc || !reportReason.trim() || !reportDescription.trim()) {
      toast.error('Please fill all fields');
      return;
    }
    reportMutation.mutate({
      docId: reportingDoc.id,
      reason: reportReason,
      description: reportDescription,
    });
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Machine Learning': return <Brain className="w-4 h-4" />;
      case 'Cybersecurity': return <Shield className="w-4 h-4" />;
      case 'IT': return <Cpu className="w-4 h-4" />;
      case 'Web Development': return <Code className="w-4 h-4" />;
      case 'Cloud Computing': return <Cloud className="w-4 h-4" />;
      case 'Data Science': return <Database className="w-4 h-4" />;
      default: return <Terminal className="w-4 h-4" />;
    }
  };

  // Clear all filters
  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedTags([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <Toaster position="top-right" />
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="mb-12">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
            <div className="flex-1">
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 text-sm font-medium mb-4">
                <Zap className="w-4 h-4 mr-2" />
                Tech Specialization: IT, ML & Cybersecurity
              </div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-blue-600 bg-clip-text text-transparent mb-3">
                Tech Knowledge Hub
              </h1>
              <p className="text-gray-600 text-lg max-w-2xl">
                Access cutting-edge documents in Information Technology, Machine Learning, 
                and Cybersecurity from industry experts and researchers.
              </p>
            </div>
            <CreditBadge />
          </div>

          {/* Tech Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-600 mb-2">IT Documents</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {documents.filter(d => d.category === 'IT').length}
                  </p>
                </div>
                <div className="bg-white p-3 rounded-xl shadow-sm">
                  <Cpu className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-purple-600 mb-2">ML Documents</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {documents.filter(d => d.category === 'Machine Learning').length}
                  </p>
                </div>
                <div className="bg-white p-3 rounded-xl shadow-sm">
                  <Brain className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-600 mb-2">Cybersecurity</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {documents.filter(d => d.category === 'Cybersecurity').length}
                  </p>
                </div>
                <div className="bg-white p-3 rounded-xl shadow-sm">
                  <Shield className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Trending Section */}
          {trendingDocuments.length > 0 && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 mb-8 border border-blue-100">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  <h2 className="text-xl font-bold text-gray-900">Trending Tech Documents</h2>
                </div>
                <span className="text-sm text-gray-500">🔥 Most downloaded this week</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {trendingDocuments.map((doc, index) => (
                  <div key={doc.id} className="group relative">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-0 group-hover:opacity-20 transition duration-300"></div>
                    <div className="relative bg-white rounded-xl p-4 border border-gray-200 hover:border-blue-300 transition-all hover:shadow-lg">
                      <div className="flex items-start gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold ${
                          index === 0 ? 'bg-yellow-500' : 
                          index === 1 ? 'bg-gray-400' : 
                          'bg-amber-700'
                        }`}>
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            {getCategoryIcon(doc.category)}
                            <span className="text-xs font-medium px-2 py-1 rounded-full bg-blue-100 text-blue-700">
                              {doc.category}
                            </span>
                          </div>
                          <h3 className="font-semibold text-gray-900 line-clamp-2 mb-2">{doc.title}</h3>
                          <div className="flex items-center justify-between text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                              <Download className="w-3 h-3" />
                              {doc.downloadCount || 0} downloads
                            </span>
                            <span className="flex items-center gap-1">
                              <Star className="w-3 h-3 text-yellow-500 fill-current" />
                              {doc.rating || 4.5}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Search Bar */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search documents, topics, or keywords..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-xl focus:ring-3 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-gray-900 placeholder-gray-400"
                />
              </div>
            </div>

            {/* Filters Row */}
            <div className="flex flex-wrap gap-3">
              {/* Category Filter */}
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="pl-10 pr-8 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white text-gray-900 cursor-pointer min-w-[180px]"
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat} className="py-2">
                      {cat}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>

              {/* Sort By */}
              <div className="relative">
                <BarChart3 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'recent' | 'popular' | 'rating')}
                  className="pl-10 pr-8 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white text-gray-900 cursor-pointer"
                >
                  <option value="recent">Most Recent</option>
                  <option value="popular">Most Popular</option>
                  <option value="rating">Highest Rated</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>

              {/* View Toggle */}
              <div className="flex items-center bg-gray-100 rounded-xl p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                  aria-label="Grid view"
                >
                  <Grid3x3 className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                  aria-label="List view"
                >
                  <List className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Tech Tags Filter */}
          <div className="mt-6">
            <div className="flex items-center gap-2 mb-3">
              <Code className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-medium text-gray-700">Tech Stack Filters:</span>
              {selectedTags.length > 0 && (
                <button
                  onClick={() => setSelectedTags([])}
                  className="ml-auto text-xs text-blue-600 hover:text-blue-800"
                >
                  Clear all tags
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {techTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    selectedTags.includes(tag)
                      ? 'bg-blue-600 text-white shadow-sm hover:bg-blue-700'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Advanced Filters */}
          <div className="mt-6">
            <button
              onClick={() => setExpandedFilter(!expandedFilter)}
              className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-2"
            >
              <Filter className="w-4 h-4" />
              Advanced Filters
              <ChevronDown className={`w-4 h-4 transition-transform ${expandedFilter ? 'rotate-180' : ''}`} />
            </button>
            
            {expandedFilter && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4 p-5 bg-gray-50 rounded-xl">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Document Format</label>
                  <div className="space-y-2">
                    {['PDF', 'DOCX', 'PPT', 'Markdown', 'Jupyter'].map(format => (
                      <label key={format} className="flex items-center cursor-pointer">
                        <input type="checkbox" className="rounded text-blue-600 focus:ring-blue-500" />
                        <span className="ml-2 text-sm text-gray-600">{format}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Difficulty Level</label>
                  <div className="space-y-2">
                    {['Beginner', 'Intermediate', 'Advanced', 'Expert'].map(level => (
                      <label key={level} className="flex items-center cursor-pointer">
                        <input type="checkbox" className="rounded text-blue-600 focus:ring-blue-500" />
                        <span className="ml-2 text-sm text-gray-600">{level}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Resource Type</label>
                  <div className="space-y-2">
                    {['Tutorial', 'Research Paper', 'Cheat Sheet', 'Case Study', 'Template'].map(type => (
                      <label key={type} className="flex items-center cursor-pointer">
                        <input type="checkbox" className="rounded text-blue-600 focus:ring-blue-500" />
                        <span className="ml-2 text-sm text-gray-600">{type}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Content Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Tech Document Library
                {sortedDocuments && (
                  <span className="text-gray-500 text-lg font-normal ml-2">
                    ({sortedDocuments.length} documents)
                  </span>
                )}
              </h2>
              <div className="flex items-center gap-2 mt-2">
                {selectedCategory && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-700">
                    {selectedCategory}
                    <button 
                      onClick={() => setSelectedCategory('')}
                      className="ml-2 text-blue-500 hover:text-blue-700"
                      aria-label="Remove category filter"
                    >
                      ×
                    </button>
                  </span>
                )}
                {selectedTags.map(tag => (
                  <span key={tag} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
                    {tag}
                    <button 
                      onClick={() => toggleTag(tag)}
                      className="ml-2 text-gray-500 hover:text-gray-700"
                      aria-label={`Remove ${tag} filter`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
            <div className="text-sm text-gray-500 flex items-center gap-1">
              <BookOpen className="w-4 h-4" />
              Stay updated with latest tech trends
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedDocuments.map((doc) => (
                <div key={doc.id} className="group">
                  <DocumentCard
                    document={doc}
                    onDownload={handleDownload}
                    onReport={handleReport}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {sortedDocuments.map((doc) => (
                <div key={doc.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition-all hover:border-blue-300 group">
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      doc.category === 'Machine Learning' ? 'bg-gradient-to-br from-purple-500 to-pink-600' :
                      doc.category === 'Cybersecurity' ? 'bg-gradient-to-br from-green-500 to-emerald-600' :
                      'bg-gradient-to-br from-blue-500 to-cyan-600'
                    }`}>
                      {getCategoryIcon(doc.category)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-bold text-gray-900 text-lg group-hover:text-blue-600 transition-colors">{doc.title}</h3>
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              doc.category === 'Machine Learning' ? 'bg-purple-100 text-purple-700' :
                              doc.category === 'Cybersecurity' ? 'bg-green-100 text-green-700' :
                              'bg-blue-100 text-blue-700'
                            }`}>
                              {getCategoryIcon(doc.category)}
                              {doc.category}
                            </span>
                          </div>
                          <p className="text-gray-600 text-sm mb-3 line-clamp-2">{doc.description}</p>
                          <div className="flex flex-wrap gap-2 mb-3">
                            {doc.tags?.slice(0, 3).map(tag => (
                              <span key={tag} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md">
                                {tag}
                              </span>
                            ))}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                              <Eye className="w-4 h-4" />
                              {doc.viewCount || 0} views
                            </span>
                            <span className="flex items-center gap-1">
                              <Download className="w-4 h-4" />
                              {doc.downloadCount || 0} downloads
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {doc.createdAt ? new Date(doc.createdAt).toLocaleDateString() : 'Unknown date'}
                            </span>
                            <span className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-yellow-500 fill-current" />
                              {doc.rating || 4.5}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          <button
                            onClick={() => handleDownload(doc)}
                            disabled={downloadMutation.isPending}
                            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-sm hover:shadow disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                          >
                            <Download className="w-4 h-4" />
                            Download ({doc.credits || 10} credits)
                          </button>
                          <button
                            onClick={() => handleReport(doc)}
                            className="px-4 py-2 text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors flex items-center gap-2"
                          >
                            <AlertTriangle className="w-4 h-4" />
                            Report Issue
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Empty State */}
          {!isLoading && sortedDocuments.length === 0 && (
            <div className="text-center py-16">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-blue-50 to-indigo-50 mb-6">
                <Search className="w-10 h-10 text-blue-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No documents found</h3>
              <p className="text-gray-600 max-w-md mx-auto mb-6">
                {searchQuery || selectedCategory || selectedTags.length > 0
                  ? "Try adjusting your search or filters to find what you're looking for."
                  : "No documents available at the moment. Check back later!"}
              </p>
              {(searchQuery || selectedCategory || selectedTags.length > 0) && (
                <button
                  onClick={clearAllFilters}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-colors shadow-sm hover:shadow"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Report Modal */}
      {reportingDoc && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Report Document</h3>
                <p className="text-sm text-gray-600 mt-1">Help us keep the platform safe</p>
              </div>
            </div>

            <div className="mb-6 p-4 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-600 mb-1">You are reporting:</p>
              <p className="font-semibold text-gray-900">{reportingDoc.title}</p>
              <p className="text-xs text-gray-500 mt-1">Category: {reportingDoc.category}</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for Report *
                </label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select a reason</option>
                  <option value="Inappropriate Content">Inappropriate Content</option>
                  <option value="Copyright Violation">Copyright Violation</option>
                  <option value="Spam">Spam</option>
                  <option value="Misleading">Misleading Information</option>
                  <option value="Quality Issue">Low Quality/Inaccurate</option>
                  <option value="Plagiarism">Plagiarism</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Detailed Description *
                </label>
                <textarea
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  placeholder="Please provide specific details about the issue..."
                />
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button
                onClick={submitReport}
                disabled={reportMutation.isPending || !reportReason.trim() || !reportDescription.trim()}
                className="flex-1 bg-gradient-to-r from-red-600 to-red-700 text-white py-3 rounded-xl hover:from-red-700 hover:to-red-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow"
              >
                {reportMutation.isPending ? 'Submitting...' : 'Submit Report'}
              </button>
              <button
                onClick={() => {
                  setReportingDoc(null);
                  setReportReason('');
                  setReportDescription('');
                }}
                className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}