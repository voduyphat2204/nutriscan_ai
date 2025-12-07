import React, { useState, useEffect } from 'react';
import { User, Scan, MessageSquare, List, Activity, ChevronLeft, ShoppingBasket } from 'lucide-react';
import CameraCapture from './components/CameraCapture';
import AnalysisResult from './components/AnalysisResult';
import ChatInterface from './components/ChatInterface';
import UserProfileSettings from './components/UserProfileSettings';
import Onboarding from './components/Onboarding';
import ShelfARView from './components/ShelfARView';
import ComparisonResult from './components/ComparisonResult';
import BioSyncWidget from './components/BioSyncWidget';
import GiftGuardWidget from './components/GiftGuardWidget'; 
import MoleculeViewer from './components/MoleculeViewer'; 
import PantryView from './components/PantryView';
import { DEFAULT_USER_PROFILE, DISCLAIMER_TEXT, TRANSLATIONS } from './constants';
import { UserProfile, ScanAnalysis, ShelfAnalysis, ComparisonAnalysis, ViewState, BioContext, GuestProfile, ChemicalDetail, Language, PantryItem } from './types';
import { analyzeFoodLabel, analyzeShelf, compareProducts, explainIngredient } from './services/geminiService';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('ONBOARDING');
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [language, setLanguage] = useState<Language>('vi'); // Default to Vietnamese
  
  const [scanResult, setScanResult] = useState<ScanAnalysis | null>(null);
  const [shelfResult, setShelfResult] = useState<ShelfAnalysis | null>(null);
  const [comparisonResult, setComparisonResult] = useState<ComparisonAnalysis | null>(null);
  
  // Pantry State
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);

  // BioSync State
  const [bioContext, setBioContext] = useState<BioContext>({
      isActive: false,
      heartRate: 0,
      caloriesBurned: 0,
      lastActivity: '',
      durationMinutes: 0
  });

  // Gift Guard (Guests) State
  const [guests, setGuests] = useState<GuestProfile[]>([]);

  // Chemical De-mystifier State
  const [chemicalDetail, setChemicalDetail] = useState<ChemicalDetail | null>(null);
  const [isChemicalLoading, setIsChemicalLoading] = useState(false);
  const [selectedChemicalName, setSelectedChemicalName] = useState<string>('');
  
  // Chat Pre-fill state
  const [initialChatQuery, setInitialChatQuery] = useState<string>('');

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const t = TRANSLATIONS[language];

  const handleOnboardingComplete = (newProfile: UserProfile) => {
    setProfile(newProfile);
    setView('SCAN');
  };

  const handleInspectIngredient = async (name: string) => {
    setSelectedChemicalName(name);
    setIsChemicalLoading(true);
    setChemicalDetail(null); // Clear previous
    try {
        const details = await explainIngredient(name, language);
        setChemicalDetail(details);
    } catch (err) {
        console.error("Failed to explain ingredient", err);
    } finally {
        setIsChemicalLoading(false);
    }
  };

  const closeMoleculeViewer = () => {
      setChemicalDetail(null);
      setIsChemicalLoading(false);
      setSelectedChemicalName('');
  };

  const handleCapture = async (base64Images: string[], mode: 'PRODUCT' | 'SHELF' | 'BATTLE', prices?: number[]) => {
    if (base64Images.length === 0) return;

    setIsAnalyzing(true);
    setError(null);
    try {
      if (mode === 'SHELF') {
          const result = await analyzeShelf(base64Images[0], profile, language);
          setShelfResult(result);
          setView('SHELF_AR');
      } else if (mode === 'BATTLE') {
          if (base64Images.length < 2) throw new Error("Need 2 distinct images for comparison.");
          // Pass Price A and Price B if available
          const priceA = prices ? prices[0] : undefined;
          const priceB = prices ? prices[1] : undefined;

          const result = await compareProducts(base64Images[0], base64Images[1], profile, priceA, priceB, language);
          setComparisonResult(result);
          setView('COMPARISON_RESULTS');
      } else {
          // For Product mode, pass bioContext, price, AND active guests
          const price = prices ? prices[0] : undefined;
          const activeGuests = guests.filter(g => g.isActive);
          
          const result = await analyzeFoodLabel(base64Images, profile, bioContext, price, activeGuests, language);
          setScanResult(result);
          setView('RESULTS');
      }
    } catch (err: any) {
      setError(err.message || "Could not analyze image. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // --- Pantry Handlers ---
  const handleAddToPantry = (item: ScanAnalysis) => {
      const days = item.estimatedShelfLifeDays || 7; // Default 7 if AI fails
      const now = Date.now();
      const expiry = now + (days * 24 * 60 * 60 * 1000);
      
      const newItem: PantryItem = {
          id: Date.now().toString(),
          name: item.productName || "Unknown Product",
          addedDate: now,
          expiryDate: expiry,
          initialShelfLifeDays: days
      };
      
      setPantryItems(prev => [...prev, newItem]);
  };

  const handleRemoveFromPantry = (id: string) => {
      setPantryItems(prev => prev.filter(i => i.id !== id));
  };

  const handleCookPantryItem = (itemName: string) => {
      setInitialChatQuery(`${t.suggest_recipe_prompt} ${itemName}. ${t.expiring_soon_prompt}`);
      setView('CHAT');
  };

  const renderContent = () => {
    if (isAnalyzing) {
      return (
        <div className="flex flex-col items-center justify-center h-[60vh] text-center px-6">
          <div className="w-16 h-16 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mb-6"></div>
          <h2 className="text-xl font-bold text-slate-800">{t.analyzing}</h2>
          <p className="text-slate-500 mt-2">{t.processing}</p>
          {bioContext.isActive && (
              <p className="text-rose-500 text-xs mt-2 font-medium animate-pulse">{t.bio_sync}...</p>
          )}
          {guests.some(g => g.isActive) && (
              <p className="text-indigo-500 text-xs mt-1 font-medium">{t.gift_guard}...</p>
          )}
        </div>
      );
    }

    switch (view) {
      case 'ONBOARDING':
        return <Onboarding onComplete={handleOnboardingComplete} initialProfile={profile.name !== 'Guest User' ? profile : undefined} language={language} />;
      case 'SCAN':
        return (
          <div className="pt-6">
            <div className="relative mb-6 px-1 text-center">
                <button 
                    onClick={() => setView('ONBOARDING')}
                    className="absolute left-0 top-1 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
                >
                    <ChevronLeft size={24} />
                </button>
                <h1 className="text-2xl font-bold text-slate-900">NutriScan AI</h1>
                <p className="text-slate-500 text-sm">Your personal food safety assistant.</p>
            </div>

            {/* Bio Sync Widget */}
            <BioSyncWidget bioContext={bioContext} onUpdate={setBioContext} language={language} />
            
            {/* Gift Guard Widget */}
            <GiftGuardWidget guests={guests} onUpdateGuests={setGuests} language={language} />

            <CameraCapture onCapture={handleCapture} language={language} />
            {error && (
              <div className="mt-4 p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 text-sm">
                {error}
              </div>
            )}
            
            {/* Quick Stats Widget */}
            <div className="mt-8 p-5 bg-gradient-to-br from-brand-600 to-brand-800 rounded-3xl text-white shadow-xl shadow-brand-200">
               <div className="flex items-center gap-3 mb-2">
                 <Activity size={20} className="text-brand-200" />
                 <span className="font-semibold text-brand-100 uppercase text-xs tracking-wider">{t.health_profile} Active</span>
               </div>
               <p className="font-medium opacity-90">{profile.conditions.slice(0, 2).join(", ")} {profile.conditions.length > 2 && `+${profile.conditions.length - 2} more`}</p>
            </div>
          </div>
        );
      case 'RESULTS':
        return scanResult ? (
          <AnalysisResult 
            data={scanResult} 
            onChatClick={() => setView('CHAT')} 
            onInspectIngredient={handleInspectIngredient}
            onAddToPantry={handleAddToPantry}
            language={language}
          />
        ) : <div className="p-4 text-center text-slate-400">No scan data available</div>;
      case 'SHELF_AR':
        return shelfResult ? (
            <ShelfARView 
                data={shelfResult}
                onClose={() => setView('SCAN')}
                language={language}
            />
        ) : null;
      case 'COMPARISON_RESULTS':
        return comparisonResult ? (
            <ComparisonResult 
                data={comparisonResult}
                onReset={() => setView('SCAN')}
                language={language}
            />
        ) : null;
      case 'CHAT':
        return <ChatInterface contextData={scanResult} language={language} initialQuery={initialChatQuery} />;
      case 'PROFILE':
        return <UserProfileSettings profile={profile} onUpdate={setProfile} language={language} setLanguage={setLanguage} />;
      case 'PANTRY':
        return <PantryView items={pantryItems} onRemove={handleRemoveFromPantry} onCook={handleCookPantryItem} language={language} />;
      default:
        return <div>Home</div>;
    }
  };

  return (
    <div className="min-h-screen bg-white max-w-md mx-auto relative shadow-2xl overflow-hidden flex flex-col">
      {/* Disclaimer Banner */}
      {view !== 'SHELF_AR' && (
        <div className="bg-slate-900 text-[10px] text-slate-400 py-1 px-4 text-center">
            {DISCLAIMER_TEXT}
        </div>
      )}

      {/* Main Content Area */}
      {view === 'SHELF_AR' ? (
        <main className="fixed inset-0 z-50">
            {renderContent()}
        </main>
      ) : (
        <main className="flex-1 overflow-y-auto p-4 no-scrollbar">
            {renderContent()}
        </main>
      )}

      {/* MOLECULE VIEWER MODAL */}
      {(isChemicalLoading || chemicalDetail) && (
          <MoleculeViewer 
            data={chemicalDetail}
            isLoading={isChemicalLoading}
            chemicalName={selectedChemicalName}
            onClose={closeMoleculeViewer}
            language={language}
          />
      )}

      {/* Bottom Navigation */}
      {view !== 'ONBOARDING' && view !== 'SHELF_AR' && (
        <nav className="h-20 bg-white border-t border-slate-100 flex items-center justify-around px-1 z-10 shrink-0">
          <button 
            onClick={() => setView('SCAN')}
            className={`flex flex-col items-center gap-1 p-2 ${view === 'SCAN' || view === 'COMPARISON_RESULTS' ? 'text-brand-600' : 'text-slate-400'}`}
          >
            <Scan size={22} />
            <span className="text-[10px] font-medium">{t.scan}</span>
          </button>
          
          <button 
            onClick={() => setView('RESULTS')}
            disabled={!scanResult}
            className={`flex flex-col items-center gap-1 p-2 ${view === 'RESULTS' ? 'text-brand-600' : 'text-slate-400'} ${!scanResult ? 'opacity-30' : ''}`}
          >
            <List size={22} />
            <span className="text-[10px] font-medium">{t.results}</span>
          </button>

          <button 
             onClick={() => setView('PANTRY')}
             className={`flex flex-col items-center gap-1 p-2 ${view === 'PANTRY' ? 'text-brand-600' : 'text-slate-400'}`}
          >
             <ShoppingBasket size={22} />
             <span className="text-[10px] font-medium">{t.pantry}</span>
          </button>

          <button 
            onClick={() => setView('CHAT')}
            className={`flex flex-col items-center gap-1 p-2 ${view === 'CHAT' ? 'text-brand-600' : 'text-slate-400'}`}
          >
            <MessageSquare size={22} />
            <span className="text-[10px] font-medium">{t.advisor}</span>
          </button>

          <button 
            onClick={() => setView('PROFILE')}
            className={`flex flex-col items-center gap-1 p-2 ${view === 'PROFILE' ? 'text-brand-600' : 'text-slate-400'}`}
          >
            <User size={22} />
            <span className="text-[10px] font-medium">{t.profile}</span>
          </button>
        </nav>
      )}
    </div>
  );
};

export default App;