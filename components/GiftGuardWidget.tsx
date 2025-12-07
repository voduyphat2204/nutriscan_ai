import React, { useState } from 'react';
import { GuestProfile, Language } from '../types';
import { Users, UserPlus, ShieldAlert, Check, X, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { TRANSLATIONS } from '../constants';

interface GiftGuardWidgetProps {
  guests: GuestProfile[];
  onUpdateGuests: (guests: GuestProfile[]) => void;
  language: Language;
}

const GiftGuardWidget: React.FC<GiftGuardWidgetProps> = ({ guests, onUpdateGuests, language }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [newGuestName, setNewGuestName] = useState('');
  const [newGuestCondition, setNewGuestCondition] = useState('');
  const t = TRANSLATIONS[language];

  const activeCount = guests.filter(g => g.isActive).length;

  const toggleGuest = (id: string) => {
    const updated = guests.map(g => g.id === id ? { ...g, isActive: !g.isActive } : g);
    onUpdateGuests(updated);
  };

  const deleteGuest = (id: string) => {
    onUpdateGuests(guests.filter(g => g.id !== id));
  };

  const addGuest = () => {
    if (!newGuestName.trim() || !newGuestCondition.trim()) return;
    
    const newGuest: GuestProfile = {
      id: Date.now().toString(),
      name: newGuestName,
      conditions: [newGuestCondition], // Simple single condition for demo
      isActive: true
    };
    
    onUpdateGuests([...guests, newGuest]);
    setNewGuestName('');
    setNewGuestCondition('');
  };

  if (guests.length === 0 && !isOpen) {
    return (
        <button 
           onClick={() => setIsOpen(true)}
           className="w-full flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl shadow-sm text-slate-500 hover:border-brand-300 hover:text-brand-600 transition-all mb-4"
        >
           <div className="flex items-center gap-2">
               <ShieldAlert size={18} />
               <span className="text-sm font-semibold">{t.enable_gift}</span>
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
                  {activeCount > 0 && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>}
                  <span className={`relative inline-flex rounded-full h-3 w-3 ${activeCount > 0 ? 'bg-indigo-500' : 'bg-slate-300'}`}></span>
                </div>
                <span className="font-bold text-sm">Gift Guard: {activeCount} Active</span>
            </div>
            <button onClick={() => setIsOpen(!isOpen)} className="p-1 text-slate-400 hover:bg-slate-200 rounded-full">
                {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
        </div>

        {/* Content */}
        {isOpen && (
            <div className="p-4 bg-slate-50/50">
                <div className="space-y-3 mb-4">
                    {guests.map(guest => (
                        <div key={guest.id} className={`flex items-center justify-between p-3 rounded-xl border ${guest.isActive ? 'bg-white border-indigo-200 shadow-sm' : 'bg-slate-100 border-transparent opacity-60'}`}>
                            <div className="flex items-center gap-3">
                                <button onClick={() => toggleGuest(guest.id)} className={`w-5 h-5 rounded flex items-center justify-center border ${guest.isActive ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-slate-300 bg-white'}`}>
                                    {guest.isActive && <Check size={12} />}
                                </button>
                                <div>
                                    <p className="text-sm font-bold text-slate-800">{guest.name}</p>
                                    <p className="text-[10px] text-slate-500 font-medium">{guest.conditions.join(', ')}</p>
                                </div>
                            </div>
                            <button onClick={() => deleteGuest(guest.id)} className="text-slate-400 hover:text-red-500">
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))}
                    {guests.length === 0 && <p className="text-xs text-center text-slate-400 py-2">No guest profiles added yet.</p>}
                </div>

                {/* Add New Guest Form */}
                <div className="pt-3 border-t border-slate-200">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">{t.add_guest}</p>
                    <div className="flex gap-2 mb-2">
                        <input 
                            type="text" 
                            placeholder="Name (e.g. Aunt May)" 
                            value={newGuestName}
                            onChange={(e) => setNewGuestName(e.target.value)}
                            className="flex-1 p-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                        />
                         <input 
                            type="text" 
                            placeholder="Condition (e.g. Peanut Allergy)" 
                            value={newGuestCondition}
                            onChange={(e) => setNewGuestCondition(e.target.value)}
                            className="flex-1 p-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                        />
                    </div>
                    <button 
                        onClick={addGuest}
                        disabled={!newGuestName || !newGuestCondition}
                        className="w-full py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        <UserPlus size={14} /> {t.add_party}
                    </button>
                </div>
            </div>
        )}
    </div>
  );
};

export default GiftGuardWidget;