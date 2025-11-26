import React, { useState } from 'react';
import { AppState, Shipment } from './types';
import DatabaseSetup from './components/DatabaseSetup';
import Scanner from './components/Scanner';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.SETUP);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [scannedShipment, setScannedShipment] = useState<Shipment | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Phase 1: Link Database
  const handleDatabaseLinked = (data: Shipment[]) => {
    setShipments(data);
    setAppState(AppState.SCANNING);
  };

  // Phase 2: Handle Scan
  const handleScan = (code: string) => {
    setErrorMsg(null);
    const found = shipments.find(s => s.id.toLowerCase() === code.toLowerCase());
    
    if (found) {
      setScannedShipment(found);
      // We stay in SCANNING state to allow continuous scanning
    } else {
      setErrorMsg(`لم يتم العثور على الشحنة رقم: ${code}`);
      setScannedShipment(null); // Reset result on error if desired, or keep previous
      // Clear error after 3 seconds
      setTimeout(() => setErrorMsg(null), 3000);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:items-center md:justify-center bg-gradient-to-br from-gray-100 to-blue-50">
      
      {/* Toast Error Message */}
      {errorMsg && (
        <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 bg-red-600 text-white px-6 py-3 rounded-full shadow-lg font-bold animate-bounce text-center min-w-[300px]">
          {errorMsg}
        </div>
      )}

      {/* Main Layout Container */}
      <div className="w-full md:max-w-4xl flex flex-col items-center md:gap-8 h-full md:h-auto">
        
        {/* Branding Header - Visible only on Desktop/Tablet (md and up) */}
        <div className="hidden md:flex items-center gap-3 mb-4 opacity-80">
           <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-600" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M3 4a1 1 0 011-1h3a1 1 0 011 1v3a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm2 2V5h1v1H5zM3 13a1 1 0 011-1h3a1 1 0 011 1v3a1 1 0 01-1 1H4a1 1 0 01-1-1v-3zm2 2v-1h1v1H5zM13 3a1 1 0 00-1 1v3a1 1 0 001 1h3a1 1 0 001-1V4a1 1 0 00-1-1h-3zm1 2v1h1V5h-1z" clipRule="evenodd" />
            <path d="M11 4a1 1 0 10-2 0v1h2V4zM10 7a1 1 0 011 1v2h-2V8a1 1 0 011-1zM11 10a1 1 0 10-2 0v1h2v-1zM10 13a1 1 0 011 1v2h-2v-2a1 1 0 011-1zM4 10a1 1 0 10-2 0v1h2v-1zM3 13a1 1 0 011-1h1v2H4v-1zM13 13a1 1 0 10-2 0v1h2v-1zM13 16a1 1 0 10-2 0v1h2v-1z" />
          </svg>
          <span className="text-xl font-bold tracking-wide text-gray-700">BARCODIA BOOKS</span>
        </div>

        {/* Dynamic Content */}
        <div className="w-full h-full md:h-auto flex justify-center flex-1 md:flex-none">
          {appState === AppState.SETUP && (
            <DatabaseSetup onDatabaseLinked={handleDatabaseLinked} />
          )}

          {appState === AppState.SCANNING && (
            <Scanner 
              onScan={handleScan} 
              lastShipment={scannedShipment}
            />
          )}
        </div>

        {/* Footer info - Hide on mobile to save space or adjust styling */}
        {appState !== AppState.SETUP && (
          <div className="hidden md:block text-gray-400 text-xs mt-4">
            قاعدة البيانات: {shipments.length} شحنة مسجلة
          </div>
        )}
      </div>
    </div>
  );
};

export default App;