import React, { useState } from 'react';
import { UserProfile, HealthCondition, Language } from '../types';
import { Settings, Plus, X, Code, Globe, AlertCircle } from 'lucide-react';
import { TRANSLATIONS } from '../constants';

interface Props {
  profile: UserProfile;
  onUpdate: (p: UserProfile) => void;
  language: Language;
  setLanguage: (l: Language) => void;
}

const UserProfileSettings: React.FC<Props> = ({ profile, onUpdate, language, setLanguage }) => {
  const [customInput, setCustomInput] = useState('');
  const [allergyInput, setAllergyInput] = useState('');
  const t = TRANSLATIONS[language];

  const toggleCondition = (c: string) => {
    const exists = profile.conditions.includes(c);
    let newConditions;
    if (exists) {
        newConditions = profile.conditions.filter(item => item !== c);
    } else {
        newConditions = [...profile.conditions, c];
    }
    onUpdate({ ...profile, conditions: newConditions });
  };

  const addCustomCondition = () => {
      const trimmed = customInput.trim();
      if (trimmed && !profile.conditions.includes(trimmed)) {
          onUpdate({ ...profile, conditions: [...profile.conditions, trimmed] });
          setCustomInput('');
      }
  };

  const addAllergy = () => {
    const trimmed = allergyInput.trim();
    if (trimmed && !profile.allergies.includes(trimmed)) {
        onUpdate({ ...profile, allergies: [...profile.allergies, trimmed] });
        setAllergyInput('');
    }
  };

  const removeAllergy = (a: string) => {
      onUpdate({ ...profile, allergies: profile.allergies.filter(item => item !== a) });
  };

  return (
    <div className="p-4 pb-24 space-y-6 animate-fade-in">
       <div className="flex items-center gap-3 mb-6">
           <div className="p-3 bg-purple-100 text-purple-600 rounded-xl">
               <Settings size={24} />
           </div>
           <div>
               <h2 className="text-xl font-bold text-slate-800">{t.health_profile}</h2>
               <p className="text-sm text-slate-500">{t.customize_ai}</p>
           </div>
       </div>

       <div className="space-y-4">
           {/* Language Selector */}
           <div>
               <label className="block text-sm font-medium text-slate-700 mb-2">{t.language}</label>
               <div className="flex gap-2 bg-slate-100 p-1 rounded-xl">
                   <button 
                     onClick={() => setLanguage('en')}
                     className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all ${language === 'en' ? 'bg-white shadow-sm text-brand-600' : 'text-slate-500'}`}
                   >
                       <span className="text-lg">🇺🇸</span> English
                   </button>
                   <button 
                     onClick={() => setLanguage('vi')}
                     className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all ${language === 'vi' ? 'bg-white shadow-sm text-brand-600' : 'text-slate-500'}`}
                   >
                       <span className="text-lg">🇻🇳</span> Tiếng Việt
                   </button>
               </div>
           </div>

           <div>
               <label className="block text-sm font-medium text-slate-700 mb-2">{t.name_label}</label>
               <input 
                 type="text" 
                 value={profile.name}
                 placeholder={t.name_placeholder}
                 onChange={e => onUpdate({...profile, name: e.target.value})}
                 className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none"
               />
           </div>

           {/* ALLERGIES SECTION (NEW) */}
           <div>
               <div className="flex items-center gap-2 mb-2">
                   <AlertCircle size={16} className="text-rose-500" />
                   <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide">{t.allergies_label}</label>
               </div>
               <div className="flex gap-2 mb-3">
                    <input 
                        type="text"
                        value={allergyInput}
                        onChange={(e) => setAllergyInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addAllergy()}
                        placeholder={t.allergies_placeholder}
                        className="flex-1 px-4 py-2 text-sm border border-red-100 bg-red-50/50 rounded-xl focus:ring-2 focus:ring-red-500 outline-none placeholder:text-red-300"
                    />
                    <button 
                        onClick={addAllergy}
                        disabled={!allergyInput.trim()}
                        className="px-3 bg-red-500 text-white rounded-xl disabled:opacity-50 hover:bg-red-600"
                    >
                        <Plus size={18} />
                    </button>
               </div>
               <div className="flex flex-wrap gap-2">
                    {profile.allergies.map(a => (
                        <span key={a} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-100 text-red-700 text-sm font-bold border border-red-200">
                            {a}
                            <button onClick={() => removeAllergy(a)} className="p-0.5 hover:text-red-900 bg-red-200 rounded-full ml-1">
                                <X size={10} />
                            </button>
                        </span>
                    ))}
                    {profile.allergies.length === 0 && <span className="text-xs text-slate-400 italic">None added</span>}
               </div>
           </div>

           <div>
               <label className="block text-sm font-medium text-slate-700 mb-2">{t.conditions_label}</label>
               <div className="grid grid-cols-1 gap-2">
                   {/* Predefined Conditions */}
                   {Object.values(HealthCondition).filter(c => c !== HealthCondition.NONE).map((condition) => (
                       <button
                         key={condition}
                         onClick={() => toggleCondition(condition)}
                         className={`px-4 py-3 rounded-xl text-left text-sm font-medium transition-all border ${
                             profile.conditions.includes(condition)
                             ? 'bg-brand-600 text-white border-brand-600 shadow-md shadow-brand-200'
                             : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                         }`}
                       >
                           {condition}
                       </button>
                   ))}
               </div>

               {/* Custom Conditions Input */}
               <div className="mt-4">
                    <div className="flex gap-2">
                        <input 
                            type="text"
                            value={customInput}
                            onChange={(e) => setCustomInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && addCustomCondition()}
                            placeholder={t.type_condition}
                            className="flex-1 px-4 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                        />
                        <button 
                            onClick={addCustomCondition}
                            disabled={!customInput.trim()}
                            className="px-3 bg-slate-900 text-white rounded-xl disabled:opacity-50"
                        >
                            <Plus size={18} />
                        </button>
                    </div>

                    {/* Custom Chips */}
                    <div className="flex flex-wrap gap-2 mt-3">
                        {profile.conditions.filter(c => !Object.values(HealthCondition).includes(c as any)).map(c => (
                            <span key={c} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200">
                                {c}
                                <button onClick={() => toggleCondition(c)} className="p-0.5 hover:text-red-500">
                                    <X size={12} />
                                </button>
                            </span>
                        ))}
                    </div>
               </div>
           </div>

           <div>
               <label className="block text-sm font-medium text-slate-700 mb-2">{t.goals_label}</label>
               <textarea 
                 value={profile.goals}
                 placeholder={t.goals_placeholder}
                 onChange={e => onUpdate({...profile, goals: e.target.value})}
                 className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none h-24 resize-none"
               />
           </div>

           {/* CodePhantom Copyright Footer */}
           <div className="pt-10 pb-4 text-center border-t border-slate-100 mt-8">
               <div className="inline-flex items-center justify-center p-3 bg-slate-50 rounded-full text-slate-400 mb-3">
                   <Code size={20} />
               </div>
               <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{t.developed_by}</p>
               <h3 className="text-xl font-bold text-slate-900">CodePhantom</h3>
               <p className="text-[10px] text-slate-400 mt-2">© 2025 CodePhantom Team. All Rights Reserved.</p>
           </div>
       </div>
    </div>
  );
};

export default UserProfileSettings;