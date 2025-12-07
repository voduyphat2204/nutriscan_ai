import React, { useState, useEffect } from 'react';
import { BioContext, Language } from '../types';
import { Activity, Flame, Heart, Watch, RefreshCw, X, ChevronDown, ChevronUp } from 'lucide-react';
import { TRANSLATIONS } from '../constants';

interface BioSyncWidgetProps {
  bioContext: BioContext;
  onUpdate: (ctx: BioContext) => void;
  language: Language;
}

const BioSyncWidget: React.FC<BioSyncWidgetProps> = ({ bioContext, onUpdate, language }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const t = TRANSLATIONS[language];

  // Mock function to simulate fetching data from Apple Health / Google Fit
  const syncHealthData = (scenario: 'RUN' | 'SEDENTARY' | 'STRESSED') => {
    setIsSyncing(true);
    setTimeout(() => {
        let newData: BioContext = { ...bioContext, isActive: true };
        
        if (scenario === 'RUN') {
            newData = {
                isActive: true,
                heartRate: 145,
                caloriesBurned: 650,
                lastActivity: '10km Run',
                durationMinutes: 45
            };
        } else if (scenario === 'SEDENTARY') {
            newData = {
                isActive: true,
                heartRate: 72,
                caloriesBurned: 150,
                lastActivity: 'Sedentary (Office Work)',
                durationMinutes: 240
            };
        } else if (scenario === 'STRESSED') {
            newData = {
                isActive: true,
                heartRate: 95,
                caloriesBurned: 200,
                lastActivity: 'High Stress Detected',
                durationMinutes: 30
            };
        }

        onUpdate(newData);
        setIsSyncing(false);
    }, 1200); // Fake delay
  };

  const toggleOff = () => {
      onUpdate({ ...bioContext, isActive: false });
  };

  if (!bioContext.isActive && !isOpen) {
      return (
          <button 
             onClick={() => setIsOpen(true)}
             className="w-full flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl shadow-sm text-slate-500 hover:border-brand-300 hover:text-brand-600 transition-all mb-4"
          >
             <div className="flex items-center gap-2">
                 <Watch size={18} />
                 <span className="text-sm font-semibold">{t.enable_bio}</span>
             </div>
             <ChevronDown size={18} />
          </button>
      );
  }

  return (
    <div className="w-full bg-white border border-slate-200 rounded-2xl shadow-sm mb-4 overflow-hidden transition-all animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between p-3 bg-slate-50 border-b border-slate-100">
            <div className="flex items-center gap-2 text-slate-800">
                <div className={`relative flex h-3 w-3`}>
                  {bioContext.isActive && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>}
                  <span className={`relative inline-flex rounded-full h-3 w-3 ${bioContext.isActive ? 'bg-rose-500' : 'bg-slate-300'}`}></span>
                </div>
                <span className="font-bold text-sm">{t.bio_sync}</span>
            </div>
            <div className="flex items-center gap-2">
                 {bioContext.isActive && (
                    <button onClick={toggleOff} className="text-xs text-slate-400 hover:text-red-500 font-medium">Disconnect</button>
                 )}
                 <button onClick={() => setIsOpen(false)} className="p-1 text-slate-400 hover:bg-slate-200 rounded-full">
                     <ChevronUp size={18} />
                 </button>
            </div>
        </div>

        {/* Content */}
        <div className="p-4">
            {isSyncing ? (
                <div className="flex flex-col items-center justify-center py-4 space-y-3">
                    <RefreshCw size={24} className="animate-spin text-rose-500" />
                    <p className="text-xs text-slate-500 font-medium">Syncing with HealthKit...</p>
                </div>
            ) : bioContext.isActive ? (
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-rose-100 text-rose-600 rounded-lg">
                                <Heart size={20} fill="currentColor" />
                            </div>
                            <div>
                                <p className="text-xs text-slate-400 font-bold uppercase">Heart Rate</p>
                                <p className="text-lg font-bold text-slate-800">{bioContext.heartRate} <span className="text-xs font-normal text-slate-500">bpm</span></p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-orange-100 text-orange-600 rounded-lg">
                                <Flame size={20} fill="currentColor" />
                            </div>
                            <div>
                                <p className="text-xs text-slate-400 font-bold uppercase">Burned</p>
                                <p className="text-lg font-bold text-slate-800">{bioContext.caloriesBurned} <span className="text-xs font-normal text-slate-500">kcal</span></p>
                            </div>
                        </div>
                    </div>
                    
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-2 mb-1">
                             <Activity size={14} className="text-brand-600" />
                             <span className="text-xs font-bold text-slate-500 uppercase">Recent Activity</span>
                        </div>
                        <p className="text-sm font-semibold text-slate-800">{bioContext.lastActivity} <span className="font-normal text-slate-500">({bioContext.durationMinutes}m ago)</span></p>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-2">
                        <button onClick={() => syncHealthData('RUN')} className="text-[10px] py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600 font-medium transition-colors">Simulate Run</button>
                        <button onClick={() => syncHealthData('SEDENTARY')} className="text-[10px] py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600 font-medium transition-colors">Simulate Desk</button>
                        <button onClick={() => syncHealthData('STRESSED')} className="text-[10px] py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600 font-medium transition-colors">Simulate Stress</button>
                    </div>
                </div>
            ) : (
                <div className="text-center py-2 space-y-3">
                    <p className="text-xs text-slate-500">Connect to wearables to adjust AI advice based on your real-time body state.</p>
                    <div className="flex gap-2 justify-center">
                        <button 
                            onClick={() => syncHealthData('RUN')}
                            className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-xl text-xs font-bold shadow-md hover:bg-slate-800 active:scale-95 transition-all"
                        >
                            <Watch size={14} /> Connect Health Data
                        </button>
                    </div>
                </div>
            )}
        </div>
    </div>
  );
};

export default BioSyncWidget;