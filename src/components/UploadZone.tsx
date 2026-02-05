import { useState, useRef, useEffect } from 'react';
import { 
  Upload, X, FileText, Cloud, FileUp, FileCheck, 
  AlertCircle, Clock, CheckCircle, Sparkles, Loader2,
  Shield, Lock, Eye, FileSearch, Zap, FolderOpen,
  Image as ImageIcon, File, FileSpreadsheet, FileCode,
  FileArchive, FileVideo, FileAudio, Trash2
} from 'lucide-react';

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
  onRemove: () => void;
  maxSize?: number; // in MB
  allowedTypes?: string[];
  onUploadProgress?: (progress: number) => void;
  isUploading?: boolean;
  uploadProgress?: number;
}

export function UploadZone({ 
  onFileSelect, 
  selectedFile, 
  onRemove,
  maxSize = 50, // 50MB default
  allowedTypes = ['.pdf', '.doc', '.docx', '.txt', '.jpg', '.png'],
  onUploadProgress,
  isUploading = false,
  uploadProgress = 0
}: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [fileDetails, setFileDetails] = useState<{
    type: string;
    size: string;
    lastModified: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // File type icons mapping
  const fileTypeIcons: Record<string, React.ReactNode> = {
    '.pdf': <FileText className="w-5 h-5" />,
    '.doc': <FileText className="w-5 h-5" />,
    '.docx': <FileText className="w-5 h-5" />,
    '.txt': <FileText className="w-5 h-5" />,
    '.jpg': <ImageIcon className="w-5 h-5" />,
    '.png': <ImageIcon className="w-5 h-5" />,
    '.xlsx': <FileSpreadsheet className="w-5 h-5" />,
    '.csv': <FileSpreadsheet className="w-5 h-5" />,
    '.zip': <FileArchive className="w-5 h-5" />,
    '.mp4': <FileVideo className="w-5 h-5" />,
    '.mp3': <FileAudio className="w-5 h-5" />,
    '.js': <FileCode className="w-5 h-5" />,
    '.ts': <FileCode className="w-5 h-5" />,
    '.json': <FileCode className="w-5 h-5" />,
  };

  const getFileIcon = (fileName: string) => {
    const extension = fileName.substring(fileName.lastIndexOf('.')).toLowerCase();
    return fileTypeIcons[extension] || <File className="w-5 h-5" />;
  };

  const validateFile = (file: File): boolean => {
    setFileError(null);
    
    // Check file size
    const maxSizeBytes = maxSize * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      setFileError(`File size exceeds ${maxSize}MB limit`);
      return false;
    }

    // Check file type
    const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    if (!allowedTypes.includes(fileExtension)) {
      setFileError(`File type ${fileExtension} not supported`);
      return false;
    }

    return true;
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const processFile = (file: File) => {
    if (validateFile(file)) {
      // Extract file details
      const fileDetails = {
        type: file.type || 'Unknown',
        size: formatFileSize(file.size),
        lastModified: new Date(file.lastModified).toLocaleDateString(),
      };
      setFileDetails(fileDetails);
      onFileSelect(file);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleClick = () => {
    if (!isUploading) {
      fileInputRef.current?.click();
    }
  };

  // Reset error when selecting new file
  useEffect(() => {
    if (selectedFile) {
      setFileError(null);
    }
  }, [selectedFile]);

  if (selectedFile) {
    const fileExtension = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase();

    return (
      <div className="space-y-4">
        <div className="relative group">
          {/* Progress Bar Background */}
          {isUploading && (
            <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-green-50 rounded-2xl border-2 border-dashed border-blue-200"></div>
          )}
          
          {/* Main Card */}
          <div className="relative bg-white rounded-2xl border-2 border-green-200 p-6 shadow-lg hover:shadow-xl transition-shadow">
            {/* Progress Bar Overlay */}
            {isUploading && (
              <div className="absolute top-0 left-0 h-1 bg-gradient-to-r from-blue-500 to-green-500 rounded-t-2xl transition-all duration-300"
                   style={{ width: `${uploadProgress}%` }}>
                <div className="absolute right-0 top-1/2 transform translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-blue-500 rounded-full animate-ping"></div>
              </div>
            )}

            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4">
                {/* File Icon with Animation */}
                <div className={`relative ${isUploading ? 'animate-pulse' : ''}`}>
                  <div className={`p-4 rounded-xl ${
                    fileExtension.includes('pdf') ? 'bg-red-100 text-red-600' :
                    fileExtension.includes('doc') ? 'bg-blue-100 text-blue-600' :
                    fileExtension.includes('txt') ? 'bg-gray-100 text-gray-600' :
                    fileExtension.includes('image') ? 'bg-purple-100 text-purple-600' :
                    'bg-green-100 text-green-600'
                  }`}>
                    {getFileIcon(selectedFile.name)}
                  </div>
                  {isUploading && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                      <Loader2 className="w-3 h-3 text-white animate-spin" />
                    </div>
                  )}
                </div>

                {/* File Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <p className="text-lg font-semibold text-gray-900 truncate">
                      {selectedFile.name}
                    </p>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      fileExtension.includes('pdf') ? 'bg-red-100 text-red-700' :
                      fileExtension.includes('doc') ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {fileExtension.toUpperCase().replace('.', '')}
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <FileCheck className="w-4 h-4" />
                        {formatFileSize(selectedFile.size)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        Modified: {fileDetails?.lastModified}
                      </span>
                      <span className="flex items-center gap-1">
                        <Shield className="w-4 h-4" />
                        Secure upload
                      </span>
                    </div>

                    {/* Upload Progress */}
                    {isUploading && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-blue-600 font-medium">Uploading...</span>
                          <span className="text-gray-600">{uploadProgress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-blue-500 to-green-500 h-full rounded-full transition-all duration-300 ease-out"
                            style={{ width: `${uploadProgress}%` }}
                          ></div>
                        </div>
                      </div>
                    )}

                    {/* Success State */}
                    {!isUploading && uploadProgress === 100 && (
                      <div className="flex items-center gap-2 text-green-600 bg-green-50 px-3 py-2 rounded-lg">
                        <CheckCircle className="w-4 h-4" />
                        <span className="text-sm font-medium">Upload complete! Processing document...</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                {!isUploading && (
                  <>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Replace file"
                    >
                      <FileUp className="w-5 h-5" />
                    </button>
                    <button
                      onClick={onRemove}
                      className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors group"
                      title="Remove file"
                    >
                      <Trash2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Security Badges */}
            {!isUploading && (
              <div className="mt-6 pt-6 border-t border-gray-100 flex items-center gap-4">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Lock className="w-3 h-3" />
                  <span>Encrypted transfer</span>
                </div>
                <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Eye className="w-3 h-3" />
                  <span>Private until published</span>
                </div>
                <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <FileSearch className="w-3 h-3" />
                  <span>AI content analysis</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Error Message */}
        {fileError && (
          <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-red-800">{fileError}</p>
              <p className="text-xs text-red-600 mt-1">
                Please select a different file or check the requirements below.
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Upload Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
        className={`relative group cursor-pointer rounded-2xl border-3 border-dashed p-12 text-center transition-all duration-300 ${
          isDragging
            ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 scale-[1.02] shadow-xl'
            : 'border-gray-300 hover:border-blue-400 hover:bg-gradient-to-br from-gray-50 to-blue-50 hover:shadow-lg'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileChange}
          className="hidden"
          accept={allowedTypes.join(',')}
        />
        
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden rounded-2xl">
          {isDragging && (
            <>
              <div className="absolute top-0 left-0 w-32 h-32 bg-blue-200 rounded-full -translate-x-1/2 -translate-y-1/2 opacity-20 animate-pulse"></div>
              <div className="absolute bottom-0 right-0 w-40 h-40 bg-purple-200 rounded-full translate-x-1/3 translate-y-1/3 opacity-20 animate-pulse delay-300"></div>
            </>
          )}
        </div>

        {/* Content */}
        <div className="relative z-10">
          {/* Animated Upload Icon */}
          <div className={`relative inline-block mb-6 ${isDragging ? 'animate-bounce' : 'group-hover:scale-110 transition-transform'}`}>
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl blur-xl opacity-30"></div>
            <div className="relative p-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-lg">
              {isDragging ? (
                <FileUp className="w-12 h-12 text-white" />
              ) : (
                <Cloud className="w-12 h-12 text-white" />
              )}
            </div>
            <div className="absolute -top-2 -right-2">
              <Sparkles className="w-6 h-6 text-yellow-400 animate-ping" />
            </div>
          </div>

          {/* Text Content */}
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              {isDragging ? 'Drop to upload' : 'Upload Document'}
            </h3>
            <p className="text-gray-600 mb-4 max-w-md mx-auto">
              Drag and drop your file here or click to browse. Your document will be securely uploaded and processed.
            </p>
          </div>

          {/* Supported Formats */}
          <div className="inline-flex flex-wrap items-center justify-center gap-3 mb-8">
            {allowedTypes.map((type) => (
              <span
                key={type}
                className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
              >
                {type.toUpperCase().replace('.', '')}
              </span>
            ))}
          </div>

          {/* Upload Button */}
          <button
            type="button"
            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] flex items-center gap-3 mx-auto"
          >
            <FolderOpen className="w-5 h-5" />
            Browse Files
          </button>
        </div>

        {/* Drag Indicator */}
        {isDragging && (
          <div className="absolute inset-0 border-4 border-blue-500 border-dashed rounded-2xl animate-pulse"></div>
        )}
      </div>

      {/* Requirements Panel */}
      <div className="bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl p-6 border border-gray-200">
        <div className="flex items-center gap-3 mb-4">
          <Zap className="w-5 h-5 text-blue-600" />
          <h4 className="text-lg font-semibold text-gray-900">Upload Requirements</h4>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-sm text-gray-700">Max file size: {maxSize}MB</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-sm text-gray-700">Secure encrypted upload</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-sm text-gray-700">AI content analysis</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-sm text-gray-700">Automatic format detection</span>
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-white rounded-xl border border-gray-200">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-green-600" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Your privacy is protected</p>
              <p className="text-xs text-gray-600">
                Files are encrypted during transfer and storage. You control who can access your documents.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}