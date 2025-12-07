import React, { useState } from 'react';
import { ShelfAnalysis, ShelfItem, Language } from '../types';
import { X, Check, AlertTriangle, HelpCircle, Layers } from 'lucide-react';
import { TRANSLATIONS } from '../constants';

interface ShelfARViewProps {
  data: ShelfAnalysis;
  onClose: () => void;
  language: Language;
}

const ShelfARView: React.FC<ShelfARViewProps> = ({ data, onClose, language }) => {
  const [selectedItem, setSelectedItem] = useState<ShelfItem | null>(null);
  const t = TRANSLATIONS[language];

  const getStatusColor = (verdict: string) => {
    switch (verdict) {
      case 'SAFE': return 'bg-green-500 border-green-300';
      case 'AVOID': return 'bg-red-500 border-red-300';
      default: return 'bg-slate-500 border-slate-300';
    }
  };

  const getStatusIcon = (verdict: string) => {
    switch (verdict) {
      case 'SAFE': return <Check size={12} className="text-white" />;
      case 'AVOID': return <X size={12} className="text-white" />;
      default: return <HelpCircle size={12} className="text-white" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      <div className="relative flex-1 bg-black overflow-hidden flex items-center justify-center">
        {/* Background Image */}
        <img 
          src={`data:image/jpeg;base64,${data.image}`} 
          alt="Shelf AR" 
          className="absolute inset-0 w-full h-full object-contain opacity-80"
        />

        {/* AR Overlays */}
        {data.items.map((item, idx) => {
          // box_2d is [ymin, xmin, ymax, xmax] in 0-1000 scale
          const top = item.box_2d[0] / 10; // Convert to %
          const left = item.box_2d[1] / 10;
          const height = (item.box_2d[2] - item.box_2d[0]) / 10;
          const width = (item.box_2d[3] - item.box_2d[1]) / 10;
          
          // Safety clamp
          if (width <= 0 || height <= 0) return null;

          return (
            <button
              key={idx}
              onClick={() => setSelectedItem(item)}
              className={`absolute border-2 rounded-lg transition-all active:scale-95 ${
                 selectedItem?.id === item.id ? 'z-20 border-white ring-2 ring-blue-500 bg-white/10' : 'z-10 border-white/30 hover:bg-white/5'
              }`}
              style={{
                top: `${top}%`,
                left: `${left}%`,
                width: `${width}%`,
                height: `${height}%`,
              }}
            >
              {/* The "Dot" Indicator centered in the box */}
              <div className={`absolute -top-3 -right-3 w-6 h-6 rounded-full flex items-center justify-center shadow-lg border-2 ${getStatusColor(item.verdict)}`}>
                 {getStatusIcon(item.verdict)}
              </div>
            </button>
          );
        })}

        <button 
          onClick={onClose}
          className="absolute top-4 left-4 p-2 bg-black/40 text-white rounded-full backdrop-blur-md z-30"
        >
          <X size={24} />
        </button>
      </div>

      {/* Detail Panel */}
      <div className="h-48 bg-white rounded-t-3xl p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.3)] z-40 transition-all">
        {selectedItem ? (
          <div className="animate-fade-in">
             <div className="flex items-start justify-between mb-2">
                <h3 className="text-xl font-bold text-slate-900 line-clamp-1">{selectedItem.name || t.unknown_product}</h3>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    selectedItem.verdict === 'SAFE' ? 'bg-green-100 text-green-700' : 
                    selectedItem.verdict === 'AVOID' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'
                }`}>
                    {selectedItem.verdict}
                </span>
             </div>
             <p className="text-slate-600 text-sm leading-relaxed mb-4">{selectedItem.reason}</p>
             <button onClick={() => setSelectedItem(null)} className="text-sm text-brand-600 font-semibold">
                {t.tap_another}
             </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center text-slate-400">
             <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-2">
                <Layers size={24} className="text-slate-300" />
             </div>
             <p className="text-sm font-medium">{t.tap_dot}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShelfARView;