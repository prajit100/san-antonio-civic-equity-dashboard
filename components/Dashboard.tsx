import React from 'react';
import { MergedData } from '../types';
import KPIGrid from './KPIGrid';
import CivicCharts from './CivicChart';
import DataGrid from './DataGrid';
import InsightPanel from './InsightPanel';
import ZipLookup from './ZipLookup';
import { Download, RefreshCw } from 'lucide-react';
import { downloadCSV } from '../utils';

interface DashboardProps {
  data: MergedData[];
  onReset: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ data, onReset }) => {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Data Overview</h2>
          <p className="text-slate-500">Analysis of {data.length} ZIP codes in San Antonio</p>
        </div>
        <div className="flex gap-3 mt-4 md:mt-0">
           <button 
            onClick={() => downloadCSV(data)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 font-medium hover:bg-slate-50 transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button 
            onClick={onReset}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg font-medium hover:bg-slate-700 transition-colors shadow-sm"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh Data
          </button>
        </div>
      </div>

      <ZipLookup data={data} />

      <KPIGrid data={data} />
      
      <InsightPanel data={data} />

      <CivicCharts data={data} />

      <DataGrid data={data} />
      
      <footer className="text-center text-slate-400 text-sm py-8">
        <p>San Antonio Civic Equity Dashboard • Data Sources: US Census Bureau (ACS), VIA Metropolitan Transit</p>
      </footer>
    </div>
  );
};

export default Dashboard;