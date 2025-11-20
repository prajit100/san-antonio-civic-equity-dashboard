import React from 'react';
import { MergedData } from '../types';
import { TrendingUp, Bus, AlertTriangle, Map } from 'lucide-react';

interface KPIGridProps {
  data: MergedData[];
}

const KPIGrid: React.FC<KPIGridProps> = ({ data }) => {
  if (data.length === 0) return null;

  // 1. Highest Burden
  const highestBurden = [...data].sort((a, b) => b.affordability_burden - a.affordability_burden)[0];

  // 2. Lowest Bus Stops (filtering out 0 if needed, but usually 0 is valid low)
  const lowestTransit = [...data].sort((a, b) => a.bus_stops - b.bus_stops)[0];

  // 3. Overlap: High Burden + Low Transit
  // Logic: Sort by "Badness Score" (Rank of Burden + Rank of Transit Reverse)
  const sortedByBurden = [...data].sort((a, b) => b.affordability_burden - a.affordability_burden);
  const sortedByTransit = [...data].sort((a, b) => a.bus_stops - b.bus_stops); // Ascending (low is bad)
  
  let overlapZip = data[0];
  let maxScore = -1;

  data.forEach(item => {
    const burdenRank = sortedByBurden.findIndex(i => i.zip === item.zip);
    const transitRank = sortedByTransit.findIndex(i => i.zip === item.zip);
    // Closer to 0 index is "worse" for the metric we are tracking (High Burden, Low Transit)
    // We want to find the item where the SUM of indices is LOWEST.
    // Let's invert: Score = (Length - BurdenRank) + (Length - TransitRank). Max score wins.
    const score = (data.length - burdenRank) + (data.length - transitRank);
    if (score > maxScore) {
      maxScore = score;
      overlapZip = item;
    }
  });

  const Card = ({ title, value, subtext, icon: Icon, color }: any) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
        <h4 className="text-2xl font-bold text-slate-900">{value}</h4>
        <p className="text-xs text-slate-400 mt-1">{subtext}</p>
      </div>
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <Card
        title="Highest Rent Burden"
        value={`ZIP ${highestBurden.zip}`}
        subtext={`${(highestBurden.affordability_burden * 100).toFixed(1)}% of income spent on rent`}
        icon={TrendingUp}
        color="bg-red-500"
      />
      <Card
        title="Lowest Transit Access"
        value={`ZIP ${lowestTransit.zip}`}
        subtext={`Only ${lowestTransit.bus_stops} bus stops`}
        icon={Bus}
        color="bg-amber-500"
      />
      <Card
        title="Equity Gap (Overlap)"
        value={`ZIP ${overlapZip.zip}`}
        subtext="High rent + Low transit"
        icon={AlertTriangle}
        color="bg-indigo-500"
      />
      <Card
        title="Total Coverage"
        value={`${data.length}`}
        subtext="San Antonio ZIP Codes analyzed"
        icon={Map}
        color="bg-emerald-500"
      />
    </div>
  );
};

export default KPIGrid;
