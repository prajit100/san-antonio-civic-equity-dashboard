import React, { useState } from 'react';
import { MergedData, SortConfig, SortKey } from '../types';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

interface DataGridProps {
  data: MergedData[];
}

const DataGrid: React.FC<DataGridProps> = ({ data }) => {
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'affordability_burden', direction: 'desc' });

  const sortedData = React.useMemo(() => {
    const sortableItems = [...data];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [data, sortConfig]);

  const requestSort = (key: SortKey) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    } else if (sortConfig.key !== key) {
      // Default sort directions based on column type
      if (key === 'median_rent' || key === 'affordability_burden') direction = 'desc';
      else direction = 'asc';
    }
    setSortConfig({ key, direction });
  };

  const SortIcon = ({ column }: { column: SortKey }) => {
    if (sortConfig.key !== column) return <ArrowUpDown className="w-4 h-4 ml-1 text-slate-400" />;
    return sortConfig.direction === 'asc' ? 
      <ArrowUp className="w-4 h-4 ml-1 text-blue-600" /> : 
      <ArrowDown className="w-4 h-4 ml-1 text-blue-600" />;
  };

  // Find max burden for auto-highlighting
  const maxBurden = Math.max(...data.map(d => d.affordability_burden));

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden mb-8">
      <div className="px-6 py-4 border-b border-slate-100">
        <h3 className="text-lg font-bold text-slate-800">Detailed Dataset</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-500 uppercase font-medium">
            <tr>
              <th className="px-6 py-3 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => requestSort('zip')}>
                <div className="flex items-center">ZIP <SortIcon column="zip" /></div>
              </th>
              <th className="px-6 py-3 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => requestSort('median_rent')}>
                <div className="flex items-center">Median Rent <SortIcon column="median_rent" /></div>
              </th>
              <th className="px-6 py-3 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => requestSort('median_income')}>
                <div className="flex items-center">Median Income <SortIcon column="median_income" /></div>
              </th>
              <th className="px-6 py-3 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => requestSort('affordability_burden')}>
                <div className="flex items-center">Rent Burden Ratio <SortIcon column="affordability_burden" /></div>
              </th>
              <th className="px-6 py-3 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => requestSort('bus_stops')}>
                <div className="flex items-center">Bus Stops <SortIcon column="bus_stops" /></div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sortedData.map((row) => {
              const isHighBurden = row.affordability_burden === maxBurden;
              return (
                <tr 
                  key={row.zip} 
                  className={`hover:bg-slate-50 transition-colors ${isHighBurden ? 'bg-red-50' : ''}`}
                >
                  <td className="px-6 py-4 font-medium text-slate-900">{row.zip}</td>
                  <td className="px-6 py-4 text-slate-600">${row.median_rent.toLocaleString()}</td>
                  <td className="px-6 py-4 text-slate-600">${row.median_income.toLocaleString()}</td>
                  <td className={`px-6 py-4 font-semibold ${row.affordability_burden > 0.3 ? 'text-red-600' : 'text-green-600'}`}>
                    {(row.affordability_burden * 100).toFixed(2)}%
                  </td>
                  <td className="px-6 py-4 text-slate-600">{row.bus_stops}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataGrid;
