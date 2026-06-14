import React from 'react';
import { Award, ArrowUpRight, HelpCircle, ShieldCheck } from 'lucide-react';
import { GovScheme } from '../types';

interface GovSchemesProps {
  schemes: GovScheme[];
}

export default function GovSchemes({ schemes }: GovSchemesProps) {
  return (
    <div className="space-y-6">
      {/* Upper info card */}
      <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/15 flex items-center justify-center shrink-0">
            <Award className="w-5.5 h-5.5" />
          </div>
          <div>
            <h3 className="text-md font-semibold text-white">Central Government Welfare Scheme Index</h3>
            <p className="text-xs text-gray-400 font-sans mt-0.5">Explore active central and state subsidies, custom grant applications or crop insurance coverage grids.</p>
          </div>
        </div>
        <div className="text-right shrink-0">
          <span className="text-[10px] bg-emerald-500/10 text-emerald-300 font-mono px-2.5 py-1 rounded-full border border-emerald-500/20">
            Aadhaar Integrated
          </span>
        </div>
      </div>

      {/* Grid listing */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {schemes.map((scheme) => (
          <div key={scheme.id} className="bg-[#111827] border border-gray-800 rounded-2xl p-5 flex flex-col justify-between space-y-4 shadow-sm hover:border-emerald-500/20 transition-all group">
            <div className="space-y-3">
              {/* Header card info */}
              <div className="flex items-start justify-between border-b border-gray-800 pb-3">
                <div className="space-y-0.5">
                  <h4 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">{scheme.name}</h4>
                  <span className="text-[10px] text-gray-500 font-mono uppercase block">Sankalp Scheme Matcher</span>
                </div>
                
                {scheme.subsidyPercentage && (
                  <span className="text-[10px] bg-emerald-500/10 text-emerald-400 font-mono font-extrabold px-2 py-0.5 rounded border border-emerald-500/15">
                    {scheme.subsidyPercentage}% Financed
                  </span>
                )}
              </div>

              {/* Benefit & Eligibility */}
              <div className="space-y-2.5 text-xs">
                <div className="space-y-0.5 leading-relaxed">
                  <span className="text-[10px] text-gray-500 font-mono uppercase block">Benefit Package</span>
                  <p className="text-gray-300 font-sans">{scheme.benefit}</p>
                </div>
                <div className="space-y-0.5 leading-relaxed">
                  <span className="text-[10px] text-gray-500 font-mono uppercase block">Target Eligibility</span>
                  <p className="text-gray-400 font-sans">{scheme.eligibility}</p>
                </div>
              </div>
            </div>

            {/* Application link */}
            <div className="pt-2 border-t border-gray-800/60 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-mono">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Verified Official scheme</span>
              </div>
              <a
                href={scheme.applicationLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs bg-gray-950 hover:bg-gray-900 border border-gray-800 hover:border-gray-700 text-white font-medium px-4 py-2 rounded-xl flex items-center gap-1.5 transition-all select-none"
              >
                <span>Official Application portal</span>
                <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-all" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
