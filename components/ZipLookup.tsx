import React, { useState } from 'react';
import { MergedData } from '../types';
import { Search, Sparkles, MapPin, Bus, DollarSign, Home, AlertTriangle, Loader2 } from 'lucide-react';
import { getAISummaryForZip } from '../utils';

interface ZipLookupProps {
  data: MergedData[];
}

const ZipLookup: React.FC<ZipLookupProps> = ({ data }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedZip, setSelectedZip] = useState<MergedData | null>(null);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [searchError, setSearchError] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError(false);
    setAiSummary(null);
    
    const found = data.find(d => d.zip === searchTerm.trim());
    if (found) {
      setSelectedZip(found);
    } else {
      setSelectedZip(null);
      setSearchError(true);
    }
  };

  const handleGenerateSummary = async () => {
    if (!selectedZip) return;
    
    setIsGenerating(true);
    const summary = await getAISummaryForZip(selectedZip);
    setAiSummary(summary);
    setIsGenerating(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-600" />
            Neighborhood Lookup
          </h3>
          <p className="text-sm text-slate-500">Search a ZIP code to see specific data and get AI insights.</p>
        </div>
        
        <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto">
          <input
            type="text"
            placeholder="Enter ZIP (e.g. 78205)"
            className="border border-slate-300 rounded-lg px-4 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-48"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button 
            type="submit" 
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      {searchError && (
        <div className="p-4 bg-red-50 text-red-600 rounded-lg text-sm flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          ZIP Code not found in current San Antonio dataset. Try 78205, 78207, or 78258.
        </div>
      )}

      {selectedZip && (
        <div className="animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
              <div className="flex items-center gap-2 text-slate-400 mb-1 text-xs uppercase font-semibold">
                <Home className="w-3 h-3" /> Rent
              </div>
              <div className="text-xl font-bold text-slate-800">${selectedZip.median_rent.toLocaleString()}</div>
            </div>
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
              <div className="flex items-center gap-2 text-slate-400 mb-1 text-xs uppercase font-semibold">
                <DollarSign className="w-3 h-3" /> Income
              </div>
              <div className="text-xl font-bold text-slate-800">${selectedZip.median_income.toLocaleString()}</div>
            </div>
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
              <div className="flex items-center gap-2 text-slate-400 mb-1 text-xs uppercase font-semibold">
                <Bus className="w-3 h-3" /> Transit
              </div>
              <div className="text-xl font-bold text-slate-800">{selectedZip.bus_stops} Stops</div>
            </div>
            <div className={`p-4 rounded-lg border ${selectedZip.affordability_burden > 0.3 ? 'bg-red-50 border-red-100' : 'bg-green-50 border-green-100'}`}>
              <div className={`flex items-center gap-2 mb-1 text-xs uppercase font-semibold ${selectedZip.affordability_burden > 0.3 ? 'text-red-500' : 'text-green-500'}`}>
                <AlertTriangle className="w-3 h-3" /> Burden
              </div>
              <div className={`text-xl font-bold ${selectedZip.affordability_burden > 0.3 ? 'text-red-700' : 'text-green-700'}`}>
                {(selectedZip.affordability_burden * 100).toFixed(1)}%
              </div>
            </div>
          </div>

          {/* AI Section */}
          <div className="border-t border-slate-100 pt-6">
            {!aiSummary ? (
              <button
                onClick={handleGenerateSummary}
                disabled={isGenerating}
                className="flex items-center gap-2 text-sm font-medium text-purple-600 bg-purple-50 hover:bg-purple-100 px-4 py-2 rounded-lg transition-colors w-full sm:w-auto justify-center"
              >
                {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {isGenerating ? "Analyzing Neighborhood..." : "Generate AI Neighborhood Analysis"}
              </button>
            ) : (
              <div className="bg-purple-50 p-5 rounded-xl border border-purple-100">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  <h4 className="font-bold text-purple-800">AI Analysis for ZIP {selectedZip.zip}</h4>
                </div>
                <p className="text-slate-700 text-sm leading-relaxed">
                  {aiSummary}
                </p>
                <button 
                  onClick={() => setAiSummary(null)}
                  className="text-xs text-purple-500 hover:text-purple-700 mt-3 underline"
                >
                  Analyze another ZIP
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ZipLookup;
