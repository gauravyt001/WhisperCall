import React from 'react';
import { Button } from '../components/Button';
import { InstagramIcon } from '../components/Icons';

interface AboutProps {
  onBack: () => void;
}

export const About: React.FC<AboutProps> = ({ onBack }) => {
  return (
    <div className="flex flex-col h-full bg-ios-light dark:bg-ios-bgDark overflow-y-auto animate-fade-in">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white/80 dark:bg-ios-dark/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 px-4 py-4 flex items-center justify-between">
        <button 
          onClick={onBack}
          className="text-ios-blue font-medium text-lg flex items-center hover:opacity-70 transition-opacity"
        >
          <svg className="w-6 h-6 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        <h2 className="text-lg font-bold dark:text-white absolute left-1/2 -translate-x-1/2">About Us</h2>
        <div className="w-12"></div> {/* Spacer for alignment */}
      </div>

      <div className="p-6 space-y-8 max-w-md mx-auto w-full pb-12">
        
        {/* Developer Section */}
        <div className="bg-white dark:bg-ios-dark rounded-2xl p-6 shadow-ios-soft space-y-4 text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-ios-blue to-purple-500 rounded-full mx-auto flex items-center justify-center text-white text-2xl font-bold shadow-lg">
            G
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Gaurav</h3>
            <p className="text-ios-gray text-sm font-medium">Lead Developer</p>
          </div>
          
          <a 
            href="https://instagram.com/gauravyt_" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl font-semibold shadow-md hover:opacity-90 transition-all active:scale-95"
          >
            <InstagramIcon className="w-5 h-5" />
            <span>@gauravyt_</span>
          </a>
        </div>

        {/* Info Sections */}
        <div className="space-y-6">
          
          {/* Copyright */}
          <div className="space-y-2">
             <h4 className="text-sm font-semibold uppercase tracking-wider text-ios-gray ml-1">Copyright Policy</h4>
             <div className="bg-white dark:bg-ios-dark p-5 rounded-2xl shadow-ios-soft text-sm text-slate-600 dark:text-gray-300 leading-relaxed">
               <p>
                 © 2024 WhisperCall by Gaurav. All rights reserved.
               </p>
               <p className="mt-2">
                 The code, design, and assets provided in this application are the intellectual property of the developer. Unauthorized reproduction, distribution, or reverse engineering is strictly prohibited.
               </p>
             </div>
          </div>

          {/* Disclaimer */}
          <div className="space-y-2">
             <h4 className="text-sm font-semibold uppercase tracking-wider text-ios-gray ml-1">Disclaimer</h4>
             <div className="bg-white dark:bg-ios-dark p-5 rounded-2xl shadow-ios-soft text-sm text-slate-600 dark:text-gray-300 leading-relaxed">
               <p>
                 This application is developed for personal use and educational purposes. The developer assumes no responsibility for any misuse of the platform. Users are entirely responsible for their interactions and communications within the app.
               </p>
             </div>
          </div>
        </div>

        <div className="text-center pt-4">
            <p className="text-xs text-ios-gray opacity-50">
              Version 1.1.0 • Build 2024
            </p>
        </div>
      </div>
    </div>
  );
};