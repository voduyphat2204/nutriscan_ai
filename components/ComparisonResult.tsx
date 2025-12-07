import React from 'react';
import { ComparisonAnalysis, Language } from '../types';
import { Trophy, CheckCircle, XCircle, Swords, ArrowRight, Wallet, BadgePercent } from 'lucide-react';
import { TRANSLATIONS } from '../constants';

interface ComparisonResultProps {
  data: ComparisonAnalysis;
  onReset: () => void;
  language: Language;
}

const ComparisonResult: React.FC<ComparisonResultProps> = ({ data, onReset, language }) => {
  const t = TRANSLATIONS[language];
  return (
    <div className="pb-24 animate-fade-in space-y-6">
      
      {/* Header: The Winner */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center p-4 bg-yellow-100 text-yellow-600 rounded-full mb-2 shadow-sm">
            <Trophy size={40} fill="currentColor" />
        </div>
        <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500">{t.winner_is}</h2>
        <h1 className="text-3xl font-extrabold text-slate-900">
            {data.winner === 'A' ? data.productA.name : data.winner === 'B' ? data.productB.name : t.tie}
        </h1>
      </div>

      {/* Comparison Cards */}
      <div className="grid grid-cols-2 gap-3">
        {/* Product A Card */}
        <div className={`p-4 rounded-2xl border-2 flex flex-col items-center text-center transition-all ${data.winner === 'A' ? 'border-brand-500 bg-brand-50 shadow-md' : 'border-slate-100 bg-white opacity-70'}`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-3 font-bold text-lg ${data.winner === 'A' ? 'bg-brand-500 text-white' : 'bg-slate-200 text-slate-500'}`}>A</div>
            <h3 className="font-bold text-sm line-clamp-2 h-10">{data.productA.name || "Product A"}</h3>
            <span className={`text-xs font-bold px-2 py-1 rounded-full mt-2 ${data.winner === 'A' ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-500'}`}>
                {t.score}: {data.productA.score}
            </span>
            <p className="text-[10px] mt-2 text-slate-500">{data.productA.keyFeature}</p>
        </div>

        {/* Product B Card */}
        <div className={`p-4 rounded-2xl border-2 flex flex-col items-center text-center transition-all ${data.winner === 'B' ? 'border-brand-500 bg-brand-50 shadow-md' : 'border-slate-100 bg-white opacity-70'}`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-3 font-bold text-lg ${data.winner === 'B' ? 'bg-brand-500 text-white' : 'bg-slate-200 text-slate-500'}`}>B</div>
            <h3 className="font-bold text-sm line-clamp-2 h-10">{data.productB.name || "Product B"}</h3>
            <span className={`text-xs font-bold px-2 py-1 rounded-full mt-2 ${data.winner === 'B' ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-500'}`}>
                {t.score}: {data.productB.score}
            </span>
            <p className="text-[10px] mt-2 text-slate-500">{data.productB.keyFeature}</p>
        </div>
      </div>

      {/* Economic Winner Card (New) */}
      {data.economicWinner && (
          <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-3xl shadow-sm">
             <div className="flex items-center gap-2 mb-2">
                 <Wallet size={20} className="text-emerald-600" />
                 <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-800">{t.econ_winner}</h3>
             </div>
             <div className="flex items-center gap-3">
                 <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-lg border-2 border-emerald-300">
                     {data.economicWinner.winner}
                 </div>
                 <p className="text-sm text-emerald-900 font-medium leading-tight">
                     {data.economicWinner.message}
                 </p>
             </div>
          </div>
      )}

      {/* Reasoning Section */}
      <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-xl">
          <div className="flex items-center gap-2 mb-3">
              <Swords size={20} className="text-orange-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider">{t.why_won}</h3>
          </div>
          <p className="text-sm leading-relaxed opacity-90">
              {data.reasoning}
          </p>
      </div>

      {/* Key Differences */}
      <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
        <h3 className="font-semibold text-lg mb-4 text-slate-800">{t.key_diff}</h3>
        <div className="space-y-3">
            {data.keyDifferences.map((diff, idx) => (
                <div key={idx} className="flex items-start gap-3">
                    <CheckCircle size={18} className="text-brand-500 mt-0.5 shrink-0" />
                    <p className="text-sm text-slate-600">{diff}</p>
                </div>
            ))}
        </div>
      </div>

      <button 
        onClick={onReset}
        className="w-full py-4 bg-white border-2 border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 active:scale-95 transition-all"
      >
        {t.compare_other}
      </button>

    </div>
  );
};

export default ComparisonResult;