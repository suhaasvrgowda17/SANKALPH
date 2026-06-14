import React, { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Search, 
  DollarSign, 
  ArrowUpRight, 
  Globe 
} from 'lucide-react';
import { CropPrice } from '../types';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';

interface MarketTrackerProps {
  prices: CropPrice[];
}

export default function MarketTracker({ prices }: MarketTrackerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCropId, setSelectedCropId] = useState(prices[0]?.id || '');

  // Filter crops
  const filteredCrops = prices.filter(crop => 
    crop.cropName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    crop.marketName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeCrop = prices.find(st => st.id === selectedCropId) || prices[0];

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    if (trend === 'up') return <TrendingUp className="w-4 h-4 text-emerald-400" />;
    if (trend === 'down') return <TrendingDown className="w-4 h-4 text-rose-400" />;
    return <Minus className="w-4 h-4 text-gray-400" />;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Crops Pricing List Sidebar inside view */}
      <div className="lg:col-span-5 bg-[#111827] border border-gray-800 rounded-2xl p-5 flex flex-col h-[520px]">
        <div className="flex items-center gap-2 mb-4">
          <Search className="w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search crop or APMC market..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-gray-950/50 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500/50"
          />
        </div>

        <div className="space-y-2.5 overflow-y-auto flex-1 pr-1">
          {filteredCrops.length === 0 ? (
            <div className="text-center py-10 text-gray-500 text-xs text-sans">
              No crops match search criteria.
            </div>
          ) : (
            filteredCrops.map((crop) => {
              const isSelected = crop.id === selectedCropId;
              return (
                <button
                  key={crop.id}
                  id={`crop-selector-${crop.id}`}
                  onClick={() => setSelectedCropId(crop.id)}
                  className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                    isSelected
                      ? 'bg-emerald-600/10 border-emerald-500/30 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.03)]'
                      : 'bg-gray-950/25 border-gray-800 hover:bg-gray-800/40 text-gray-300'
                  }`}
                >
                  <div className="space-y-1">
                    <span className="text-xs font-bold block">{crop.cropName}</span>
                    <span className="text-[10px] text-gray-500 block font-mono">{crop.marketName}</span>
                  </div>
                  
                  <div className="text-right space-y-1">
                    <span className="text-xs font-bold font-mono block">₹{crop.currentPrice}/Qtl</span>
                    <div className="flex items-center justify-end gap-1 text-[10px]">
                      {getTrendIcon(crop.trend)}
                      <span className={`font-semibold capitalize ${
                        crop.trend === 'up' ? 'text-emerald-400' : crop.trend === 'down' ? 'text-rose-400' : 'text-gray-400'
                      }`}>
                        {crop.trend}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chart and prediction analysis column */}
      <div className="lg:col-span-7 bg-[#111827] border border-gray-800 rounded-2xl p-6 flex flex-col justify-between h-[520px]">
        {activeCrop ? (
          <>
            <div>
              {/* Header Title with demand info */}
              <div className="flex items-start justify-between border-b border-gray-800 pb-4 mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-md font-bold text-white">{activeCrop.cropName} Pricing Trend</h3>
                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-mono font-bold ${
                      activeCrop.demandForecast === 'High' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                    }`}>
                      {activeCrop.demandForecast} Demand Forecast
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 font-mono mt-0.5">Primary Trading: {activeCrop.marketName}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-gray-500 block">Current Price (₹/Quintal)</span>
                  <span className="text-xl font-bold font-mono text-emerald-400">₹{activeCrop.currentPrice}</span>
                </div>
              </div>

              {/* Chart Plot */}
              <div className="h-64 mt-4 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={activeCrop.historicalData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis 
                      dataKey="date" 
                      stroke="#4b5563" 
                      fontSize={10} 
                      tickLine={false} 
                    />
                    <YAxis 
                      stroke="#4b5563" 
                      fontSize={10} 
                      tickLine={false} 
                      domain={['auto', 'auto']}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#030712', borderColor: '#374151', borderRadius: '8px' }} 
                      labelStyle={{ color: '#9ca3af', fontSize: '11px', fontFamily: 'monospace' }}
                      itemStyle={{ color: '#10b981', fontSize: '12px', fontWeight: 'bold' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="price" 
                      stroke="#10b981" 
                      strokeWidth={2.5} 
                      dot={{ fill: '#10b981', r: 4 }}
                      activeDot={{ r: 6 }} 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Smart insights block */}
            <div className="bg-gray-950/40 p-4 rounded-xl border border-gray-800 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-gray-300 font-medium block">Strategic APMC Trading Recommendation</span>
                  <p className="text-gray-500 text-[11px] font-sans mt-0.5">
                    {activeCrop.trend === 'up' 
                      ? 'Hold inventory if stored in cold vault; bids rising due to sugarcane/tomato shortages.' 
                      : 'Liquidate current stocks, processing mills reporting high volume arrivals.'}
                  </p>
                </div>
              </div>
              <a 
                href="https://agmarknet.gov.in" 
                target="_blank" 
                className="text-[10px] text-emerald-400 hover:underline flex items-center gap-1 font-mono hover:text-emerald-300 shrink-0 select-none ml-4"
              >
                <Globe className="w-3.5 h-3.5" />
                Agmarknet
              </a>
            </div>
          </>
        ) : (
          <div className="flex h-full items-center justify-center text-gray-500 text-xs">
            Select a crop to see historical APMC price trends.
          </div>
        )}
      </div>
    </div>
  );
}
