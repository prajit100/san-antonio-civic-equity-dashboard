import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
  Line,
  Cell
} from 'recharts';
import { MergedData } from '../types';

interface ChartsProps {
  data: MergedData[];
}

const CivicCharts: React.FC<ChartsProps> = ({ data }) => {
  // Prepare data: Sort by Burden for Chart 2 to make it readable, 
  // Sort by Income for Chart 1
  const incomeSorted = [...data].sort((a, b) => a.median_income - b.median_income);
  const burdenSorted = [...data].sort((a, b) => b.affordability_burden - a.affordability_burden).slice(0, 20); // Top 20 for readability

  const formatCurrency = (value: number) => `$${value.toLocaleString()}`;
  const formatPercent = (value: number) => `${(value * 100).toFixed(0)}%`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      {/* Chart 1: Rent vs Income */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Median Rent vs. Household Income</h3>
        <div className="h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={incomeSorted}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis 
                dataKey="zip" 
                tick={{ fontSize: 10 }} 
                angle={-45} 
                textAnchor="end" 
                interval={0} // Show all ZIPs if possible, or set to 'preserveStartEnd'
              />
              <YAxis yAxisId="left" orientation="left" stroke="#64748b" tickFormatter={formatCurrency} />
              <YAxis yAxisId="right" orientation="right" stroke="#64748b" tickFormatter={formatCurrency} />
              <Tooltip 
                formatter={(value: number, name: string) => [formatCurrency(value), name === 'median_rent' ? 'Median Rent' : 'Median Income']}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Legend />
              <Bar yAxisId="left" dataKey="median_rent" name="Median Rent" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar yAxisId="right" dataKey="median_income" name="Median Income" fill="#94a3b8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="text-xs text-slate-400 mt-2 text-center">Sorted by Median Income (Ascending)</p>
      </div>

      {/* Chart 2: Burden vs Bus Stops */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Rent Burden vs. Transit Access (Top 20 Burdened)</h3>
        <div className="h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={burdenSorted}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis 
                dataKey="zip" 
                tick={{ fontSize: 10 }} 
                angle={-45} 
                textAnchor="end" 
              />
              <YAxis 
                yAxisId="left" 
                label={{ value: 'Burden %', angle: -90, position: 'insideLeft', style: { fill: '#ef4444' } }} 
                tickFormatter={formatPercent}
                stroke="#ef4444"
              />
              <YAxis 
                yAxisId="right" 
                orientation="right" 
                label={{ value: 'Bus Stops', angle: 90, position: 'insideRight', style: { fill: '#f59e0b' } }} 
                stroke="#f59e0b"
              />
              <Tooltip 
                 formatter={(value: number, name: string) => {
                   if (name === 'affordability_burden') return [(value * 100).toFixed(1) + '%', 'Burden'];
                   return [value, 'Bus Stops'];
                 }}
                 contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Legend />
              <Bar yAxisId="left" dataKey="affordability_burden" name="Burden Ratio" fill="#ef4444" barSize={20} radius={[4, 4, 0, 0]}>
                {burdenSorted.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={`rgba(239, 68, 68, ${1 - index * 0.02})`} />
                ))}
              </Bar>
              <Line yAxisId="right" type="monotone" dataKey="bus_stops" name="Bus Stops" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <p className="text-xs text-slate-400 mt-2 text-center">Showing ZIPs with highest rent burdens first</p>
      </div>
    </div>
  );
};

export default CivicCharts;
