import { useQuery } from '@tanstack/react-query';
import { reportApi } from '../api/report.api';
import { Navbar } from '../components/Navbar';
import { Flag, Calendar, FileText } from 'lucide-react';

export function Reports() {
  const { data: reports, isLoading } = useQuery({
    queryKey: ['my-reports'],
    queryFn: reportApi.getMyReports,
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Reports</h1>
          <p className="text-gray-600">Track your submitted reports</p>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading reports...</p>
          </div>
        ) : reports && reports.length > 0 ? (
          <div className="space-y-4">
            {reports.map((report) => (
              <div key={report.id} className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="bg-red-100 p-3 rounded-lg">
                      <Flag className="w-6 h-6 text-red-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{report.reason}</h3>
                      <p className="text-sm text-gray-500">Document ID: {report.documentId}</p>
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 text-xs font-medium rounded-full ${
                      report.status === 'PENDING'
                        ? 'bg-yellow-100 text-yellow-800'
                        : report.status === 'RESOLVED'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {report.status}
                  </span>
                </div>
                <p className="text-gray-700 mb-4">{report.description}</p>
                <div className="flex items-center space-x-6 text-sm text-gray-500">
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>Reported: {new Date(report.createdAt).toLocaleDateString()}</span>
                  </div>
                  {report.resolvedAt && (
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-4 h-4" />
                      <span>Resolved: {new Date(report.resolvedAt).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">You haven't submitted any reports</p>
          </div>
        )}
      </div>
    </div>
  );
}
