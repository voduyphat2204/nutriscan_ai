import React, { useRef, useState, useEffect } from 'react';
import { Camera, Image as ImageIcon, Upload, X, RefreshCw, Aperture, Layers, ScanLine, Plus, Trash2, Swords, DollarSign } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../constants';

interface CameraCaptureProps {
  onCapture: (base64Images: string[], mode: 'PRODUCT' | 'SHELF' | 'BATTLE', prices?: number[]) => void;
  language: Language;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, language }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const t = TRANSLATIONS[language];
  
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [previews, setPreviews] = useState<string[]>([]); // Array of preview URLs
  const [cameraError, setCameraError] = useState<string | null>(null);
  
  // 'PRODUCT' for label scan, 'SHELF' for AR shelf scan, 'BATTLE' for comparison
  const [scanMode, setScanMode] = useState<'PRODUCT' | 'SHELF' | 'BATTLE'>('PRODUCT');
  
  // Prices
  const [priceA, setPriceA] = useState<string>('');
  const [priceB, setPriceB] = useState<string>('');
  
  // State to track which slot we are capturing for in Battle Mode (0 = A, 1 = B)
  const [activeBattleSlot, setActiveBattleSlot] = useState<number | null>(null);

  // --- File Upload Logic ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(Array.from(e.target.files));
    }
  };

  const processFiles = (files: File[]) => {
    const newPreviews: string[] = [];
    let processedCount = 0;

    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        newPreviews.push(base64);
        processedCount++;
        
        if (processedCount === files.length) {
          if (scanMode === 'BATTLE' && activeBattleSlot !== null) {
              // In battle mode, replace specific slot
              setPreviews(prev => {
                  const updated = [...prev];
                  // Ensure array has enough slots
                  if (updated.length < 2) updated.length = 2; 
                  updated[activeBattleSlot] = base64;
                  return updated;
              });
              setActiveBattleSlot(null);
          } else {
              // Normal append logic
              setPreviews(prev => [...prev, ...newPreviews]);
          }
        }
      };
      reader.readAsDataURL(file);
    });
  };

  // --- Live Camera Logic ---
  const startCamera = async (slotIndex?: number) => {
    if (scanMode === 'BATTLE' && slotIndex !== undefined) {
        setActiveBattleSlot(slotIndex);
    }
    
    try {
      setCameraError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment', // Prefer rear camera
          width: { ideal: 1920 },
          height: { ideal: 1080 } 
        }, 
        audio: false 
      });
      
      setStream(mediaStream);
      setIsCameraOpen(true);
      
      // Allow UI to render video element before attaching stream
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.play();
        }
      }, 100);
      
    } catch (err) {
      console.error("Camera access denied:", err);
      setCameraError("Could not access camera. Please allow permissions or use upload.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsCameraOpen(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Set canvas dimensions to match video stream
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Convert to base64
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        
        stopCamera(); 
        
        if (scanMode === 'BATTLE' && activeBattleSlot !== null) {
            setPreviews(prev => {
                const updated = [...prev];
                if (updated.length < 2) updated.length = 2; // Ensure size
                updated[activeBattleSlot] = dataUrl;
                return updated;
            });
            setActiveBattleSlot(null);
        } else {
            setPreviews(prev => [...prev, dataUrl]); 
        }
      }
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const removeImage = (index: number) => {
    if (scanMode === 'BATTLE') {
        // In battle mode, remove just clears that slot
        setPreviews(prev => {
            const updated = [...prev];
            updated[index] = ''; // clear it
            return updated;
        });
    } else {
        setPreviews(prev => prev.filter((_, i) => i !== index));
    }
  };

  const confirmUpload = () => {
      if (scanMode === 'BATTLE') {
          // Check if we have both A and B
          if (!previews[0] || !previews[1]) return;
          const cleanedImages = [previews[0].split(',')[1], previews[1].split(',')[1]];
          // Pass prices if entered
          const pA = parseFloat(priceA);
          const pB = parseFloat(priceB);
          const prices = (!isNaN(pA) && !isNaN(pB)) ? [pA, pB] : undefined;
          
          onCapture(cleanedImages, 'BATTLE', prices);
      } else {
          if (previews.length === 0) return;
          const cleanedImages = previews.map(p => p.split(',')[1]);
          // Pass Price A as the single product price
          const p = parseFloat(priceA);
          const prices = !isNaN(p) ? [p] : undefined;

          onCapture(cleanedImages, scanMode, prices);
      }
  };
  
  // --- Render: Live Camera View ---
  if (isCameraOpen) {
    return (
      <div className="fixed inset-0 z-50 bg-black flex flex-col">
        <div className="relative flex-1 flex items-center justify-center overflow-hidden">
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className="absolute inset-0 w-full h-full object-cover"
          />
          <canvas ref={canvasRef} className="hidden" />
          
          {/* Overlay Guide for Modes */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            {scanMode === 'SHELF' ? (
                 <div className="w-full h-48 bg-gradient-to-b from-transparent via-white/10 to-transparent flex items-center justify-center">
                    <p className="text-white text-lg font-bold shadow-black drop-shadow-md animate-pulse">
                        {t.scan_shelf}
                    </p>
                </div>
            ) : (
                <div className="w-64 h-80 border-2 border-white/50 rounded-2xl relative">
                    <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-white -mt-1 -ml-1"></div>
                    <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-white -mt-1 -mr-1"></div>
                    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-white -mb-1 -ml-1"></div>
                    <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-white -mb-1 -mr-1"></div>
                    <p className="absolute -bottom-8 left-0 right-0 text-center text-white text-sm font-medium shadow-black drop-shadow-md">
                        {scanMode === 'BATTLE' 
                            ? (activeBattleSlot === 0 ? t.scan_a : t.scan_b) 
                            : t.align_label}
                    </p>
                </div>
            )}
          </div>

          <button 
            onClick={stopCamera}
            className="absolute top-4 right-4 p-3 bg-black/40 text-white rounded-full backdrop-blur-md z-10"
          >
            <X size={24} />
          </button>
        </div>
        
        <div className="h-40 bg-black flex flex-col items-center justify-center pb-4 gap-4">
          <button 
            onClick={capturePhoto}
            className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center relative active:scale-95 transition-transform"
          >
             <div className={`w-16 h-16 rounded-full transition-colors ${scanMode === 'SHELF' ? 'bg-brand-500' : 'bg-white'}`}></div>
          </button>
        </div>
      </div>
    );
  }

  // --- Render: Default View (Preview or Selection) ---
  return (
    <div className="w-full flex flex-col items-center justify-center p-6 bg-white rounded-3xl shadow-sm border border-slate-100 transition-all">
      <input
        type="file"
        accept="image/*"
        multiple={scanMode !== 'BATTLE'} // Battle mode uploads one by one ideally or logic needs adj
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Mode Switcher */}
      {previews.length === 0 && (
          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-full mb-6">
            <button 
               onClick={() => { setScanMode('PRODUCT'); setPreviews([]); setPriceA(''); setPriceB(''); }}
               className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${scanMode === 'PRODUCT' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'}`}
            >
               {t.single}
            </button>
            <button 
               onClick={() => { setScanMode('BATTLE'); setPreviews([]); setPriceA(''); setPriceB(''); }}
               className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 ${scanMode === 'BATTLE' ? 'bg-orange-500 shadow-sm text-white' : 'text-slate-500'}`}
            >
               <Swords size={12} /> {t.battle}
            </button>
            <button 
               onClick={() => { setScanMode('SHELF'); setPreviews([]); }}
               className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${scanMode === 'SHELF' ? 'bg-brand-500 shadow-sm text-white' : 'text-slate-500'}`}
            >
               {t.shelf}
            </button>
          </div>
      )}

      {/* Render logic specific to BATTLE MODE */}
      {scanMode === 'BATTLE' ? (
        <div className="w-full space-y-4">
            <h3 className="text-center font-bold text-slate-800">{t.battle} Mode</h3>

            <div className="flex gap-3">
                {/* Slot A */}
                <div className="flex-1 space-y-2">
                    {previews[0] ? (
                        <div className="relative aspect-square rounded-xl overflow-hidden border-2 border-brand-500">
                            <img src={previews[0]} className="w-full h-full object-cover" />
                            <button onClick={() => removeImage(0)} className="absolute top-1 right-1 bg-black/50 text-white p-1 rounded-full"><X size={12}/></button>
                            <div className="absolute bottom-0 inset-x-0 bg-brand-500 text-white text-[10px] font-bold text-center">Product A</div>
                        </div>
                    ) : (
                        <button onClick={() => startCamera(0)} className="w-full aspect-square rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 hover:bg-slate-50 gap-2">
                            <Camera size={24} />
                            <span className="text-xs font-medium">{t.scan_a}</span>
                        </button>
                    )}
                    <div className="relative">
                        <DollarSign size={14} className="absolute left-2 top-2.5 text-slate-400" />
                        <input 
                            type="number" 
                            value={priceA}
                            onChange={(e) => setPriceA(e.target.value)}
                            placeholder="Price A"
                            className="w-full pl-7 pr-2 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-1 focus:ring-brand-500"
                        />
                    </div>
                </div>

                <div className="flex items-center justify-center">
                    <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 font-bold text-xs">VS</div>
                </div>

                {/* Slot B */}
                <div className="flex-1 space-y-2">
                    {previews[1] ? (
                        <div className="relative aspect-square rounded-xl overflow-hidden border-2 border-brand-500">
                            <img src={previews[1]} className="w-full h-full object-cover" />
                            <button onClick={() => removeImage(1)} className="absolute top-1 right-1 bg-black/50 text-white p-1 rounded-full"><X size={12}/></button>
                             <div className="absolute bottom-0 inset-x-0 bg-brand-500 text-white text-[10px] font-bold text-center">Product B</div>
                        </div>
                    ) : (
                        <button onClick={() => startCamera(1)} className="w-full aspect-square rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 hover:bg-slate-50 gap-2">
                            <Camera size={24} />
                            <span className="text-xs font-medium">{t.scan_b}</span>
                        </button>
                    )}
                    <div className="relative">
                        <DollarSign size={14} className="absolute left-2 top-2.5 text-slate-400" />
                        <input 
                            type="number" 
                            value={priceB}
                            onChange={(e) => setPriceB(e.target.value)}
                            placeholder="Price B"
                            className="w-full pl-7 pr-2 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-1 focus:ring-brand-500"
                        />
                    </div>
                </div>
            </div>

            {previews[0] && previews[1] && (
                 <button
                    onClick={confirmUpload}
                    className="w-full py-3 bg-orange-500 text-white font-bold rounded-xl shadow-lg shadow-orange-200 active:scale-95 transition-all flex items-center justify-center gap-2 mt-4"
                 >
                    <Swords size={18} />
                    <span>{t.compare_btn}</span>
                 </button>
            )}
            
            {(!previews[0] || !previews[1]) && (
                <div className="text-center mt-2">
                    <p className="text-xs text-slate-400">Scan both products to start comparison</p>
                </div>
            )}
        </div>
      ) : (
        /* STANDARD & SHELF MODES (Original UI mostly) */
        <>
            {previews.length > 0 ? (
                <div className="w-full">
                    {/* Main Preview (Last Image) */}
                    <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-md group mb-4 bg-slate-100">
                        <img src={previews[previews.length - 1]} alt="Main preview" className="w-full h-full object-contain" />
                        <div className="absolute bottom-0 left-0 right-0 p-2 bg-black/50 text-white text-xs text-center">
                            {previews.length} image{previews.length > 1 ? 's' : ''} selected
                        </div>
                    </div>

                    {/* Price Input for Single Mode */}
                    {scanMode === 'PRODUCT' && (
                        <div className="mb-4">
                            <label className="text-xs font-bold text-slate-500 uppercase ml-1">{t.economics} (Optional)</label>
                            <div className="relative mt-1">
                                <DollarSign size={16} className="absolute left-3 top-3.5 text-slate-400" />
                                <input 
                                    type="number" 
                                    value={priceA}
                                    onChange={(e) => setPriceA(e.target.value)}
                                    placeholder="Price"
                                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 text-sm"
                                />
                            </div>
                        </div>
                    )}

                    {/* Thumbnails */}
                    <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar">
                        {previews.map((img, idx) => (
                            <div key={idx} className="relative w-16 h-16 shrink-0 rounded-lg overflow-hidden border border-slate-200">
                                <img src={img} className="w-full h-full object-cover" />
                                <button 
                                onClick={() => removeImage(idx)}
                                className="absolute top-0 right-0 bg-red-500 text-white p-0.5 rounded-bl-lg hover:bg-red-600"
                                >
                                    <X size={12} />
                                </button>
                            </div>
                        ))}
                        
                        {/* Add more button */}
                        <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="w-16 h-16 shrink-0 rounded-lg border-2 border-dashed border-slate-300 flex items-center justify-center text-slate-400 hover:text-brand-500 hover:border-brand-500 hover:bg-brand-50 transition-all"
                        >
                            <Plus size={24} />
                        </button>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 mt-2">
                        <button
                            onClick={() => setPreviews([])}
                            className="flex-1 py-3 text-slate-500 font-bold rounded-xl hover:bg-slate-100 transition-all"
                        >
                            {t.clear_all}
                        </button>
                        <button
                            onClick={confirmUpload}
                            className="flex-[2] py-3 bg-brand-600 text-white font-bold rounded-xl shadow-lg shadow-brand-200 active:scale-95 transition-all flex items-center justify-center gap-2"
                        >
                            <Upload size={18} />
                            <span>{t.analyze_btn}</span>
                        </button>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col items-center gap-6 text-center w-full">
                <div className={`p-4 rounded-full animate-pulse ${scanMode === 'SHELF' ? 'bg-brand-50 text-brand-500' : 'bg-slate-100 text-slate-500'}`}>
                    {scanMode === 'SHELF' ? <Layers size={48} /> : <ScanLine size={48} />}
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-slate-800">
                        {scanMode === 'SHELF' ? t.shelf : t.scan}
                    </h3>
                </div>
                
                <div className="flex flex-col gap-3 w-full">
                    <button
                    onClick={() => startCamera()}
                    className="flex items-center gap-3 px-6 py-4 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-lg shadow-brand-200 transition-all active:scale-95 w-full justify-center"
                    >
                    <Camera size={20} />
                    <span>{t.take_photo}</span>
                    </button>
                    
                    <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-3 px-6 py-4 bg-white border border-slate-200 text-slate-600 font-semibold rounded-xl hover:bg-slate-50 transition-all active:scale-95 w-full justify-center"
                    >
                    <Upload size={20} />
                    <span>{t.upload_image}</span>
                    </button>
                </div>
                
                {cameraError && (
                    <p className="text-xs text-red-500 bg-red-50 px-3 py-1 rounded-full">{cameraError}</p>
                )}
                </div>
            )}
        </>
      )}
    </div>
  );
};

export default CameraCapture;