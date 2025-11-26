
import React, { useEffect, useRef, useState } from 'react';
import { Shipment } from '../types';

interface ScannerProps {
  onScan: (code: string) => void;
  lastShipment: Shipment | null;
}

// ترتيب المفاتيح مهم جداً: الأطول أولاً لتجنب تطابق G11 مع G1
const GRADE_KEYS = [
  'G13', 'G12', 'G11', 
  'G9', 'G8', 'G7', 
  'G6', 'G5', 'G4', 
  'G3', 'G2', 'G1'
];

const gradeConfig: Record<string, { label: string; bgClass: string; textClass: string; borderClass: string }> = {
  // المرحلة الثانوية
  'G13': { label: 'ثالث ثانوي', bgClass: 'bg-[#377771]', textClass: 'text-white', borderClass: 'border-white/20' },
  'G12': { label: 'ثاني ثانوي', bgClass: 'bg-[#732b4c]', textClass: 'text-white', borderClass: 'border-white/20' },
  'G11': { label: 'أول ثانوي', bgClass: 'bg-[#6e7b55]', textClass: 'text-white', borderClass: 'border-white/20' },
  
  // المرحلة المتوسطة
  'G9': { label: 'ثالث متوسط', bgClass: 'bg-[#8e2b49]', textClass: 'text-white', borderClass: 'border-white/20' },
  'G8': { label: 'ثاني متوسط', bgClass: 'bg-[#3e6190]', textClass: 'text-white', borderClass: 'border-white/20' },
  'G7': { label: 'أول متوسط', bgClass: 'bg-[#579604]', textClass: 'text-white', borderClass: 'border-white/20' },

  // المرحلة الابتدائية
  'G6': { label: 'سادس ابتدائي', bgClass: 'bg-[#9d9678]', textClass: 'text-white', borderClass: 'border-white/20' },
  'G5': { label: 'خامس ابتدائي', bgClass: 'bg-[#64968a]', textClass: 'text-white', borderClass: 'border-white/20' },
  'G4': { label: 'رابع ابتدائي', bgClass: 'bg-[#86972e]', textClass: 'text-white', borderClass: 'border-white/20' },
  'G3': { label: 'ثالث ابتدائي', bgClass: 'bg-[#ea580c]', textClass: 'text-white', borderClass: 'border-white/20' },
  'G2': { label: 'ثاني ابتدائي', bgClass: 'bg-[#b52216]', textClass: 'text-white', borderClass: 'border-white/20' },
  'G1': { label: 'أول ابتدائي', bgClass: 'bg-[#916e98]', textClass: 'text-white', borderClass: 'border-white/20' },
};

const Scanner: React.FC<ScannerProps> = ({ onScan, lastShipment }) => {
  const [manualCode, setManualCode] = useState('');
  const [scanFeedback, setScanFeedback] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Force focus logic for HID scanners
  const focusInput = () => {
     if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const triggerFeedback = () => {
    setScanFeedback(true);
    setTimeout(() => setScanFeedback(false), 300); // 300ms pulse
  };

  useEffect(() => {
    focusInput();
    const interval = setInterval(() => {
        const active = document.activeElement as HTMLElement;
        // Keep focus unless user is typing elsewhere intentionally
        if (active !== inputRef.current && active.tagName !== 'BUTTON' && active.tagName !== 'INPUT') {
            focusInput();
        }
    }, 1000);
    return () => clearInterval(interval);
  }, [lastShipment]); 

  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    if (manualCode.trim().length > 0) {
      debounceTimer.current = setTimeout(() => {
        submitCode(manualCode);
      }, 300); // Debounce to prevent partial scans from HID devices
    }
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [manualCode]);

  const submitCode = (code: string) => {
    if (code.trim()) {
      triggerFeedback();
      onScan(code.trim());
      setManualCode(''); 
      // Re-focus immediately after submit
      setTimeout(focusInput, 10);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    submitCode(manualCode);
  };

  const getGradeInfo = (type?: string) => {
    if (!type) return null;
    const upperType = type.toUpperCase();
    const foundKey = GRADE_KEYS.find(key => upperType.includes(key));
    if (foundKey) return gradeConfig[foundKey];
    return { 
      label: 'شحنة عامة', 
      bgClass: 'bg-gray-800', 
      textClass: 'text-white', 
      borderClass: 'border-gray-700'
    };
  };

  const resultInfo = getGradeInfo(lastShipment?.type);
  // Default background when no result
  const containerBg = 'bg-transparent'; 

  // Filter extra properties to display
  const extraDetails = lastShipment 
    ? Object.entries(lastShipment).filter(([key]) => {
        const k = key.toLowerCase();
        return k !== 'id' && k !== 'type' && k !== 'رقم' && k !== 'النوع' && k !== 'code';
      })
    : [];

  return (
    <div className={`w-full h-full flex flex-col items-center justify-center p-4 transition-all duration-300 ${containerBg}`}>
      
      {/* State 1: Ready to Scan (No Shipment) */}
      {!lastShipment && (
        <div className={`flex-1 flex flex-col items-center justify-center transition-all duration-200 transform ${scanFeedback ? 'scale-105' : 'scale-100'}`}>
            <div className="w-40 h-40 bg-gray-100 rounded-full flex items-center justify-center mb-6 shadow-inner border-4 border-white">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-600 mb-2">في انتظار المسح</h2>
            <p className="text-gray-400">امسح الباركود للبدء</p>
        </div>
      )}

      {/* State 2: Result State (The Book Look) */}
      {lastShipment && resultInfo && (
        <div className="animate-fade-in-up w-full max-w-sm relative mb-8 perspective-1000">
           {/* Book Cover Container */}
           <div className={`
              relative w-full aspect-[3/4] rounded-l-3xl rounded-r-sm shadow-2xl overflow-hidden
              border-r-[16px] border-black/20 
              ${resultInfo.bgClass}
              flex flex-col items-center
              transform transition-transform duration-500
            `}>
              
              {/* Decorative "Spine" crease effect */}
              <div className="absolute top-0 right-0 h-full w-[2px] bg-black/10 blur-[1px] z-10"></div>
              <div className="absolute top-0 right-[16px] h-full w-[1px] bg-white/20 z-10"></div>

              {/* Decorative Background Pattern */}
              <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white to-transparent"></div>

              {/* Content Centered in Book */}
              <div className={`relative z-20 flex flex-col items-center w-full h-full p-6 text-center overflow-y-auto custom-scrollbar ${resultInfo.textClass}`}>
                  
                  {/* Central Circle Badge */}
                  <div className="mt-8 mb-4 flex-shrink-0 w-48 h-48 rounded-full bg-white/10 backdrop-blur-md border-[6px] border-white/30 shadow-xl flex items-center justify-center relative group">
                      <div className="absolute inset-0 rounded-full border border-white/20 scale-90"></div>
                      <span className={`font-black tracking-tighter drop-shadow-md ${lastShipment.type.length > 7 ? 'text-4xl' : 'text-6xl'}`}>
                        {/* Display full type if short (e.g. G1-L2), otherwise split. Prioritize showing full G1-L2 if possible */}
                        {lastShipment.type.length <= 10 ? lastShipment.type : (lastShipment.type.split('-').find(p => p.startsWith('G')) || 'BOX')}
                      </span>
                  </div>

                  {/* Text Details */}
                  <h2 className="text-3xl font-bold mb-2 drop-shadow-md">
                    {resultInfo.label}
                  </h2>

                  {/* Full Type Text - Added to ensure full data is displayed */}
                  <div className="mb-2 px-3 py-1 rounded-lg bg-black/10 backdrop-blur-sm border border-white/10">
                    <p className="text-lg font-bold dir-ltr tracking-wide">
                      {lastShipment.type}
                    </p>
                  </div>
                  
                  <div className="mt-1 mb-6 px-4 py-1 rounded-full bg-black/20 backdrop-blur-sm border border-white/10 inline-block">
                    <p className="text-lg font-mono dir-ltr opacity-90">
                      {lastShipment.id}
                    </p>
                  </div>

                  {/* Dynamic Fields List */}
                  {extraDetails.length > 0 && (
                      <div className="w-full text-sm bg-black/10 rounded-xl p-3 space-y-2 backdrop-blur-sm border border-white/5">
                          {extraDetails.map(([key, value]) => (
                              <div key={key} className="flex justify-between items-center border-b border-white/10 pb-1 last:border-0 last:pb-0">
                                  <span className="opacity-70 font-medium">{key}</span>
                                  <span className="opacity-100 font-bold max-w-[60%] truncate dir-auto">{value}</span>
                              </div>
                          ))}
                      </div>
                  )}

              </div>
           </div>
           
           {/* Book shadow on table/surface */}
           <div className="absolute -bottom-4 left-4 right-4 h-4 bg-black/20 blur-xl rounded-full z-0"></div>
        </div>
      )}

      {/* Persistent Input Field */}
      <div className="w-full max-w-sm z-30">
            <form onSubmit={handleManualSubmit} className="w-full">
              <div className="relative group">
                <input
                    ref={inputRef}
                    type="text"
                    value={manualCode}
                    onChange={(e) => setManualCode(e.target.value)}
                    placeholder={lastShipment ? "جاهز للمسح التالي..." : "ادخال الكود..."}
                    className={`w-full px-4 py-4 text-center rounded-xl border-2 transition-all duration-200 text-xl font-mono shadow-lg outline-none
                    ${lastShipment 
                        ? 'bg-white text-gray-900 border-gray-200 focus:border-blue-500 placeholder-gray-400' 
                        : 'bg-white text-gray-900 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 placeholder-gray-400'}
                    ${scanFeedback ? '!border-green-500 !ring-4 !ring-green-400/50 scale-105' : ''}
                    `}
                    autoComplete="off"
                    autoFocus
                />
                
                {/* Active Indicator Pulse */}
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                    </span>
                </div>
              </div>
            </form>
      </div>

    </div>
  );
};

export default Scanner;
