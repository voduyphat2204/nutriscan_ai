import React, { useState } from 'react';
import { HealthCondition, UserProfile, Language } from '../types';
import { Heart, ArrowRight, Check, Plus, X, AlertCircle } from 'lucide-react';
import { TRANSLATIONS } from '../constants';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
  initialProfile?: UserProfile;
  language: Language;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete, initialProfile, language }) => {
  const [name, setName] = useState(initialProfile?.name || '');
  const [conditions, setConditions] = useState<string[]>(initialProfile?.conditions || []);
  const [allergies, setAllergies] = useState<string[]>(initialProfile?.allergies || []);
  const [customCondition, setCustomCondition] = useState('');
  const [allergyInput, setAllergyInput] = useState('');
  const [goals, setGoals] = useState(initialProfile?.goals || '');
  const t = TRANSLATIONS[language];

  const toggleCondition = (c: string) => {
    if (conditions.includes(c)) {
      setConditions(conditions.filter(item => item !== c));
    } else {
      setConditions([...conditions, c]);
    }
  };

  const addCustomCondition = () => {
    const trimmed = customCondition.trim();
    if (trimmed && !conditions.includes(trimmed)) {
      setConditions([...conditions, trimmed]);
      setCustomCondition('');
    }
  };

  const removeCondition = (c: string) => {
    setConditions(conditions.filter(item => item !== c));
  };

  const addAllergy = () => {
    const trimmed = allergyInput.trim();
    if (trimmed && !allergies.includes(trimmed)) {
        setAllergies([...allergies, trimmed]);
        setAllergyInput('');
    }
  };

  const removeAllergy = (a: string) => {
    setAllergies(allergies.filter(item => item !== a));
  };

  const handleStart = () => {
    onComplete({
      name: name || "Guest",
      age: 30, // Default for now
      conditions: conditions.length > 0 ? conditions : [HealthCondition.NONE],
      allergies: allergies,
      goals: goals || "Eat healthy"
    });
  };

  const isEditing = !!initialProfile;

  return (
    <div className="flex flex-col h-full bg-white px-6 pt-10 pb-6 animate-fade-in">
      <div className="mb-8 text-center">
        <div className="inline-flex p-4 bg-brand-100 text-brand-600 rounded-full mb-4">
          <Heart size={32} fill="currentColor" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">
            {isEditing ? t.update_profile : t.welcome}
        </h1>
        <p className="text-slate-500">
            {isEditing ? t.update_sub : t.welcome_sub}
        </p>
      </div>

      <div className="flex-1 space-y-8 overflow-y-auto no-scrollbar">
        {/* Name Section */}
        <div className="space-y-3">
          <label className="text-sm font-bold text-slate-800 uppercase tracking-wide">{t.name_label}</label>
          <input
            type="text"
            placeholder={t.name_placeholder}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-brand-500 outline-none text-lg"
          />
        </div>

        {/* ALLERGIES SECTION (NEW) */}
        <div className="space-y-3">
            <div className="flex items-center gap-2">
                <AlertCircle size={16} className="text-rose-500" />
                <label className="text-sm font-bold text-slate-800 uppercase tracking-wide">{t.allergies_label}</label>
            </div>
            <div className="flex gap-2">
                <input 
                    type="text"
                    value={allergyInput}
                    onChange={(e) => setAllergyInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addAllergy()}
                    placeholder={t.allergies_placeholder}
                    className="flex-1 px-4 py-3 bg-red-50/50 border border-red-100 rounded-2xl focus:ring-2 focus:ring-red-500 outline-none text-sm placeholder:text-red-300"
                />
                <button 
                    onClick={addAllergy}
                    disabled={!allergyInput.trim()}
                    className="px-4 bg-red-500 text-white rounded-2xl disabled:opacity-50 hover:bg-red-600"
                >
                    <Plus size={20} />
                </button>
            </div>
            <div className="flex flex-wrap gap-2">
                {allergies.map(a => (
                    <span key={a} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-100 text-red-700 text-sm font-bold border border-red-200">
                        {a}
                        <button onClick={() => removeAllergy(a)} className="p-0.5 rounded-full hover:bg-red-200 text-red-500 hover:text-red-800">
                            <X size={14} />
                        </button>
                    </span>
                ))}
            </div>
        </div>

        {/* Conditions Section */}
        <div className="space-y-3">
          <label className="text-sm font-bold text-slate-800 uppercase tracking-wide">{t.conditions_label}</label>
          <p className="text-xs text-slate-400 mb-2">{t.conditions_sub}</p>
          
          <div className="grid grid-cols-1 gap-3">
            {Object.values(HealthCondition).filter(c => c !== HealthCondition.NONE).map((c) => (
              <button
                key={c}
                onClick={() => toggleCondition(c)}
                className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                  conditions.includes(c)
                    ? 'bg-brand-600 border-brand-600 text-white shadow-lg shadow-brand-200'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span className="font-medium text-left">{c}</span>
                {conditions.includes(c) && <Check size={20} />}
              </button>
            ))}
          </div>

          {/* Custom Condition Input */}
          <div className="mt-4 pt-4 border-t border-slate-100">
            <label className="block text-xs font-semibold text-slate-500 mb-2">{t.other_conditions}</label>
            <div className="flex gap-2">
               <input 
                 type="text" 
                 value={customCondition}
                 onChange={(e) => setCustomCondition(e.target.value)}
                 onKeyDown={(e) => e.key === 'Enter' && addCustomCondition()}
                 placeholder={t.type_condition}
                 className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none text-sm"
               />
               <button 
                 onClick={addCustomCondition}
                 disabled={!customCondition.trim()}
                 className="px-4 bg-slate-900 text-white rounded-xl disabled:opacity-50"
               >
                 <Plus size={20} />
               </button>
            </div>
            
            {/* Chips for custom conditions */}
            <div className="flex flex-wrap gap-2 mt-3">
              {conditions.filter(c => !Object.values(HealthCondition).includes(c as any)).map(c => (
                <span key={c} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 text-sm font-medium border border-slate-200">
                  {c}
                  <button onClick={() => removeCondition(c)} className="p-0.5 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-600">
                    <X size={14} />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Goals Section */}
        <div className="space-y-3">
          <label className="text-sm font-bold text-slate-800 uppercase tracking-wide">{t.goals_label}</label>
          <textarea
            placeholder={t.goals_placeholder}
            value={goals}
            onChange={(e) => setGoals(e.target.value)}
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-brand-500 outline-none h-24 resize-none"
          />
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100">
        <button
          onClick={handleStart}
          className="w-full flex items-center justify-center gap-2 py-4 bg-slate-900 text-white font-bold rounded-2xl shadow-xl active:scale-95 transition-transform"
        >
          <span>{isEditing ? t.save_btn : t.start_btn}</span>
          <ArrowRight size={20} />
        </button>
        <div className="mt-6 text-center">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{t.developed_by}</p>
            <p className="text-sm font-bold text-slate-800 mt-0.5">CodePhantom</p>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;