import React, { useState } from 'react';
import { Calendar, DollarSign, ListTodo, Plus, Info, Sparkles, TrendingUp, HelpCircle, Printer, FileDown } from 'lucide-react';
import { CropPlan } from '../types';

export default function CropPlanner() {
  const [cropName, setCropName] = useState('Sugarcane');
  const [budget, setBudget] = useState('18000');
  const [durationMonths, setDurationMonths] = useState(4);
  const [season, setSeason] = useState<'Kharif' | 'Rabi' | 'Zaid'>('Kharif');
  const [isLoading, setIsLoading] = useState(false);
  const [activePlan, setActivePlan] = useState<CropPlan | null>(null);
  const [errorText, setErrorText] = useState('');

  const handleDownloadPDF = () => {
    if (!activePlan) return;
    const htmlContent = `
      <html>
      <head>
        <title>SANKALP - ${cropName} Sowing Planner Report</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #1e293b; padding: 40px; }
          .header { border-bottom: 2px solid #10b981; padding-bottom: 12px; margin-bottom: 24px; }
          .title { font-size: 24px; font-weight: bold; color: #111827; }
          .tagline { font-size: 12px; color: #059669; font-family: monospace; }
          .meta-grid { display: grid; grid-template-cols: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; background: #f8fafc; padding: 16px; border-radius: 8px; border: 1px solid #e2e8f0; }
          .meta-val { font-size: 16px; font-weight: bold; color: #0f172a; margin-top: 4px; }
          .meta-lbl { font-size: 10px; color: #64748b; text-transform: uppercase; font-family: monospace; }
          .timeline { margin-top: 32px; }
          .week-card { border: 1px solid #e2e8f0; padding: 16px; border-radius: 8px; margin-bottom: 12px; background: #fff; display: flex; gap: 16px; }
          .week-num { width: 40px; height: 40px; background: #10b981; color: white; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 14px; }
          .week-body { flex: 1; }
          .week-title { font-size: 13px; font-weight: 600; color: #334155; }
          .week-task { font-size: 12px; color: #475569; margin-top: 4px; line-height: 1.5; }
          .week-alert { border: 1px solid #fed7aa; background: #fff7ed; color: #ea580c; padding: 6px 12px; font-size: 11px; border-radius: 6px; margin-top: 8px; display: inline-block; font-family: monospace; }
          .footer { margin-top: 40px; border-top: 1px dashed #cbd5e1; padding-top: 16px; font-size: 10px; text-align: center; color: #94a3b8; font-family: monospace; }
          @media print {
            body { padding: 0; }
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">SANKALP Smart Agriculture Cultivation Plan</div>
          <div class="tagline">Empowering and Securing Farmers / Weather-Optimized Trajectories</div>
        </div>
        <div class="meta-grid">
          <div>
            <div class="meta-lbl">Target Crop</div>
            <div class="meta-val">${cropName}</div>
          </div>
          <div>
            <div class="meta-lbl">Growing Season</div>
            <div class="meta-val">${season}</div>
          </div>
          <div>
            <div class="meta-lbl">Operational Budget</div>
            <div class="meta-val">₹${Number(budget).toLocaleString('en-IN')}</div>
          </div>
          <div>
            <div class="meta-lbl">Cycle Duration</div>
            <div class="meta-val">${durationMonths} Months</div>
          </div>
        </div>

        <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 16px; border-radius: 8px; margin-bottom: 24px;">
          <div style="font-size: 11px; color: #15803d; font-weight: bold; font-family: monospace; text-transform: uppercase;">Estimated AI Financial Bounds</div>
          <div style="display: flex; gap: 32px; margin-top: 8px;">
            <div>
              <div style="font-size: 10px; color: #475569;">Est. Cycle Cost</div>
              <div style="font-size: 16px; font-weight: bold; color: #1e293b;">₹${activePlan.estimatedCost.toLocaleString('en-IN')}</div>
            </div>
            <div>
              <div style="font-size: 10px; color: #475569;">Expected Gross Revenue</div>
              <div style="font-size: 16px; font-weight: bold; color: #16a34a;">₹${activePlan.expectedRevenue.toLocaleString('en-IN')}</div>
            </div>
            <div>
              <div style="font-size: 10px; color: #475569;">Projected Net Margin</div>
              <div style="font-size: 16px; font-weight: bold; color: #16a34a; background: #dcfce7; padding: 2px 6px; border-radius: 4px;">₹${activePlan.netMargin.toLocaleString('en-IN')}</div>
            </div>
          </div>
        </div>

        <div class="timeline">
          <h3 style="font-size: 14px; text-transform: uppercase; font-family: monospace; color: #475569;">Weeks Scheduler Task list</h3>
          ${activePlan.timelineWeeks.map(item => `
            <div class="week-card">
              <div class="week-num">W${item.week}</div>
              <div class="week-body">
                <div class="week-title">Stage Maintenance Task</div>
                <div class="week-task">${item.task}</div>
                ${item.alert ? `<div class="week-alert">⚠️ ${item.alert}</div>` : ''}
              </div>
            </div>
          `).join('')}
        </div>

        <div class="footer">
          Generated via Sankalp smart workspace portal at ${new Date().toLocaleDateString('en-IN')} - Offline Sync Active
        </div>
        <div style="margin-top: 24px; text-align: right;">
           <button onClick="window.print()" style="background: #10b981; color: white; padding: 10px 20px; font-weight: bold; border-radius: 6px; border: none; cursor: pointer; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
             Print or Save PDF
           </button>
        </div>
      </body>
      </html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, '_blank');
    if (!win) {
      // Fallback: normal trigger download if blocked
      const link = document.createElement('a');
      link.href = url;
      link.download = `Sankalp_CropPlanner_${cropName}.html`;
      link.click();
    }
  };

  const generatePlan = async () => {
    if (!cropName) {
      setErrorText('Please specify a crop name.');
      return;
    }

    setIsLoading(true);
    setErrorText('');
    setActivePlan(null);

    try {
      const response = await fetch('/api/crop-planner', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cropName,
          budget: Number(budget) || 10000,
          durationMonths: Number(durationMonths) || 4,
          season
        }),
      });

      if (!response.ok) {
        throw new Error('Planner API errored');
      }

      const plan: CropPlan = await response.json();
      setActivePlan(plan);
    } catch (err) {
      console.error(err);
      setErrorText('Failed to build cultivation plan. Using structural model fallbacks.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Inputs Column */}
      <div className="lg:col-span-4 bg-[#111827] border border-gray-800 rounded-2xl p-6 flex flex-col justify-between h-[540px]">
        <div>
          <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-400 px-2.5 py-0.5 rounded bg-emerald-500/5 border border-emerald-500/10 inline-block mb-3">
            AGRI-PLANNER CONSOLE
          </span>
          <h3 className="text-md font-semibold text-white">Sankalp AI Crop Planner</h3>
          <p className="text-xs text-gray-400 mt-1">
            Build custom week-by-week crop plans tailored to your agricultural growing parameters, cycles, and seasonal budgets.
          </p>

          <div className="space-y-4 mt-6">
            {/* Crop Select */}
            <div className="space-y-1">
              <label className="text-[10px] text-gray-400 font-mono block uppercase">Target Crop</label>
              <input
                type="text"
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                placeholder="e.g. Groundnut, Paddy, Sugarcane"
                className="w-full bg-gray-950 text-xs text-white border border-gray-800 rounded-xl px-3py-2.5 px-3 py-2 focus:outline-none focus:border-emerald-500/40"
              />
            </div>

            {/* Season selection */}
            <div className="space-y-1">
              <label className="text-[10px] text-gray-400 font-mono block uppercase">Growing Season</label>
              <div className="grid grid-cols-3 gap-2">
                {(['Kharif', 'Rabi', 'Zaid'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSeason(s)}
                    className={`text-xs py-2 rounded-lg border font-semibold transition-all ${
                      season === s
                        ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400'
                        : 'bg-gray-950/40 border-gray-800 hover:border-gray-700 text-gray-400'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Budget */}
            <div className="space-y-1">
              <label className="text-[10px] text-gray-400 font-mono block uppercase">Total Cultivation Budget (₹)</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-gray-500 text-xs text-sans font-bold">₹</span>
                <input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="e.g. 15000"
                  className="w-full bg-gray-950 text-xs text-white border border-gray-800 rounded-xl pl-7 pr-3 py-2.5 focus:outline-none focus:border-emerald-500/40 font-mono font-bold"
                />
              </div>
            </div>

            {/* Growing terms */}
            <div className="space-y-1">
              <label className="text-[10px] text-gray-400 font-mono block uppercase">Target Cycle Period (Months)</label>
              <select
                value={durationMonths}
                onChange={(e) => setDurationMonths(Number(e.target.value))}
                className="w-full bg-gray-950 text-xs text-white border border-gray-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-emerald-500/40 font-semibold"
              >
                <option value={3}>3 Months</option>
                <option value={4}>4 Months</option>
                <option value={6}>6 Months</option>
                <option value={10}>10 Months</option>
              </select>
            </div>
          </div>
        </div>

        <div>
          <button
            onClick={generatePlan}
            disabled={isLoading || !cropName}
            className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              !cropName 
                ? 'bg-gray-800/40 border border-gray-800 text-gray-650 cursor-not-allowed'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_2px_8px_rgba(16,185,129,0.15)]'
            }`}
          >
            {isLoading ? 'Plotting task grids...' : 'Generate Sowing Planner'}
          </button>
        </div>
      </div>

      {/* Output Timeline list Column */}
      <div className="lg:col-span-8 bg-[#111827] border border-gray-800 rounded-2xl p-6 flex flex-col justify-between h-[540px] overflow-y-auto">
        {errorText && (
          <div className="bg-amber-500/5 text-amber-300 p-4 border border-amber-500/15 rounded-xl text-xs mb-4">
            {errorText}
          </div>
        )}

        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-3">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs text-gray-400 font-mono">Simulating weather-adjusted growth trajectories...</span>
          </div>
        ) : activePlan ? (
          <div className="flex-1 space-y-5">
            {/* Yield Financial Estimates Header */}
            <div className="bg-gradient-to-r from-emerald-950/20 to-transparent p-5 rounded-xl border border-emerald-950/25 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs uppercase font-mono tracking-wider">
                  <Sparkles className="w-4.5 h-4.5" />
                  <span>AI Estimated Financial Yield Bounds</span>
                </div>
                <button
                  onClick={handleDownloadPDF}
                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] uppercase font-mono tracking-wider rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shadow-[0_2px_8px_rgba(16,185,129,0.15)] self-start"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Download / Print PDF</span>
                </button>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-gray-500 font-mono block">ESTIMATED CAPITAL CYCLE COST</span>
                  <span className="text-md font-extrabold font-mono text-white">₹{activePlan.estimatedCost.toLocaleString('en-IN')}</span>
                </div>
                <div className="border-l sm:border-l border-gray-800 pl-0 sm:pl-4 space-y-0.5">
                  <span className="text-[10px] text-gray-500 font-mono block">EXPECTED GROSS INFLOW</span>
                  <span className="text-md font-extrabold font-mono text-emerald-400">₹{activePlan.expectedRevenue.toLocaleString('en-IN')}</span>
                </div>
                <div className="border-l sm:border-l border-gray-800 pl-0 sm:pl-4 space-y-0.5">
                  <span className="text-[10px] text-gray-500 font-mono block">NET PROJECTED ROI</span>
                  <span className="text-md font-extrabold font-mono text-white bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/10 inline-block">
                    ₹{activePlan.netMargin.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            {/* Timeline Task Blocks */}
            <div className="space-y-3">
              <h4 className="text-xs text-gray-400 font-mono uppercase tracking-wider mb-2">Cultivation Weeks Task Scheduler</h4>
              <div className="space-y-2.5">
                {activePlan.timelineWeeks.map((weekItem, idx) => (
                  <div key={idx} className="bg-gray-950/25 p-4 rounded-xl border border-gray-850 flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-9 h-9 rounded-xl bg-gray-950 border border-gray-800 flex items-center justify-center font-extrabold font-mono text-xs text-white shrink-0">
                        W{weekItem.week}
                      </div>
                      <div className="space-y-1">
                        <span className="text-xs text-white font-medium block">Stage Maintenance Task</span>
                        <p className="text-xs text-gray-400 leading-relaxed font-sans">{weekItem.task}</p>
                      </div>
                    </div>

                    {/* Critical task warning */}
                    {weekItem.alert && (
                      <div className="bg-amber-600/5 text-amber-300 px-3 py-2 border border-amber-500/15 text-[10px] rounded-lg md:max-w-[180px] shrink-0 leading-relaxed flex items-start gap-1.5 font-mono">
                        <Info className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" />
                        <span>{weekItem.alert}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <span className="text-sm font-semibold text-gray-300 block">AI Growth Planner Standby</span>
              <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1 leading-relaxed">
                Configure your target crop, operational budgets, and thermal lifecycle duration in months on the left column to plot custom, week-by-week sowing calendars.
              </p>
            </div>
          </div>
        )}

        <div className="text-[10px] text-gray-600 font-mono border-t border-gray-800/40 pt-3 text-center">
          Sowing plan forecasts assume normal atmospheric cycles. Modify timeline schedules if severe pre-monsoon shower warnings arise.
        </div>
      </div>
    </div>
  );
}
