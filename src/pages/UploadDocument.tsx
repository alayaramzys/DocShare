import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { documentApi } from '../api/document.api';
import { Navbar } from '../components/Navbar';
import { UploadZone } from '../components/UploadZone';
import { 
  FileText, DollarSign, Upload, ArrowLeft, 
  AlertCircle, CheckCircle, Tag, Globe, Lock,
  Users, Sparkles, Zap, BarChart, TrendingUp,
  Eye, Download, Copy, BookOpen, Clock,
  ChevronDown, Info, Plus, Trash2, X
} from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';

// Categories with icons
const CATEGORIES = [
  { value: 'it', label: 'IT & Technology', icon: '💻' },
  { value: 'ml', label: 'Machine Learning & AI', icon: '🧠' },
  { value: 'cybersecurity', label: 'Cybersecurity', icon: '🛡️' },
  { value: 'web', label: 'Web Development', icon: '🌐' },
  { value: 'mobile', label: 'Mobile Development', icon: '📱' },
  { value: 'cloud', label: 'Cloud Computing', icon: '☁️' },
  { value: 'data', label: 'Data Science', icon: '📊' },
  { value: 'business', label: 'Business & Finance', icon: '💼' },
  { value: 'academic', label: 'Academic & Research', icon: '🎓' },
  { value: 'design', label: 'Design & Creative', icon: '🎨' },
  { value: 'health', label: 'Health & Medicine', icon: '🏥' },
  { value: 'legal', label: 'Legal & Compliance', icon: '⚖️' },
  { value: 'other', label: 'Other', icon: '📄' }
];

// Popular tags for suggestions
const POPULAR_TAGS = [
  'Python', 'JavaScript', 'React', 'Node.js', 'AWS',
  'Machine Learning', 'Cybersecurity', 'DevOps', 'Docker',
  'Kubernetes', 'Data Science', 'Blockchain', 'Web3',
  'UI/UX', 'Mobile App', 'API', 'Database', 'Security'
];

// License options
const LICENSE_OPTIONS = [
  { id: 'standard', name: 'Standard License', description: 'Users can download and use for personal/educational purposes' },
  { id: 'commercial', name: 'Commercial License', description: 'Allows commercial use with attribution' },
  { id: 'creative', name: 'Creative Commons', description: 'Share-alike with attribution required' }
];

// Visibility options
const VISIBILITY_OPTIONS = [
  { id: 'public', name: 'Public', icon: Globe, description: 'Visible to all users' },
  { id: 'private', label: 'Unlisted', icon: Users, description: 'Only accessible via direct link' },
  { id: 'premium', label: 'Premium Only', icon: Lock, description: 'Only for premium users' }
];

// File type icons mapping
const getFileIcon = (fileName: string) => {
  const ext = fileName.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'pdf': return { icon: '📕', color: 'text-red-600' };
    case 'doc':
    case 'docx': return { icon: '📘', color: 'text-blue-600' };
    case 'ppt':
    case 'pptx': return { icon: '📙', color: 'text-orange-600' };
    case 'xls':
    case 'xlsx': return { icon: '📗', color: 'text-green-600' };
    case 'txt': return { icon: '📄', color: 'text-gray-600' };
    case 'md': return { icon: '📝', color: 'text-purple-600' };
    case 'zip':
    case 'rar': return { icon: '📦', color: 'text-yellow-600' };
    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'gif': return { icon: '🖼️', color: 'text-pink-600' };
    default: return { icon: '📁', color: 'text-gray-600' };
  }
};

export function UploadDocument() {
  const [activeStep, setActiveStep] = useState(1);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [credits, setCredits] = useState('10');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [visibility, setVisibility] = useState('public');
  const [license, setLicense] = useState('standard');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  // File preview URL
  const previewUrl = file ? URL.createObjectURL(file) : null;

  // Calculate estimated earnings (70% of credits per download)
  const estimatedEarnings = Math.floor(parseInt(credits) * 0.7);

  // Handle file selection
  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    // Auto-generate title from filename
    if (!title) {
      const name = selectedFile.name
        .replace(/\.[^/.]+$/, '') // Remove extension
        .replace(/[_-]/g, ' ') // Replace underscores and hyphens with spaces
        .replace(/\b\w/g, l => l.toUpperCase()); // Capitalize words
      setTitle(name);
    }
    setActiveStep(2); // Move to next step
  };

  // Handle tag input
  const handleTagAdd = (tag: string) => {
    const trimmedTag = tag.trim();
    if (trimmedTag && !tags.includes(trimmedTag) && tags.length < 10) {
      setTags([...tags, trimmedTag]);
      setTagInput('');
    }
  };

  const handleTagRemove = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error('Please select a file to upload');
      if (!title.trim()) throw new Error('Please enter a title');
      if (!category) throw new Error('Please select a category');
      if (!credits || parseInt(credits) < 1) throw new Error('Please set valid credits (minimum 1)');

      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('category', category);
      formData.append('credits', credits);
      formData.append('tags', JSON.stringify(tags));
      formData.append('visibility', visibility);
      formData.append('license', license);

      const toastId = toast.loading('Uploading document...');

      // Simulate upload progress for demo
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 95) {
            clearInterval(progressInterval);
            return 95;
          }
          return prev + 5;
        });
      }, 100);

      try {
        const result = await documentApi.uploadDocument(formData);
        
        // Complete progress
        clearInterval(progressInterval);
        setUploadProgress(100);
        
        toast.success('Document uploaded successfully!', { id: toastId });
        return result;
      } catch (error: any) {
        clearInterval(progressInterval);
        setUploadProgress(0);
        throw error;
      }
    },
    onSuccess: (data) => {
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      queryClient.invalidateQueries({ queryKey: ['my-documents'] });
      queryClient.invalidateQueries({ queryKey: ['library'] });
      
      // Show success message with document details
      setTimeout(() => {
        toast.success(
          <div>
            <p className="font-semibold">🎉 Upload Successful!</p>
            <p className="text-sm mt-1">"{title}" is now live on the platform.</p>
          </div>,
          { duration: 5000 }
        );
        
        // Navigate to the new document or dashboard
        navigate('/library');
      }, 1500);
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || error.message || 'Upload failed';
      toast.error(errorMessage);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadMutation.isPending) return;
    
    if (!file) {
      toast.error('Please select a file to upload');
      return;
    }

    // File size validation (max 50MB)
    if (file.size > 50 * 1024 * 1024) {
      toast.error('File size exceeds 50MB limit');
      return;
    }

    // File type validation
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'text/plain',
      'text/markdown',
      'application/zip'
    ];

    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(pdf|doc|docx|ppt|pptx|txt|md|zip)$/i)) {
      toast.error('Please upload a valid document file (PDF, DOC, PPT, TXT, MD, ZIP)');
      return;
    }

    uploadMutation.mutate();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      handleFileSelect(droppedFile);
    }
  };

  // Get file info
  const fileInfo = file ? {
    name: file.name,
    size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
    type: file.type,
    icon: getFileIcon(file.name)
  } : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <Toaster position="top-right" />
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </button>
          
          <div className="flex items-center justify-between">
            <div>
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 text-sm font-medium mb-3">
                <Sparkles className="w-4 h-4 mr-2" />
                Share Knowledge, Earn Credits
              </div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-blue-600 bg-clip-text text-transparent mb-2">
                Upload Document
              </h1>
              <p className="text-gray-600 text-lg">
                Share your expertise and earn credits from downloads
              </p>
            </div>
            
            <div className="hidden md:block">
              <div className="text-sm text-gray-500">Step {activeStep} of 3</div>
              <div className="flex items-center gap-2 mt-2">
                {[1, 2, 3].map(step => (
                  <div
                    key={step}
                    className={`h-2 rounded-full transition-all ${
                      step <= activeStep 
                        ? 'bg-blue-600 w-8' 
                        : 'bg-gray-200 w-4'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Upload Steps */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Steps */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Upload Steps</h3>
                <div className="space-y-4">
                  <button
                    onClick={() => setActiveStep(1)}
                    className={`flex items-center w-full p-3 rounded-xl transition-all ${
                      activeStep === 1 
                        ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200' 
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 ${
                      activeStep >= 1 ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'
                    }`}>
                      1
                    </div>
                    <div className="text-left">
                      <div className="font-medium text-gray-900">Select File</div>
                      <div className="text-sm text-gray-500">Upload your document</div>
                    </div>
                    {activeStep > 1 && (
                      <CheckCircle className="w-5 h-5 text-green-500 ml-auto" />
                    )}
                  </button>

                  <button
                    onClick={() => file && setActiveStep(2)}
                    disabled={!file}
                    className={`flex items-center w-full p-3 rounded-xl transition-all ${
                      activeStep === 2 
                        ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200' 
                        : 'hover:bg-gray-50'
                    } ${!file ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 ${
                      activeStep >= 2 ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'
                    }`}>
                      2
                    </div>
                    <div className="text-left">
                      <div className="font-medium text-gray-900">Document Details</div>
                      <div className="text-sm text-gray-500">Add title, description, etc.</div>
                    </div>
                    {activeStep > 2 && (
                      <CheckCircle className="w-5 h-5 text-green-500 ml-auto" />
                    )}
                  </button>

                  <button
                    onClick={() => file && setActiveStep(3)}
                    disabled={!file}
                    className={`flex items-center w-full p-3 rounded-xl transition-all ${
                      activeStep === 3 
                        ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200' 
                        : 'hover:bg-gray-50'
                    } ${!file ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 ${
                      activeStep >= 3 ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'
                    }`}>
                      3
                    </div>
                    <div className="text-left">
                      <div className="font-medium text-gray-900">Publish & Earn</div>
                      <div className="text-sm text-gray-500">Set price and visibility</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="pt-6 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Estimated Earnings per Download:</span>
                    <span className="font-semibold text-green-600">{estimatedEarnings} credits</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Platform Fee:</span>
                    <span className="text-gray-600">30%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Your Share:</span>
                    <span className="font-semibold text-blue-600">70%</span>
                  </div>
                </div>
              </div>

              {/* Tips */}
              <div className="pt-6 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">💡 Upload Tips</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start">
                    <Zap className="w-4 h-4 text-yellow-500 mt-0.5 mr-2" />
                    Use descriptive titles for better discovery
                  </li>
                  <li className="flex items-start">
                    <Tag className="w-4 h-4 text-blue-500 mt-0.5 mr-2" />
                    Add relevant tags to increase visibility
                  </li>
                  <li className="flex items-start">
                    <Eye className="w-4 h-4 text-green-500 mt-0.5 mr-2" />
                    Preview your document before uploading
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Right Column - Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Step 1: File Upload */}
              {activeStep === 1 && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-6">Select Document File</h2>
                  
                  <div
                    className={`border-2 border-dashed rounded-2xl transition-all ${
                      isDragging 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-300 hover:border-blue-400'
                    }`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                    <div className="p-8 text-center">
                      <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-blue-50 to-indigo-50 mb-4">
                        <Upload className="w-10 h-10 text-blue-600" />
                      </div>
                      
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {file ? 'File Selected' : 'Drag & Drop your file'}
                      </h3>
                      
                      <p className="text-gray-600 mb-6">
                        {file 
                          ? 'Ready to upload! Click continue to add details.'
                          : 'or click to browse files. Max size: 50MB'
                        }
                      </p>

                      {file ? (
                        <div className="max-w-md mx-auto">
                          <div className="bg-gray-50 rounded-xl p-4 mb-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                <span className="text-2xl mr-3">{fileInfo?.icon.icon}</span>
                                <div>
                                  <div className="font-medium text-gray-900 truncate max-w-xs">
                                    {file.name}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {fileInfo?.size} • {file.type.split('/')[1]?.toUpperCase() || 'File'}
                                  </div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => setFile(null)}
                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                              >
                                <X className="w-5 h-5" />
                              </button>
                            </div>
                          </div>
                          
                          <button
                            type="button"
                            onClick={() => setActiveStep(2)}
                            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 rounded-xl font-medium hover:from-blue-700 hover:to-blue-800 transition-all shadow-sm hover:shadow"
                          >
                            Continue to Details
                          </button>
                        </div>
                      ) : (
                        <UploadZone
                          onFileSelect={handleFileSelect}
                          selectedFile={file}
                          onRemove={() => setFile(null)}
                        />
                      )}
                    </div>
                  </div>

                  {/* File Requirements */}
                  <div className="mt-8 p-4 bg-blue-50 rounded-xl border border-blue-100">
                    <h4 className="font-medium text-blue-900 mb-2 flex items-center">
                      <Info className="w-4 h-4 mr-2" />
                      Supported Formats
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      {['PDF', 'DOC/DOCX', 'PPT/PPTX', 'TXT', 'Markdown', 'ZIP', 'Images', 'Other'].map(format => (
                        <div key={format} className="flex items-center text-gray-700">
                          <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                          {format}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Document Details */}
              {activeStep === 2 && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Document Details</h2>
                    <button
                      type="button"
                      onClick={() => setActiveStep(1)}
                      className="text-sm text-blue-600 hover:text-blue-700"
                    >
                      ← Back
                    </button>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Title *
                      </label>
                      <div className="relative">
                        <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="text"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-3 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                          placeholder="Enter a descriptive title"
                          required
                          maxLength={100}
                        />
                      </div>
                      <div className="text-xs text-gray-500 mt-1 flex justify-between">
                        <span>Make it clear and descriptive</span>
                        <span>{title.length}/100</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description *
                      </label>
                      <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={4}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-3 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none"
                        placeholder="Describe your document in detail. What will users learn?"
                        required
                        maxLength={500}
                      />
                      <div className="text-xs text-gray-500 mt-1 flex justify-between">
                        <span>Include key topics and learning outcomes</span>
                        <span>{description.length}/500</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Category *
                      </label>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {CATEGORIES.map((cat) => (
                          <button
                            key={cat.value}
                            type="button"
                            onClick={() => setCategory(cat.value)}
                            className={`p-3 rounded-xl border text-left transition-all ${
                              category === cat.value
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-300 hover:border-gray-400'
                            }`}
                          >
                            <div className="flex items-center">
                              <span className="text-xl mr-2">{cat.icon}</span>
                              <span className="font-medium text-gray-900">{cat.label}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tags
                      </label>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {tags.map(tag => (
                          <span
                            key={tag}
                            className="inline-flex items-center px-3 py-1.5 rounded-full bg-blue-100 text-blue-700 text-sm"
                          >
                            #{tag}
                            <button
                              type="button"
                              onClick={() => handleTagRemove(tag)}
                              className="ml-2 text-blue-500 hover:text-blue-700"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                        {tags.length < 10 && (
                          <div className="relative">
                            <input
                              type="text"
                              value={tagInput}
                              onChange={(e) => setTagInput(e.target.value)}
                              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleTagAdd(tagInput))}
                              className="pl-3 pr-8 py-1.5 border border-gray-300 rounded-full text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              placeholder="Add tag"
                            />
                            <button
                              type="button"
                              onClick={() => handleTagAdd(tagInput)}
                              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-blue-600"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="text-sm text-gray-500">
                        Popular tags: {POPULAR_TAGS.slice(0, 8).map(tag => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => handleTagAdd(tag)}
                            className="inline-block mr-2 mb-1 text-gray-600 hover:text-blue-600"
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-between pt-6">
                      <button
                        type="button"
                        onClick={() => setActiveStep(1)}
                        className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveStep(3)}
                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-medium hover:from-blue-700 hover:to-blue-800 transition-all shadow-sm hover:shadow"
                        disabled={!title || !category}
                      >
                        Continue to Pricing
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Pricing & Visibility */}
              {activeStep === 3 && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Pricing & Visibility</h2>
                    <button
                      type="button"
                      onClick={() => setActiveStep(2)}
                      className="text-sm text-blue-600 hover:text-blue-700"
                    >
                      ← Back
                    </button>
                  </div>

                  <div className="space-y-6">
                    {/* Price Setting */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Price in Credits *
                      </label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="number"
                          value={credits}
                          onChange={(e) => setCredits(e.target.value)}
                          min="1"
                          max="1000"
                          step="1"
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-3 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                          placeholder="Set price in credits"
                          required
                        />
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-3">
                        {[5, 10, 25, 50, 100, 200].map(amount => (
                          <button
                            key={amount}
                            type="button"
                            onClick={() => setCredits(amount.toString())}
                            className={`p-2 rounded-lg border text-center ${
                              parseInt(credits) === amount
                                ? 'border-blue-500 bg-blue-50 text-blue-600'
                                : 'border-gray-300 hover:border-gray-400'
                            }`}
                          >
                            {amount} credits
                          </button>
                        ))}
                      </div>
                      <div className="mt-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-100">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm text-green-700">Your Estimated Earnings</div>
                            <div className="text-2xl font-bold text-green-900">
                              {estimatedEarnings} credits per download
                            </div>
                          </div>
                          <TrendingUp className="w-8 h-8 text-green-600" />
                        </div>
                        <div className="text-xs text-green-600 mt-2">
                          You earn 70% of the price ({estimatedEarnings} credits) per download
                        </div>
                      </div>
                    </div>

                    {/* Visibility */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Visibility
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {VISIBILITY_OPTIONS.map(option => (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => setVisibility(option.id)}
                            className={`p-4 rounded-xl border text-left transition-all ${
                              visibility === option.id
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-300 hover:border-gray-400'
                            }`}
                          >
                            <option.icon className={`w-5 h-5 mb-2 ${
                              visibility === option.id ? 'text-blue-600' : 'text-gray-400'
                            }`} />
                            <div className="font-medium text-gray-900">
                              {option.name || option.label}
                            </div>
                            <div className="text-sm text-gray-500 mt-1">
                              {option.description}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* License */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        License Agreement
                      </label>
                      <div className="space-y-3">
                        {LICENSE_OPTIONS.map(option => (
                          <label
                            key={option.id}
                            className={`flex items-start p-4 rounded-xl border cursor-pointer transition-all ${
                              license === option.id
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-300 hover:border-gray-400'
                            }`}
                          >
                            <input
                              type="radio"
                              name="license"
                              value={option.id}
                              checked={license === option.id}
                              onChange={(e) => setLicense(e.target.value)}
                              className="mt-1 mr-3"
                            />
                            <div>
                              <div className="font-medium text-gray-900">
                                {option.name}
                              </div>
                              <div className="text-sm text-gray-500 mt-1">
                                {option.description}
                              </div>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Submit Section */}
                    <div className="pt-6 border-t border-gray-200">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <div className="text-sm text-gray-600">Ready to publish</div>
                          <div className="font-medium text-gray-900">{title || 'Your Document'}</div>
                        </div>
                        
                        <div className="flex gap-3">
                          <button
                            type="button"
                            onClick={() => setActiveStep(2)}
                            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
                          >
                            Back
                          </button>
                          <button
                            type="submit"
                            disabled={uploadMutation.isPending}
                            className="px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-700 text-white rounded-xl font-medium hover:from-green-700 hover:to-emerald-800 transition-all shadow-sm hover:shadow disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                          >
                            {uploadMutation.isPending ? (
                              <>
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                Uploading...
                              </>
                            ) : (
                              <>
                                <Upload className="w-5 h-5" />
                                Publish Document
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </form>

            {/* Upload Progress */}
            {uploadMutation.isPending && (
              <div className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg flex items-center justify-center">
                      <Upload className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">Uploading Document</div>
                      <div className="text-sm text-gray-500">This may take a moment</div>
                    </div>
                  </div>
                  <div className="text-lg font-bold text-blue-600">{uploadProgress}%</div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <div className="mt-4 text-sm text-gray-600">
                  Processing {file?.name} • {fileInfo?.size}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}