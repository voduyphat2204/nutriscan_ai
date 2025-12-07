import React from 'react';
import { ChemicalDetail, Language } from '../types';
import { X, RefreshCw, Beaker, CheckCircle, AlertTriangle, ShieldCheck } from 'lucide-react';

interface MoleculeViewerProps {
  data: ChemicalDetail | null;
  isLoading: boolean;
  onClose: () => void;
  chemicalName?: string;
  language: Language;
}

const MoleculeViewer: React.FC<MoleculeViewerProps> = ({ data, isLoading, onClose, chemicalName, language }) => {
  if (!data && !isLoading) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-black/90 flex flex-col items-center justify-center p-4 backdrop-blur-md animate-fade-in">
      
      {/* 3D MOLECULE ANIMATION CONTAINER */}
      <div className="relative w-full max-w-sm aspect-square flex items-center justify-center mb-6">
        {/* CSS Only 3D Atom Animation */}
        <div className="relative w-48 h-48 animate-[spin_10s_linear_infinite]">
            {/* Core */}
            <div className="absolute top-1/2 left-1/2 w-8 h-8 bg-cyan-400 rounded-full shadow-[0_0_20px_rgba(34,211,238,0.8)] -translate-x-1/2 -translate-y-1/2 z-10"></div>
            
            {/* Orbit 1 */}
            <div className="absolute top-0 left-0 w-full h-full border border-cyan-500/30 rounded-full rotate-0 animate-[spin_3s_linear_infinite]">
                <div className="absolute top-0 left-1/2 w-3 h-3 bg-white rounded-full shadow-lg -translate-x-1/2 -translate-y-1.5"></div>
            </div>
            
            {/* Orbit 2 */}
            <div className="absolute top-0 left-0 w-full h-full border border-purple-500/30 rounded-full rotate-[60deg] animate-[spin_4s_linear_infinite_reverse]">
                <div className="absolute top-0 left-1/2 w-3 h-3 bg-purple-300 rounded-full shadow-lg -translate-x-1/2 -translate-y-1.5"></div>
            </div>
            
            {/* Orbit 3 */}
            <div className="absolute top-0 left-0 w-full h-full border border-pink-500/30 rounded-full rotate-[120deg] animate-[spin_5s_linear_infinite]">
                <div className="absolute top-0 left-1/2 w-3 h-3 bg-pink-300 rounded-full shadow-lg -translate-x-1/2 -translate-y-1.5"></div>
            </div>
        </div>

        {/* Loading State Overlay */}
        {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/20">
                <p className="text-cyan-400 font-bold tracking-widest animate-pulse mt-32">
                    {language === 'vi' ? 'ĐANG PHÂN TÍCH...' : 'ANALYZING MOLECULE...'}
                </p>
                <p className="text-xs text-white/50">{chemicalName}</p>
            </div>
        )}
      </div>

      {/* INFO CARD */}
      {!isLoading && data && (
        <div className="w-full max-w-sm bg-slate-900 border border-slate-700 rounded-3xl p-6 text-white shadow-2xl relative overflow-hidden">
            {/* Background Decor */}
            <div className="absolute -right-10 -top-10 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl"></div>
            <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl"></div>

            <div className="relative z-10">
                <div className="flex items-center gap-2 mb-2">
                    <Beaker size={18} className="text-cyan-400" />
                    <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">Chemical De-mystifier</span>
                </div>

                <h2 className="text-2xl font-bold mb-1">{data.commonName}</h2>
                <div className="flex items-center gap-2 mb-4 opacity-60">
                    <span className="text-sm font-mono bg-slate-800 px-2 py-0.5 rounded text-white">{data.formula}</span>
                    <span className="text-xs italic">({data.scientificName})</span>
                </div>

                <div className={`p-4 rounded-xl mb-4 border ${
                    data.safetyVerdict === 'SAFE' ? 'bg-green-500/10 border-green-500/30' : 
                    data.safetyVerdict === 'AVOID' ? 'bg-red-500/10 border-red-500/30' : 'bg-yellow-500/10 border-yellow-500/30'
                }`}>
                    <div className="flex items-center gap-2 mb-2">
                        {data.safetyVerdict === 'SAFE' ? <ShieldCheck size={20} className="text-green-400" /> :
                         data.safetyVerdict === 'AVOID' ? <AlertTriangle size={20} className="text-red-400" /> : <AlertTriangle size={20} className="text-yellow-400" />}
                        <span className={`font-bold ${
                            data.safetyVerdict === 'SAFE' ? 'text-green-400' : 
                            data.safetyVerdict === 'AVOID' ? 'text-red-400' : 'text-yellow-400'
                        }`}>{data.safetyVerdict === 'SAFE' ? (language === 'vi' ? "An toàn!" : "It's Safe!") : 
                             data.safetyVerdict === 'AVOID' ? (language === 'vi' ? "Không khuyến khích" : "Not Recommended") : (language === 'vi' ? "Cẩn trọng" : "Use with Caution")}</span>
                    </div>
                    <p className="text-sm leading-relaxed opacity-90">{data.function}</p>
                </div>

                <div className="bg-white/5 p-4 rounded-xl">
                    <p className="text-xs font-bold text-purple-300 uppercase mb-1">{language === 'vi' ? 'Sự thật thú vị' : 'Fun Fact'}</p>
                    <p className="text-sm italic opacity-80">"{data.funFact}"</p>
                </div>
            </div>
        </div>
      )}

      <button 
        onClick={onClose}
        className="mt-6 p-4 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all active:scale-95"
      >
        <X size={24} />
      </button>

    </div>
  );
};

export default MoleculeViewer;