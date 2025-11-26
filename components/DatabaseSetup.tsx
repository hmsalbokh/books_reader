
import React, { useState, ChangeEvent } from 'react';
import { Shipment } from '../types';

interface DatabaseSetupProps {
  onDatabaseLinked: (data: Shipment[]) => void;
}

const DatabaseSetup: React.FC<DatabaseSetupProps> = ({ onDatabaseLinked }) => {
  const [activeTab, setActiveTab] = useState<'url' | 'file'>('url');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parseCSV = (text: string): Shipment[] => {
      const rows = text.split('\n');
      const parsedData: Shipment[] = [];
      let headers: string[] = [];
      
      let startIndex = 0;
      if (rows.length > 0) {
        const firstRow = rows[0].replace('\r', '').trim();
        const firstRowLower = firstRow.toLowerCase();
        // Check for header using common keywords
        if (firstRowLower.includes('id') || firstRowLower.includes('رقم') || 
            firstRowLower.includes('type') || firstRowLower.includes('نوع') || 
            firstRowLower.includes('code') || firstRowLower.includes('تسلسل') || 
            firstRowLower.includes('مرحلة') || firstRowLower.includes('صف')) {
          startIndex = 1;
          headers = firstRow.split(',').map(h => h.trim());
        }
      }

      for (let i = startIndex; i < rows.length; i++) {
        const row = rows[i].replace('\r', '').trim();
        if (!row) continue;

        const cols = row.split(',');
        // We require at least 2 columns for the basic ID and Type logic to work reliably
        if (cols.length >= 2) {
          const id = cols[0].trim();
          const type = cols[1].trim();

          const shipment: Shipment = {
            id,
            type
          };

          // Map all columns if headers exist
          if (headers.length > 0) {
            cols.forEach((col, index) => {
              if (headers[index]) {
                shipment[headers[index]] = col.trim();
              }
            });
          }

          parsedData.push(shipment);
        }
      }
      return parsedData;
  };

  const handleConnectUrl = async () => {
    if (!url) {
      setError("يرجى إدخال الرابط");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error("فشل الاتصال بالرابط");
      
      const csvText = await response.text();
      const data = parseCSV(csvText);

      if (data.length === 0) {
        throw new Error("لم يتم العثور على بيانات صالحة في الملف");
      }

      onDatabaseLinked(data);

    } catch (err) {
      setError("حدث خطأ أثناء قراءة الملف. تأكد من أن الرابط صحيح وتم نشره بصيغة CSV.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setLoading(true);
      setError(null);

      const reader = new FileReader();
      reader.onload = (event) => {
          try {
              const text = event.target?.result as string;
              const data = parseCSV(text);
              if (data.length === 0) {
                  throw new Error("لم يتم العثور على بيانات صالحة في الملف");
              }
              onDatabaseLinked(data);
          } catch (err) {
              setError("حدث خطأ أثناء قراءة الملف المحلي. تأكد من صحة تنسيق CSV.");
          } finally {
              setLoading(false);
          }
      };
      reader.onerror = () => {
          setError("فشل في قراءة الملف");
          setLoading(false);
      };
      reader.readAsText(file);
  };

  return (
    <div className="bg-white w-full h-full md:h-auto min-h-screen md:min-h-0 md:max-w-lg md:mx-auto p-8 md:rounded-2xl md:shadow-xl animate-fade-in flex flex-col justify-center">
      <div className="text-center mb-8">
        <div className="bg-blue-100 p-4 rounded-full w-20 h-20 mx-auto flex items-center justify-center mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">ربط قاعدة البيانات</h1>
        <p className="text-gray-500 text-sm">
          للبدء، يرجى ربط ملف البيانات (CSV).
        </p>
      </div>

      {/* Tabs */}
      <div className="flex mb-6 border-b border-gray-200">
          <button
              className={`flex-1 py-2 text-center font-medium text-sm transition-colors border-b-2 ${activeTab === 'url' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
              onClick={() => { setActiveTab('url'); setError(null); }}
          >
              رابط Google Sheet
          </button>
          <button
              className={`flex-1 py-2 text-center font-medium text-sm transition-colors border-b-2 ${activeTab === 'file' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
              onClick={() => { setActiveTab('file'); setError(null); }}
          >
              رفع ملف محلي
          </button>
      </div>

      <div className="space-y-6">
        {activeTab === 'url' ? (
            <>
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 text-sm text-gray-600 hidden md:block">
                <p className="font-semibold mb-2">طريقة الحصول على الرابط:</p>
                <ol className="list-decimal list-inside space-y-1">
                    <li>افتح Google Sheet.</li>
                    <li>اضغط على <strong>ملف (File)</strong> {'>'} <strong>مشاركة (Share)</strong> {'>'} <strong>نشر على الويب (Publish to web)</strong>.</li>
                    <li>اختر الورقة المطلوبة، وغير الصيغة من "صفحة ويب" إلى <strong>قيم مفصولة بفواصل (CSV)</strong>.</li>
                    <li>انسخ الرابط والصقه بالأسفل.</li>
                </ol>
                </div>

                <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">رابط ملف CSV</label>
                <input 
                    type="text" 
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/d/e/.../pub?output=csv"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all dir-ltr text-left"
                />
                </div>
            </>
        ) : (
             <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:bg-gray-50 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <div className="mt-4">
                    <label htmlFor="file-upload" className="cursor-pointer bg-blue-50 px-4 py-2 rounded-md text-blue-600 font-medium hover:bg-blue-100 transition-colors inline-block">
                        <span>اختر ملف CSV</span>
                        <input id="file-upload" name="file-upload" type="file" accept=".csv" className="sr-only" onChange={handleFileUpload} />
                    </label>
                    <p className="text-xs text-gray-500 mt-2">يجب أن يحتوي الملف على عمودين على الأقل: الرقم والنوع</p>
                </div>
             </div>
        )}

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm flex items-center">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {activeTab === 'url' && (
            <button
            onClick={handleConnectUrl}
            disabled={loading}
            className={`w-full py-3 px-4 rounded-lg text-white font-semibold shadow-md transition-all ${
                loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 active:scale-95'
            }`}
            >
            {loading ? 'جاري الربط...' : 'ربط وبدء البرنامج'}
            </button>
        )}
      </div>
    </div>
  );
};

export default DatabaseSetup;
