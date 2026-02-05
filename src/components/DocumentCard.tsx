import { DocumentDTO } from '../types';
import { Download, FileText, User, Calendar, Coins } from 'lucide-react';

interface DocumentCardProps {
  document: DocumentDTO;
  onDownload?: (doc: DocumentDTO) => void;
  onReport?: (doc: DocumentDTO) => void;
  showActions?: boolean;
}

export function DocumentCard({ document, onDownload, onReport, showActions = true }: DocumentCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-100 p-3 rounded-lg">
            <FileText className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{document.title}</h3>
            <span className="inline-block px-2 py-1 text-xs font-medium text-blue-600 bg-blue-100 rounded-full mt-1">
              {document.category}
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-1 text-yellow-600">
          <Coins className="w-5 h-5" />
          <span className="text-lg font-bold">{document.price}</span>
        </div>
      </div>

      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{document.description}</p>

      <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
        <div className="flex items-center space-x-1">
          <User className="w-4 h-4" />
          <span>{document.uploaderUsername}</span>
        </div>
        <div className="flex items-center space-x-1">
          <Calendar className="w-4 h-4" />
          <span>{formatDate(document.uploadedAt)}</span>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
        <span>{formatFileSize(document.fileSize)}</span>
        <span>{document.fileType}</span>
        <div className="flex items-center space-x-1">
          <Download className="w-4 h-4" />
          <span>{document.downloadCount} downloads</span>
        </div>
      </div>

      {showActions && (
        <div className="flex space-x-2">
          {onDownload && (
            <button
              onClick={() => onDownload(document)}
              className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Download</span>
            </button>
          )}
          {onReport && (
            <button
              onClick={() => onReport(document)}
              className="px-4 py-2 bg-red-100 text-red-600 rounded-md hover:bg-red-200 transition-colors"
            >
              Report
            </button>
          )}
        </div>
      )}
    </div>
  );
}
