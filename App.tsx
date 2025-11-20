import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Loader2 } from 'lucide-react';
import Dashboard from './components/Dashboard';
import { MergedData } from './types';
import { fetchSanAntonioData } from './utils';

const App: React.FC = () => {
  const [unifiedData, setUnifiedData] = useState<MergedData[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const data = await fetchSanAntonioData();
        setUnifiedData(data);
      } catch (err) {
        setError("Failed to load San Antonio datasets. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleRefresh = async () => {
    setUnifiedData(null);
    setLoading(true);
    try {
      const data = await fetchSanAntonioData();
      setUnifiedData(data);
    } catch (err) {
      setError("Failed to refresh data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center">
            <LayoutDashboard className="w-6 h-6 text-blue-600 mr-3" />
            <h1 className="text-xl font-bold text-slate-800">
              San Antonio <span className="text-slate-400 font-light">Civic Equity Dashboard</span>
            </h1>
          </div>
          <div className="text-xs text-slate-400 hidden sm:block">
            Live Data Connection • ACS 2023 & VIA API
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-center">
             <span className="font-bold mr-2">Error:</span> {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center h-[60vh]">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
            <h2 className="text-xl font-semibold text-slate-700">Fetching Civic Data...</h2>
            <p className="text-slate-500 mt-2">Connecting to Census Bureau & Transit APIs</p>
          </div>
        ) : unifiedData ? (
          <Dashboard data={unifiedData} onReset={handleRefresh} />
        ) : null}
      </main>
    </div>
  );
};

export default App;