import React from 'react';
import { MergedData } from '../types';
import { Lightbulb } from 'lucide-react';

interface InsightPanelProps {
  data: MergedData[];
}

const InsightPanel: React.FC<InsightPanelProps> = ({ data }) => {
  if (data.length === 0) return null;

  // Logic for insights
  const sortedByBurden = [...data].sort((a, b) => b.affordability_burden - a.affordability_burden);
  const top3Burden = sortedByBurden.slice(0, 3);

  const sortedByTransit = [...data].sort((a, b) => a.bus_stops - b.bus_stops);
  const bottom3Transit = sortedByTransit.slice(0, 3);

  // Intersection logic
  const highBurdenZips = new Set(sortedByBurden.slice(0, Math.ceil(data.length * 0.25)).map(d => d.zip)); // Top 25%
  const lowTransitZips = new Set(sortedByTransit.slice(0, Math.ceil(data.length * 0.25)).map(d => d.zip)); // Bottom 25%
  
  const overlap = data.filter(d => highBurdenZips.has(d.zip) && lowTransitZips.has(d.zip));

  return (
    <div className="bg-slate-800 text-white p-8 rounded-2xl shadow-lg mb-8">
      <div className="flex items-center mb-6">
        <Lightbulb className="w-6 h-6 text-yellow-400 mr-3" />
        <h3 className="text-xl font-bold">Key Insights & Patterns</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h4 className="text-yellow-400 font-semibold uppercase tracking-wider text-xs mb-2">High Rent Burden</h4>
          <p className="text-slate-300 text-sm leading-relaxed">
            The ZIP codes <strong>{top3Burden.map(d => d.zip).join(', ')}</strong> struggle most with affordability. 
            Residents in {top3Burden[0].zip} pay approximately <strong>{(top3Burden[0].affordability_burden * 100).toFixed(0)}%</strong> of their monthly income on rent.
          </p>
        </div>

        <div>
          <h4 className="text-blue-400 font-semibold uppercase tracking-wider text-xs mb-2">Transit Deserts</h4>
          <p className="text-slate-300 text-sm leading-relaxed">
            Public transit infrastructure is scarcest in ZIPs <strong>{bottom3Transit.map(d => d.zip).join(', ')}</strong>. 
            ZIP {bottom3Transit[0].zip} has only {bottom3Transit[0].bus_stops} documented stops, severely limiting mobility for non-car owners.
          </p>
        </div>

        <div>
          <h4 className="text-red-400 font-semibold uppercase tracking-wider text-xs mb-2">Critical Action Areas</h4>
          <p className="text-slate-300 text-sm leading-relaxed">
            {overlap.length > 0 ? (
              <>
                We identified <strong>{overlap.length} ZIP codes</strong> (including {overlap.slice(0, 2).map(d => d.zip).join(', ')}) where high rent prices overlap with poor transit access. These areas represent the highest risk for displacement and economic isolation.
              </>
            ) : (
              <>
                Interestingly, the data shows little direct overlap between the absolute highest rent burden and lowest transit access, suggesting distinct geographic clusters for these issues.
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

export default InsightPanel;
