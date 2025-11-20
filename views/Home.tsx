import React, { useState } from 'react';
import { Button } from '../components/Button';
import { PhoneIcon, StarIcon, InfoIcon } from '../components/Icons';
import { CallRole } from '../types';

interface HomeProps {
  onCreateRoom: (roomId: string) => void;
  onJoinRoom: (roomId: string) => void;
  onOpenAbout: () => void;
}

export const Home: React.FC<HomeProps> = ({ onCreateRoom, onJoinRoom, onOpenAbout }) => {
  const [inputCode, setInputCode] = useState('');
  const [mode, setMode] = useState<'menu' | 'join'>('menu');

  // Premium Feature State
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [premiumPassword, setPremiumPassword] = useState('');
  const [premiumRoomId, setPremiumRoomId] = useState('');
  const [premiumError, setPremiumError] = useState<string | null>(null);

  const handleCreate = () => {
    // Generate strictly between 10000 and 99999
    const newRoomId = Math.floor(10000 + Math.random() * 90000).toString();
    onCreateRoom(newRoomId);
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputCode.length === 5) {
      onJoinRoom(inputCode);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Restrict to numbers, max 5 chars
    const val = e.target.value.replace(/[^0-9]/g, '').slice(0, 5);
    setInputCode(val);
  };

  // Premium Handlers
  const handlePremiumAction = (action: 'create' | 'join') => {
    setPremiumError(null);

    // 1. Validate Room ID format (Required for both actions)
    if (!/^\d{4}$/.test(premiumRoomId)) {
      setPremiumError("Premium Room ID must be 4 digits.");
      return;
    }

    // 2. Validate Password (Only required for Creating)
    if (action === 'create') {
      if (premiumPassword !== '1411') {
        setPremiumError("Premium access required to create.");
        return;
      }
      onCreateRoom(premiumRoomId);
    } else {
      // Join allows any user with the ID
      onJoinRoom(premiumRoomId);
    }

    // Cleanup
    setShowPremiumModal(false);
    setPremiumPassword('');
    setPremiumRoomId('');
  };

  const handlePremiumIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, '').slice(0, 4);
    setPremiumRoomId(val);
  };

  if (mode === 'join') {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 animate-fade-in">
        <div className="w-full max-w-xs flex flex-col gap-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold dark:text-white">Join Room</h2>
            <p className="text-ios-gray">Enter the 5-digit room code</p>
          </div>
          
          <form onSubmit={handleJoinSubmit} className="space-y-6">
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoFocus
              value={inputCode}
              onChange={handleInputChange}
              placeholder="10000" 
              className="w-full text-center text-5xl tracking-widest font-light bg-transparent border-b-2 border-ios-light dark:border-gray-700 focus:border-ios-blue outline-none py-4 transition-colors dark:text-white"
            />
            
            <div className="space-y-3 pt-4">
              <Button 
                type="submit" 
                fullWidth 
                disabled={inputCode.length !== 5}
              >
                Connect
              </Button>
              <Button 
                type="button" 
                variant="ghost" 
                fullWidth 
                onClick={() => {
                  setMode('menu');
                  setInputCode('');
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full p-8 max-w-md mx-auto animate-fade-in space-y-12 relative">
      
      {/* App Branding */}
      <div className="flex flex-col items-center space-y-6">
        <div className="w-24 h-24 bg-gradient-to-br from-ios-blue to-blue-400 rounded-[2rem] shadow-xl flex items-center justify-center text-white mb-4">
           <PhoneIcon className="w-12 h-12" />
        </div>
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight mb-2 dark:text-white">WhisperCall</h1>
          <p className="text-ios-gray text-lg font-medium">Secure, instant voice rooms.</p>
        </div>
      </div>

      {/* Actions */}
      <div className="w-full space-y-4">
        <Button 
          fullWidth 
          onClick={handleCreate}
          className="bg-ios-dark dark:bg-white text-white dark:text-black"
        >
          Create New Room
        </Button>
        
        <Button 
          variant="secondary" 
          fullWidth 
          onClick={() => setMode('join')}
        >
          Join Existing Room
        </Button>

        {/* Premium Button */}
        <Button 
          fullWidth
          onClick={() => setShowPremiumModal(true)}
          className="bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-md hover:opacity-90"
          icon={<StarIcon className="w-5 h-5" />}
        >
          Premium Call Number
        </Button>

        {/* About Button */}
        <Button 
          variant="ghost"
          fullWidth
          onClick={onOpenAbout}
          className="mt-4 text-ios-gray hover:text-ios-blue"
          icon={<InfoIcon className="w-5 h-5" />}
        >
          About Us
        </Button>
      </div>

      <div className="absolute bottom-8 text-xs text-ios-gray opacity-50">
        v1.1.0 • WebRTC • BY Gaurav
      </div>

      {/* Premium Modal */}
      {showPremiumModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
            onClick={() => setShowPremiumModal(false)}
          />
          
          {/* Modal Content */}
          <div className="relative w-full max-w-xs bg-white dark:bg-ios-dark rounded-2xl shadow-2xl p-6 flex flex-col space-y-6 transform transition-all scale-100">
            
            <div className="text-center space-y-1">
              <div className="mx-auto w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mb-3 text-amber-500">
                <StarIcon className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Premium Call</h3>
              <p className="text-sm text-ios-gray">Access 4-digit premium rooms.</p>
            </div>

            <div className="space-y-4">
              
              {/* Room ID Field */}
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-ios-gray ml-1">Premium Number</label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={4}
                  value={premiumRoomId}
                  onChange={handlePremiumIdChange}
                  placeholder="e.g. 1111"
                  className="w-full bg-ios-light dark:bg-gray-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-400 dark:text-white tracking-widest text-lg font-medium transition-all"
                />
              </div>

              {/* Password Field */}
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-ios-gray ml-1 flex justify-between">
                  <span>Password</span>
                  <span className="text-[10px] text-ios-blue font-normal normal-case opacity-80 tracking-normal pt-0.5">(Only for Creating)</span>
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  value={premiumPassword}
                  onChange={(e) => setPremiumPassword(e.target.value)}
                  placeholder="Enter PIN"
                  className="w-full bg-ios-light dark:bg-gray-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-400 dark:text-white transition-all"
                />
              </div>
              
              {premiumError && (
                <div className="text-red-500 text-sm text-center font-medium animate-pulse bg-red-50 dark:bg-red-900/20 py-2 rounded-lg">
                  {premiumError}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
               <button 
                 onClick={() => handlePremiumAction('create')}
                 className="bg-amber-500 hover:bg-amber-600 text-white py-3 rounded-xl font-semibold text-sm transition-colors shadow-sm active:scale-95"
               >
                 Create
               </button>
               <button 
                 onClick={() => handlePremiumAction('join')}
                 className="bg-ios-light dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-slate-900 dark:text-white py-3 rounded-xl font-semibold text-sm transition-colors shadow-sm active:scale-95"
               >
                 Join
               </button>
            </div>

            <button 
              onClick={() => setShowPremiumModal(false)}
              className="absolute top-2 right-3 text-gray-400 hover:text-gray-600 dark:hover:text-white p-2"
            >
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>

          </div>
        </div>
      )}
    </div>
  );
};