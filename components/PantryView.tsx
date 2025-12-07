import React from 'react';
import { PantryItem, Language } from '../types';
import { TRANSLATIONS } from '../constants';
import { ChefHat, Timer, Trash2, ShoppingBasket } from 'lucide-react';

interface PantryViewProps {
  items: PantryItem[];
  onRemove: (id: string) => void;
  onCook: (itemName: string) => void;
  language: Language;
}

const PantryView: React.FC<PantryViewProps> = ({ items, onRemove, onCook, language }) => {
  const t = TRANSLATIONS[language];

  const getDaysLeft = (expiryDate: number) => {
    const now = Date.now();
    const diff = expiryDate - now;
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const getStatusColor = (days: number) => {
    if (days < 0) return 'text-slate-400 bg-slate-100 border-slate-200';
    if (days <= 3) return 'text-red-600 bg-red-50 border-red-200 animate-pulse';
    if (days <= 7) return 'text-orange-600 bg-orange-50 border-orange-200';
    return 'text-green-600 bg-green-50 border-green-200';
  };

  return (
    <div className="p-4 pb-24 animate-fade-in space-y-6">
       <div className="flex items-center gap-3 mb-6">
           <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
               <ShoppingBasket size={24} />
           </div>
           <div>
               <h2 className="text-xl font-bold text-slate-800">{t.my_pantry}</h2>
               <p className="text-sm text-slate-500">{items.length} items tracked</p>
           </div>
       </div>

       {items.length === 0 ? (
           <div className="flex flex-col items-center justify-center py-20 text-center opacity-50">
               <ShoppingBasket size={64} className="mb-4 text-slate-300" />
               <p className="text-sm font-medium text-slate-500 max-w-[200px]">{t.empty_pantry}</p>
           </div>
       ) : (
           <div className="space-y-3">
               {items.sort((a,b) => a.expiryDate - b.expiryDate).map(item => {
                   const daysLeft = getDaysLeft(item.expiryDate);
                   const statusStyle = getStatusColor(daysLeft);

                   return (
                       <div key={item.id} className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex items-center gap-4">
                           <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-2xl overflow-hidden shrink-0">
                               {/* Placeholder for image, using emoji generic based on name would be cool but complex, using generic icon for now if no image */}
                               <ShoppingBasket size={20} className="text-slate-400" />
                           </div>
                           
                           <div className="flex-1 min-w-0">
                               <h3 className="font-bold text-slate-800 truncate">{item.name}</h3>
                               <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border mt-1 ${statusStyle}`}>
                                   <Timer size={10} />
                                   {daysLeft < 0 ? t.expired : `${daysLeft} ${t.days_left}`}
                               </div>
                           </div>

                           <div className="flex items-center gap-2">
                               {daysLeft >= 0 && (
                                   <button 
                                     onClick={() => onCook(item.name)}
                                     className="p-2 bg-orange-100 text-orange-600 rounded-xl hover:bg-orange-200 transition-colors"
                                     title={t.cook_this}
                                   >
                                       <ChefHat size={18} />
                                   </button>
                               )}
                               <button 
                                 onClick={() => onRemove(item.id)}
                                 className="p-2 bg-slate-100 text-slate-400 rounded-xl hover:bg-red-50 hover:text-red-500 transition-colors"
                               >
                                   <Trash2 size={18} />
                               </button>
                           </div>
                       </div>
                   );
               })}
           </div>
       )}
    </div>
  );
};

export default PantryView;