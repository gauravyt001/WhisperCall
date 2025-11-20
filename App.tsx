import React, { useState, useEffect } from 'react';
import { Home } from './views/Home';
import { Call } from './views/Call';
import { About } from './views/About';
import { AppView, RoomConfig, CallRole } from './types';
import { MoonIcon, SunIcon } from './components/Icons';

function App() {
  const [view, setView] = useState<AppView>(AppView.HOME);
  const [roomConfig, setRoomConfig] = useState<RoomConfig | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Initialize Theme based on system pref
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setIsDarkMode(true);
    }
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleCreateRoom = (roomId: string) => {
    // Vibrate for feedback if available
    if (navigator.vibrate) navigator.vibrate(50);
    
    setRoomConfig({ roomId, role: CallRole.HOST });
    setView(AppView.CALLING);
  };

  const handleJoinRoom = (roomId: string) => {
    if (navigator.vibrate) navigator.vibrate(50);
    
    setRoomConfig({ roomId, role: CallRole.GUEST });
    setView(AppView.CALLING);
  };

  const handleEndCall = () => {
    setRoomConfig(null);
    setView(AppView.HOME);
    setErrorMsg(null);
  };

  const handleError = (msg: string) => {
    setErrorMsg(msg);
    // Automatically go back to home after a delay if connection failed
    setTimeout(() => {
      setRoomConfig(null);
      setView(AppView.HOME);
      setErrorMsg(null);
    }, 3000);
  };

  return (
    <div className="h-full w-full relative overflow-hidden">
      
      {/* Global Error Toast */}
      {errorMsg && (
        <div className="absolute top-8 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-sm">
          <div className="bg-ios-red/90 backdrop-blur-md text-white px-6 py-4 rounded-2xl shadow-ios-soft flex items-center justify-center text-center font-medium animate-pulse">
            {errorMsg}
          </div>
        </div>
      )}

      {/* Theme Toggle (Visible on Home only) */}
      {view === AppView.HOME && (
        <button 
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="absolute top-6 right-6 z-40 p-2 rounded-full bg-ios-light dark:bg-gray-800 text-ios-gray dark:text-white shadow-sm transition-colors"
        >
          {isDarkMode ? <SunIcon className="w-6 h-6" /> : <MoonIcon className="w-6 h-6" />}
        </button>
      )}

      {/* Views */}
      {view === AppView.HOME && (
        <Home 
          onCreateRoom={handleCreateRoom} 
          onJoinRoom={handleJoinRoom} 
          onOpenAbout={() => setView(AppView.ABOUT)}
        />
      )}

      {view === AppView.ABOUT && (
        <About onBack={() => setView(AppView.HOME)} />
      )}

      {(view === AppView.CALLING || view === AppView.IN_CALL) && roomConfig && (
        <Call 
          roomId={roomConfig.roomId} 
          isHost={roomConfig.role === CallRole.HOST}
          onEndCall={handleEndCall}
          onError={handleError}
        />
      )}
    </div>
  );
}

export default App;