import { useState, useEffect } from 'react';
import { Database, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface DatabaseStatusProps {
  onClose?: () => void;
}

export function DatabaseStatus({ onClose }: DatabaseStatusProps) {
  const [status, setStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [reloading, setReloading] = useState(false);

  useEffect(() => {
    checkStatus();
  }, []);

  const checkStatus = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-69cdc15f/init`,
        {
          headers: { Authorization: `Bearer ${publicAnonKey}` }
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        setStatus(data);
      }
    } catch (error) {
      console.error('Error checking database status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReload = async () => {
    if (!confirm('Are you sure you want to reload the database? This may take a few moments.')) {
      return;
    }

    setReloading(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-69cdc15f/init?force=true`,
        {
          headers: { Authorization: `Bearer ${publicAnonKey}` }
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        setStatus(data);
        alert(`Database reloaded successfully! Loaded ${data.movieCount} movies from ${data.source}`);
      } else {
        alert('Failed to reload database. Check console for errors.');
      }
    } catch (error) {
      console.error('Error reloading database:', error);
      alert('Error reloading database. Check console for details.');
    } finally {
      setReloading(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="bg-gray-900 rounded-lg p-6 max-w-md w-full mx-4 border border-gray-700">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-lg p-6 max-w-md w-full border border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Database className="text-red-500" size={24} />
            <h2 className="text-white text-xl">Database Status</h2>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
            >
              ✕
            </button>
          )}
        </div>

        {/* Status Info */}
        <div className="space-y-4">
          {status && (
            <>
              <div className="flex items-center gap-3 p-4 bg-gray-800 rounded-lg">
                {status.success ? (
                  <CheckCircle className="text-green-500 flex-shrink-0" size={24} />
                ) : (
                  <AlertCircle className="text-yellow-500 flex-shrink-0" size={24} />
                )}
                <div className="flex-1">
                  <p className="text-white mb-1">{status.message}</p>
                  <p className="text-gray-400 text-sm">
                    Movies loaded: {status.movieCount?.toLocaleString()}
                  </p>
                  {status.source && (
                    <p className="text-gray-400 text-sm">
                      Source: {status.source === 'csv' ? 'CSV Data Files' : 'Sample Data'}
                    </p>
                  )}
                </div>
              </div>

              {status.source === 'sample' && (
                <div className="p-4 bg-yellow-900/20 border border-yellow-500/30 rounded-lg">
                  <p className="text-yellow-300 text-sm mb-2">
                    ⚠️ Using sample data
                  </p>
                  <p className="text-yellow-200/70 text-xs">
                    To use your full movie dataset, upload your CSV files to /supabase/functions/server/csv_data.tsx
                    and reload the database.
                  </p>
                </div>
              )}

              {status.source === 'csv' && (
                <div className="p-4 bg-green-900/20 border border-green-500/30 rounded-lg">
                  <p className="text-green-300 text-sm">
                    ✅ Using comprehensive TMDB dataset
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-6">
          <button
            onClick={handleReload}
            disabled={reloading}
            className="flex-1 flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 disabled:bg-gray-700 disabled:opacity-50 text-white py-3 rounded-lg transition-colors"
          >
            {reloading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Reloading...</span>
              </>
            ) : (
              <>
                <RefreshCw size={18} />
                <span>Reload Database</span>
              </>
            )}
          </button>
          
          {onClose && (
            <button
              onClick={onClose}
              className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
            >
              Close
            </button>
          )}
        </div>

        {/* Instructions */}
        <div className="mt-6 p-4 bg-gray-800/50 rounded-lg">
          <p className="text-gray-400 text-xs mb-2">
            📖 Need help uploading your CSV data?
          </p>
          <p className="text-gray-500 text-xs">
            See DATA_UPLOAD_INSTRUCTIONS.md in the project root for detailed instructions.
          </p>
        </div>
      </div>
    </div>
  );
}
