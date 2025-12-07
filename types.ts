export enum HealthCondition {
  DIABETES = 'Diabetes',
  HYPERTENSION = 'Hypertension (High Blood Pressure)',
  CELIAC = 'Celiac Disease (Gluten Free)',
  LACTOSE_INTOLERANCE = 'Lactose Intolerance',
  NUT_ALLERGY = 'Nut Allergy',
  VEGAN = 'Vegan',
  KETO = 'Keto Diet',
  NONE = 'No Specific Conditions'
}

export type Language = 'en' | 'vi';

export interface UserProfile {
  name: string;
  age: number;
  conditions: string[]; // Changed from HealthCondition[] to string[]
  allergies: string[]; // New field for specific allergies
  goals: string; // e.g., "Lose weight", "Build muscle"
}

export interface GuestProfile {
  id: string;
  name: string;
  conditions: string[];
  isActive: boolean; // Is this guest currently being shopped for?
}

export interface BioContext {
  isActive: boolean; // Is dynamic sync enabled?
  heartRate: number; // bpm
  caloriesBurned: number;
  lastActivity: string; // e.g., "5km Run", "Sedentary", "Weightlifting"
  durationMinutes: number;
}

export interface MacroNutrient {
  name: string;
  value: number;
  unit: string;
}

export interface RiskItem {
  ingredient: string;
  reason: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface GuestWarning {
  guestName: string;
  issue: string; // e.g. "Contains Peanuts"
  severity: 'HIGH' | 'MEDIUM';
}

export interface AlternativeProduct {
  name: string;
  reason: string;
  severity?: 'HIGH' | 'MEDIUM' | 'LOW'; // Added optional severity for types compatibility
}

export interface RealityCheck {
  message: string; // e.g. "Equivalent to 7 sugar cubes"
  type: 'sugar' | 'salt' | 'fat' | 'calories' | 'additives';
  emoji: string; // e.g. "🍬" or "🧂"
}

export interface EconomicsAnalysis {
  costPerUnit: string; // e.g. "500 VND per gram of Protein"
  verdict: 'GOOD_DEAL' | 'AVERAGE' | 'EXPENSIVE';
  tip: string; // e.g. "This is 2x cheaper per gram of protein than the average yogurt."
}

export interface FlavorProfile {
  texture: string; // e.g. "Chalky & Dry", "Creamy", "Crunchy"
  tasteTags: string[]; // e.g. ["Artificial Sweetener", "Nutty", "Salty"]
  description: string; // e.g. "Expect a strong bitter aftertaste due to Stevia."
  palatabilityScore: number; // 0-10 (How good does it taste?)
  scent?: string; // e.g. "Strong vanilla aroma"
}

export interface MarketingDeception {
  status: 'BUSTED' | 'VERIFIED' | 'SKETCHY';
  claim: string; // e.g. "No Added Sugar"
  reality: string; // e.g. "Contains Maltodextrin which spikes insulin just like sugar."
}

export interface ChemicalDetail {
  scientificName: string;
  commonName: string; // e.g. "Cyanocobalamin" -> "Vitamin B12"
  formula: string; // e.g. "C63H88CoN14O14P"
  function: string; // e.g. "Essential nutrient for brain health."
  safetyVerdict: 'SAFE' | 'CAUTION' | 'AVOID';
  funFact: string; // e.g. "It's what makes energy drinks pink!"
}

export interface ScanAnalysis {
  productName: string;
  nutriScore: number; // 0-100
  summary: string;
  risks: RiskItem[];
  guestWarnings?: GuestWarning[]; // New field for Gift Guard
  positives: string[];
  macros: MacroNutrient[];
  alternatives: AlternativeProduct[];
  realityCheck?: RealityCheck; 
  bioAdjustment?: string; 
  economics?: EconomicsAnalysis;
  flavorProfile?: FlavorProfile;
  marketingDeception?: MarketingDeception; // New field for Lie Detector
  estimatedShelfLifeDays?: number; // Estimated days before expiry (for Pantry)
  verdict: 'SAFE' | 'CAUTION' | 'AVOID';
}

export interface PantryItem {
  id: string;
  name: string;
  addedDate: number; // timestamp
  expiryDate: number; // timestamp
  initialShelfLifeDays: number;
  image?: string; // Optional thumbnail
}

export interface ShelfItem {
  id: string;
  name: string;
  box_2d: [number, number, number, number]; // [ymin, xmin, ymax, xmax] normalized 0-1000
  verdict: 'SAFE' | 'AVOID' | 'NEUTRAL';
  reason: string;
}

export interface ShelfAnalysis {
  items: ShelfItem[];
  image: string; // Base64 of the captured shelf
}

export interface ComparisonAnalysis {
  winner: 'A' | 'B' | 'TIE';
  productA: { name: string; score: number; keyFeature: string };
  productB: { name: string; score: number; keyFeature: string };
  reasoning: string; 
  keyDifferences: string[]; 
  economicWinner?: {
      winner: 'A' | 'B' | 'TIE';
      message: string; // e.g. "Product B costs more but gives 3x more protein per dollar."
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export type ViewState = 'ONBOARDING' | 'HOME' | 'SCAN' | 'RESULTS' | 'SHELF_AR' | 'COMPARISON_RESULTS' | 'PROFILE' | 'CHAT' | 'PANTRY';