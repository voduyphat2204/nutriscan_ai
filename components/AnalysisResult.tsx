import React, { useState } from 'react';
import { ScanAnalysis, Language } from '../types';
import { TRANSLATIONS } from '../constants';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { AlertTriangle, CheckCircle, XCircle, ChevronRight, Info, Zap, Scale, Droplets, Cookie, Activity, DollarSign, PiggyBank, TrendingUp, TrendingDown, Utensils, Wind, Sparkles, ShieldAlert, Users, Microscope, Siren, CheckCheck, ShoppingBasket, Check } from 'lucide-react';

interface AnalysisResultProps {
  data: ScanAnalysis;
  onChatClick: () => void;
  onInspectIngredient: (name: string) => void;
  language: Language;
  onAddToPantry?: (item: ScanAnalysis) => void;
}

const AnalysisResult: React.FC<AnalysisResultProps> = ({ data, onChatClick, onInspectIngredient, language, onAddToPantry }) => {
  const t = TRANSLATIONS[language];
  const [isAdded, setIsAdded] = useState(false);
  const scoreColor = data.nutriScore > 75 ? '#22c55e' : data.nutriScore > 40 ? '#eab308' : '#ef4444';
  
  const handleAddToPantry = () => {
      if (onAddToPantry && !isAdded) {
          onAddToPantry(data);
          setIsAdded(true);
      }
  };

  const verdictIcon = () => {
    switch (data.verdict) {
      case 'SAFE': return <CheckCircle className="text-green-500" size={32} />;
      case 'CAUTION': return <Info className="text-yellow-500" size={32} />;
      case 'AVOID': return <XCircle className="text-red-500" size={32} />;
    }
  };

  const verdictBg = () => {
    switch (data.verdict) {
      case 'SAFE': return 'bg-green-50 border-green-200';
      case 'CAUTION': return 'bg-yellow-50 border-yellow-200';
      case 'AVOID': return 'bg-red-50 border-red-200';
    }
  };

  const chartData = data.macros.map(m => ({ name: m.name, value: m.value }));
  const COLORS = ['#8884d8', '#82ca9d', '#ffc658'];

  // Helper to get icon for Reality Check
  const getRealityIcon = (type: string) => {
    switch (type) {
        case 'sugar': return <Cookie size={32} className="text-orange-500" />;
        case 'salt': return <Scale size={32} className="text-blue-500" />;
        case 'fat': return <Droplets size={32} className="text-yellow-600" />;
        default: return <Zap size={32} className="text-purple-500" />;
    }
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in relative">
      
      {/* Floating Add To Pantry Button (Top Right) */}
      <button 
        onClick={handleAddToPantry}
        disabled={isAdded}
        className={`absolute top-0 right-0 z-20 flex items-center gap-2 px-4 py-2 rounded-full font-bold text-xs shadow-lg transition-all transform ${
            isAdded ? 'bg-green-100 text-green-700 scale-95' : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95'
        }`}
      >
          {isAdded ? <Check size={14} /> : <ShoppingBasket size={14} />}
          {isAdded ? t.added_to_pantry : t.add_to_pantry}
      </button>

      {/* Header Card */}
      <div className={`p-6 rounded-3xl border ${verdictBg()} shadow-sm flex items-center justify-between relative overflow-hidden`}>
        <div className="z-10 mt-6"> 
          <p className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-1">{t.verdict}</p>
          <h2 className="text-3xl font-bold text-slate-900">{data.verdict}</h2>
        </div>
        <div className="flex flex-col items-center z-10 mt-6">
             <div className="relative w-16 h-16 flex items-center justify-center rounded-full border-4" style={{ borderColor: scoreColor }}>
                <span className="text-xl font-bold" style={{ color: scoreColor }}>{data.nutriScore}</span>
             </div>
             <span className="text-xs font-medium mt-1 text-slate-400">{t.nutri_score}</span>
        </div>
      </div>

      {/* GIFT GUARD ALERT (High Priority) */}
      {data.guestWarnings && data.guestWarnings.length > 0 && (
          <div className="bg-red-600 text-white p-6 rounded-3xl shadow-xl shadow-red-200 relative overflow-hidden animate-pulse">
             <div className="absolute -right-4 -top-4 opacity-20">
                 <ShieldAlert size={120} />
             </div>
             <div className="relative z-10">
                 <div className="flex items-center gap-2 mb-3">
                     <div className="p-1.5 bg-white/20 rounded-full">
                         <Users size={18} />
                     </div>
                     <span className="text-xs font-bold uppercase tracking-wider">{t.gift_guard}</span>
                 </div>
                 <h3 className="text-lg font-bold mb-2">{t.unsafe_party}</h3>
                 <div className="space-y-2">
                     {data.guestWarnings.map((warn, idx) => (
                         <div key={idx} className="bg-white/10 p-3 rounded-xl backdrop-blur-md">
                             <p className="font-bold text-sm">⚠️ {warn.guestName}</p>
                             <p className="text-xs opacity-90">{warn.issue}</p>
                         </div>
                     ))}
                 </div>
             </div>
          </div>
      )}

      {/* MARKETING LIE DETECTOR */}
      {data.marketingDeception && (
          <div className={`p-6 rounded-3xl border shadow-lg relative overflow-hidden ${
              data.marketingDeception.status === 'BUSTED' ? 'bg-red-50 border-red-200' : 
              data.marketingDeception.status === 'VERIFIED' ? 'bg-green-50 border-green-200' : 'bg-orange-50 border-orange-200'
          }`}>
             <div className="absolute -right-6 -bottom-6 opacity-10">
                 <Siren size={150} className={data.marketingDeception.status === 'BUSTED' ? 'text-red-900' : 'text-green-900'} />
             </div>
             
             <div className="relative z-10">
                 <div className="flex items-center gap-2 mb-3">
                     <div className={`p-1.5 rounded-lg ${
                         data.marketingDeception.status === 'BUSTED' ? 'bg-red-100 text-red-600' : 
                         data.marketingDeception.status === 'VERIFIED' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'
                     }`}>
                         {data.marketingDeception.status === 'BUSTED' ? <Siren size={20} /> : 
                          data.marketingDeception.status === 'VERIFIED' ? <CheckCheck size={20} /> : <AlertTriangle size={20} />}
                     </div>
                     <span className="text-xs font-bold uppercase tracking-wider text-slate-700">{t.marketing_detector}</span>
                 </div>

                 <div className="mb-4">
                     <h3 className={`text-2xl font-black uppercase tracking-tight ${
                         data.marketingDeception.status === 'BUSTED' ? 'text-red-600' : 
                         data.marketingDeception.status === 'VERIFIED' ? 'text-green-600' : 'text-orange-600'
                     }`}>
                         {data.marketingDeception.status === 'BUSTED' ? t.marketing_busted : 
                          data.marketingDeception.status === 'VERIFIED' ? t.marketing_verified : t.marketing_sketchy}
                     </h3>
                 </div>

                 <div className="bg-white/60 rounded-xl p-4 backdrop-blur-sm border border-white/40">
                     <div className="mb-2">
                         <p className="text-[10px] font-bold text-slate-400 uppercase">{t.claim}</p>
                         <p className="text-sm font-bold text-slate-800 italic">"{data.marketingDeception.claim}"</p>
                     </div>
                     <div className="w-full h-px bg-slate-200 my-2"></div>
                     <div>
                         <p className="text-[10px] font-bold text-slate-400 uppercase">{t.truth}</p>
                         <p className="text-sm font-medium text-slate-700">{data.marketingDeception.reality}</p>
                     </div>
                 </div>
             </div>
          </div>
      )}

      {/* FLAVOR SIMULATOR CARD */}
      {data.flavorProfile && (
          <div className="bg-gradient-to-br from-violet-50 to-purple-100 p-6 rounded-3xl border border-violet-200 shadow-sm relative overflow-hidden">
             <div className="absolute right-0 top-0 opacity-10">
                <Utensils size={140} className="text-violet-600" />
             </div>
             <div className="relative z-10">
                <div className="flex items-center gap-2 mb-4">
                     <div className="p-2 bg-violet-200 text-violet-700 rounded-lg">
                         <Sparkles size={20} />
                     </div>
                     <span className="text-xs font-bold uppercase tracking-wider text-violet-800">{t.flavor_sim}</span>
                </div>

                {/* Score Bar */}
                <div className="mb-4">
                    <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                        <span>{t.palatability}</span>
                        <span>{data.flavorProfile.palatabilityScore}/10</span>
                    </div>
                    <div className="w-full bg-white/50 rounded-full h-2">
                        <div 
                            className="bg-violet-500 h-2 rounded-full transition-all duration-1000" 
                            style={{ width: `${data.flavorProfile.palatabilityScore * 10}%` }}
                        ></div>
                    </div>
                </div>

                {/* Texture & Scent */}
                <div className="flex gap-4 mb-4">
                    <div className="flex-1 bg-white/60 p-3 rounded-xl backdrop-blur-sm">
                        <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">{t.texture}</p>
                        <p className="text-sm font-bold text-slate-800">{data.flavorProfile.texture}</p>
                    </div>
                    {data.flavorProfile.scent && (
                        <div className="flex-1 bg-white/60 p-3 rounded-xl backdrop-blur-sm">
                            <div className="flex items-center gap-1 mb-1">
                                <Wind size={10} className="text-slate-400"/>
                                <p className="text-[10px] font-bold text-slate-500 uppercase">{t.aroma}</p>
                            </div>
                            <p className="text-sm font-bold text-slate-800 line-clamp-1">{data.flavorProfile.scent}</p>
                        </div>
                    )}
                </div>

                {/* Prediction */}
                <div className="mb-4">
                     <p className="text-sm text-slate-800 leading-relaxed font-medium italic">
                         "{data.flavorProfile.description}"
                     </p>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2">
                    {data.flavorProfile.tasteTags.map((tag, idx) => (
                        <span key={idx} className="px-2 py-1 bg-violet-200/50 text-violet-900 rounded-md text-xs font-bold border border-violet-200">
                            {tag}
                        </span>
                    ))}
                </div>
             </div>
          </div>
      )}

      {/* NUTRI-ECONOMICS CARD */}
      {data.economics && (
          <div className="bg-gradient-to-br from-yellow-50 to-amber-50 p-6 rounded-3xl border border-amber-200 shadow-sm relative overflow-hidden">
             <div className="absolute right-0 bottom-0 opacity-10">
                <PiggyBank size={120} className="text-amber-600" />
             </div>
             <div className="relative z-10">
                 <div className="flex items-center gap-2 mb-3">
                     <div className="p-2 bg-amber-200 text-amber-700 rounded-lg">
                         <DollarSign size={20} />
                     </div>
                     <span className="text-xs font-bold uppercase tracking-wider text-amber-800">{t.economics}</span>
                 </div>
                 
                 <h3 className="text-xl font-bold text-slate-800 mb-1">{data.economics.costPerUnit}</h3>
                 
                 <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-bold mb-3 ${
                     data.economics.verdict === 'GOOD_DEAL' ? 'bg-green-100 text-green-700' :
                     data.economics.verdict === 'EXPENSIVE' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'
                 }`}>
                     {data.economics.verdict === 'GOOD_DEAL' ? <TrendingDown size={14} /> : 
                      data.economics.verdict === 'EXPENSIVE' ? <TrendingUp size={14} /> : null}
                     {data.economics.verdict.replace('_', ' ')}
                 </div>

                 <p className="text-sm text-slate-700 leading-relaxed font-medium">
                     💡 {t.tip}: {data.economics.tip}
                 </p>
             </div>
          </div>
      )}

      {/* BIO-SYNC ADJUSTMENT ALERT */}
      {data.bioAdjustment && (
          <div className="bg-gradient-to-r from-rose-500 to-pink-600 text-white p-5 rounded-3xl shadow-lg shadow-pink-200 animate-fade-in relative overflow-hidden">
              <div className="absolute right-0 top-0 opacity-10 transform translate-x-4 -translate-y-4">
                  <Activity size={100} />
              </div>
              <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-2">
                      <div className="p-1.5 bg-white/20 rounded-full animate-pulse">
                        <Activity size={16} />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-wider">{t.bio_sync}</span>
                  </div>
                  <p className="font-bold text-sm leading-relaxed">
                      {data.bioAdjustment}
                  </p>
              </div>
          </div>
      )}

      {/* REALITY CHECK VISUALIZER */}
      {data.realityCheck && (
        <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-xl transform transition-all hover:scale-[1.02]">
            <div className="flex items-start gap-4">
                <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-sm">
                    {getRealityIcon(data.realityCheck.type)}
                </div>
                <div>
                    <h3 className="text-xs font-bold uppercase tracking-widest text-orange-300 mb-1">{t.reality_check}</h3>
                    <p className="text-lg font-bold leading-tight">
                        {data.realityCheck.message}
                    </p>
                    <div className="text-4xl mt-3">{data.realityCheck.emoji}</div>
                </div>
            </div>
        </div>
      )}

      <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
        <h3 className="font-semibold text-lg mb-2">{t.ai_summary}</h3>
        <p className="text-slate-600 text-sm leading-relaxed">{data.summary}</p>
      </div>

      {/* Risks with Chemical Demystifier Link */}
      {data.risks.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-2">
              <h3 className="font-semibold text-lg">{t.health_alerts}</h3>
              <div className="flex items-center gap-1 text-[10px] text-cyan-600 font-bold bg-cyan-50 px-2 py-1 rounded-full">
                  <Microscope size={12} /> {t.demystify}
              </div>
          </div>
          {data.risks.map((risk, idx) => (
            <button 
                key={idx} 
                onClick={() => onInspectIngredient(risk.ingredient)}
                className="w-full flex gap-4 p-4 bg-white rounded-2xl border border-red-100 shadow-sm text-left hover:border-cyan-400 hover:shadow-cyan-100 hover:scale-[1.01] transition-all group"
            >
              <div className="mt-1">
                <AlertTriangle size={20} className={risk.severity === 'HIGH' ? 'text-red-500' : 'text-orange-400'} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                   <span className="font-bold text-slate-800 group-hover:text-cyan-600 transition-colors">{risk.ingredient}</span>
                   <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">{risk.severity}</span>
                </div>
                <p className="text-sm text-slate-500 mt-1">{risk.reason}</p>
              </div>
              <div className="flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                   <Microscope size={20} className="text-cyan-400" />
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Macros */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <h3 className="font-semibold text-lg mb-4">{t.macros}</h3>
        <div className="h-48 w-full flex items-center justify-center">
           <ResponsiveContainer width="100%" height="100%">
             <PieChart>
               <Pie
                 data={chartData}
                 cx="50%"
                 cy="50%"
                 innerRadius={40}
                 outerRadius={70}
                 paddingAngle={5}
                 dataKey="value"
               >
                 {chartData.map((entry, index) => (
                   <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                 ))}
               </Pie>
               <Tooltip />
             </PieChart>
           </ResponsiveContainer>
        </div>
        <div className="flex justify-center gap-4 mt-2">
           {data.macros.map((m, i) => (
               <div key={i} className="flex items-center gap-2 text-sm">
                   <div className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[i % COLORS.length]}}></div>
                   <span className="text-slate-600">{m.name}: {m.value}{m.unit}</span>
               </div>
           ))}
        </div>
      </div>

      {/* Alternatives */}
      {data.alternatives.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-semibold text-lg px-2 text-brand-600">{t.alternatives}</h3>
            {data.alternatives.map((alt, idx) => (
              <div key={idx} className="p-4 bg-brand-50 rounded-2xl border border-brand-100 flex items-center justify-between">
                <div>
                   <p className="font-bold text-slate-800">{alt.name}</p>
                   <p className="text-xs text-brand-700 mt-1">{alt.reason}</p>
                </div>
                <ChevronRight size={18} className="text-brand-400" />
              </div>
            ))}
          </div>
      )}

      <button 
        onClick={onChatClick}
        className="w-full py-4 bg-slate-900 text-white rounded-xl font-semibold shadow-lg active:scale-95 transition-transform"
      >
        {t.ask_advisor_btn}
      </button>
    </div>
  );
};

export default AnalysisResult;