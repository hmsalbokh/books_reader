
import React from 'react';
import { Shipment } from '../types';

interface ResultCardProps {
  shipment: Shipment;
  onScanAgain: () => void;
}

// تكوين الألوان والمسميات لكل مرحلة بناءً على الصور المرفقة
// ملاحظة: الترتيب مهم جداً
const gradeConfig: Record<string, { label: string; bgClass: string; textClass: string; borderClass: string }> = {
  // المرحلة الثانوية
  'G13': { label: 'كتب ثالث ثانوي', bgClass: 'bg-[#377771]', textClass: 'text-white', borderClass: 'border-white/20' }, // Dark Green/Teal
  'G12': { label: 'كتب ثاني ثانوي', bgClass: 'bg-[#732b4c]', textClass: 'text-white', borderClass: 'border-white/20' }, // Plum/Purple
  'G11': { label: 'كتب أول ثانوي', bgClass: 'bg-[#6e7b55]', textClass: 'text-white', borderClass: 'border-white/20' }, // Sage Green

  // المرحلة المتوسطة
  'G9': { label: 'كتب ثالث متوسط', bgClass: 'bg-[#8e2b49]', textClass: 'text-white', borderClass: 'border-white/20' }, // Maroon
  'G8': { label: 'كتب ثاني متوسط', bgClass: 'bg-[#3e6190]', textClass: 'text-white', borderClass: 'border-white/20' }, // Blue
  'G7': { label: 'كتب أول متوسط', bgClass: 'bg-[#579604]', textClass: 'text-white', borderClass: 'border-white/20' }, // Bright Green

  // المرحلة الابتدائية
  'G6': { label: 'كتب سادس ابتدائي', bgClass: 'bg-[#9d9678]', textClass: 'text-white', borderClass: 'border-white/20' }, // Beige/Khaki
  'G5': { label: 'كتب خامس ابتدائي', bgClass: 'bg-[#64968a]', textClass: 'text-white', borderClass: 'border-white/20' }, // Teal
  'G4': { label: 'كتب رابع ابتدائي', bgClass: 'bg-[#86972e]', textClass: 'text-white', borderClass: 'border-white/20' }, // Olive Green
  'G3': { label: 'كتب ثالث ابتدائي', bgClass: 'bg-[#ea580c]', textClass: 'text-white', borderClass: 'border-white/20' }, // Orange
  'G2': { label: 'كتب ثاني ابتدائي', bgClass: 'bg-[#b52216]', textClass: 'text-white', borderClass: 'border-white/20' }, // Red
  'G1': { label: 'كتب أول ابتدائي', bgClass: 'bg-[#916e98]', textClass: 'text-white', borderClass: 'border-white/20' }, // Lavender/Purple
};

const ResultCard: React.FC<ResultCardProps> = ({ shipment, onScanAgain }) => {
  
  // تحديد الإعدادات المناسبة بناءً على نوع الشحنة
  const getGradeInfo = (type: string) => {
    const upperType = type.toUpperCase();
    // البحث عن المفتاح داخل النص (مثلاً لو كان النص "BOX-G1-NEW" سيكتشف G1)
    const foundKey = Object.keys(gradeConfig).find(key => upperType.includes(key));
    
    if (foundKey) {
      return gradeConfig[foundKey];
    }

    // الإعداد الافتراضي إذا لم يتم العثور على G code
    return { 
      label: 'شحنة عامة', 
      bgClass: 'bg-gray-800', 
      textClass: 'text-white',
      borderClass: 'border-gray-700'
    };
  };

  const info = getGradeInfo(shipment.type);

  return (
    <div className={`w-full max-w-lg mx-auto rounded-3xl shadow-2xl overflow-hidden animate-fade-in-up transition-colors duration-500 ${info.bgClass}`}>
      
      {/* Header Section */}
      <div className="p-8 text-center relative overflow-hidden min-h-[400px] flex flex-col justify-center items-center">
        
        {/* Background decorative elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-10 pointer-events-none">
             <div className="absolute -top-20 -left-20 w-60 h-60 rounded-full bg-white blur-3xl"></div>
             <div className="absolute -bottom-20 -right-20 w-60 h-60 rounded-full bg-white blur-3xl"></div>
        </div>

        <div className={`relative z-10 ${info.textClass}`}>
            <h2 className="text-xl font-medium mb-4 opacity-90">نتيجة الفحص</h2>
            
            <div className={`text-7xl md:text-8xl font-black mb-6 tracking-tighter drop-shadow-lg`}>
              {shipment.type}
            </div>

            <div className={`inline-block px-8 py-3 rounded-2xl backdrop-blur-md bg-white/20 border ${info.borderClass}`}>
              <p className="text-2xl md:text-3xl font-bold">
                {info.label}
              </p>
            </div>
            
            <p className="mt-8 opacity-75 font-mono dir-ltr">
              ID: {shipment.id}
            </p>
        </div>
      </div>

      {/* Footer / Action Section */}
      <div className="bg-white p-6 rounded-t-3xl shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">
        <button 
            onClick={onScanAgain}
            className="w-full bg-gray-900 hover:bg-black text-white py-4 rounded-xl font-bold text-lg shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2"
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
            </svg>
            مسح شحنة أخرى
        </button>
      </div>
    </div>
  );
};

export default ResultCard;
