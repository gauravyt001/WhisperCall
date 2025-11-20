import React, { useState, useEffect, useRef } from 'react';
import { IconButton } from '../components/Button';
import { MicIcon, MicOffIcon, PhoneXIcon, VolumeUpIcon } from '../components/Icons';
import { PeerService } from '../services/peerService';

interface CallProps {
  roomId: string;
  isHost: boolean;
  onEndCall: () => void;
  onError: (msg: string) => void;
}

export const Call: React.FC<CallProps> = ({ roomId, isHost, onEndCall, onError }) => {
  const [status, setStatus] = useState<'connecting' | 'connected' | 'failed'>('connecting');
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  
  const peerService = useRef<PeerService | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const initCall = async () => {
      peerService.current = new PeerService();

      const handleStream = (stream: MediaStream) => {
        console.log("Attaching remote stream");
        setStatus('connected');
        if (audioRef.current) {
          audioRef.current.srcObject = stream;
          audioRef.current.play().catch(e => console.log("Autoplay prevented:", e));
        }
      };

      const handleError = (msg: string) => {
        setStatus('failed');
        onError(msg);
      };

      const handleClose = () => {
        onEndCall();
      };

      if (isHost) {
        await peerService.current.startAsHost(roomId, handleStream, handleError, handleClose);
      } else {
        await peerService.current.startAsGuest(roomId, handleStream, handleError, handleClose);
      }
    };

    initCall();

    return () => {
      peerService.current?.cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, isHost]);

  // Timer Logic: Starts automatically when status becomes 'connected'
  useEffect(() => {
    let interval: number;
    
    if (status === 'connected') {
      const startTime = Date.now();
      setElapsed(0);
      interval = window.setInterval(() => {
        setElapsed(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [status]);

  const toggleMute = () => {
    const newState = !isMuted;
    setIsMuted(newState);
    peerService.current?.toggleMute(newState);
  };

  const toggleSpeaker = () => {
    setIsSpeakerOn(!isSpeakerOn);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-full w-full flex flex-col bg-gray-900 text-white relative overflow-hidden">
      {/* Blurred Background Abstract */}
      <div className="absolute inset-0 bg-gradient-to-b from-gray-800 to-black opacity-90 z-0"></div>
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[40%] bg-ios-blue rounded-full blur-[120px] opacity-20 animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[40%] bg-purple-600 rounded-full blur-[120px] opacity-20 animate-pulse"></div>

      <audio ref={audioRef} autoPlay playsInline className="hidden" />

      <div className="relative z-10 flex flex-col h-full p-8">
        
        {/* Header Info */}
        <div className="mt-12 flex flex-col items-center space-y-2">
          <div className="text-ios-gray text-sm uppercase tracking-widest font-semibold">
            Room {roomId}
          </div>
          
          {/* Dynamic Status/Timer Display */}
          <div className="h-16 flex items-center justify-center">
             {status === 'connected' ? (
               <h1 className="text-5xl font-light tracking-tight font-mono animate-fade-in tabular-nums">
                 {formatTime(elapsed)}
               </h1>
             ) : status === 'failed' ? (
               <h1 className="text-3xl font-medium text-ios-red">Call Failed</h1>
             ) : (
               <h1 className="text-3xl font-medium tracking-tight animate-pulse">
                 Waiting...
               </h1>
             )}
          </div>

          {/* Connection Indicator / Subtext */}
          <div className="h-6 flex items-center justify-center mt-1">
             {status === 'connected' ? (
               <span className="text-sm text-ios-green font-medium flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-ios-green/10">
                 <span className="w-2 h-2 bg-ios-green rounded-full animate-pulse"></span>
                 Live Audio
               </span>
             ) : status === 'connecting' ? (
               <span className="flex gap-1 h-full items-center opacity-50">
                 <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" style={{ animationDelay: '0ms' }}/>
                 <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" style={{ animationDelay: '150ms' }}/>
                 <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" style={{ animationDelay: '300ms' }}/>
               </span>
             ) : null}
          </div>
        </div>

        {/* Center Visual (Avatar/Waveform Placeholder) */}
        <div className="flex-1 flex items-center justify-center">
          <div className={`w-48 h-48 rounded-full flex items-center justify-center bg-white/5 backdrop-blur-sm border border-white/10 shadow-2xl transition-all duration-1000 ${status === 'connected' ? 'scale-100' : 'scale-95 opacity-70'}`}>
             <div className={`w-32 h-32 rounded-full bg-gradient-to-tr from-ios-blue to-purple-500 opacity-80 ${status === 'connected' ? 'animate-pulse' : ''}`}></div>
          </div>
        </div>

        {/* Controls */}
        <div className="mb-12">
           <div className="flex items-center justify-center gap-8">
             
             {/* Speaker */}
             <div className="flex flex-col items-center gap-2">
               <IconButton onClick={toggleSpeaker} active={isSpeakerOn}>
                  <VolumeUpIcon />
               </IconButton>
               <span className="text-xs text-white/50 font-medium">Speaker</span>
             </div>

             {/* Mute */}
             <div className="flex flex-col items-center gap-2">
               <IconButton onClick={toggleMute} active={!isMuted}>
                  {isMuted ? <MicOffIcon /> : <MicIcon />}
               </IconButton>
               <span className="text-xs text-white/50 font-medium">Mute</span>
             </div>

             {/* End Call */}
             <div className="flex flex-col items-center gap-2">
               <IconButton onClick={() => peerService.current?.cleanup()} variant="danger">
                  <PhoneXIcon />
               </IconButton>
               <span className="text-xs text-white/50 font-medium">End</span>
             </div>

           </div>
        </div>
      </div>
    </div>
  );
};