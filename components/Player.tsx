import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Maximize2, Repeat, Shuffle, Sparkles, Youtube } from 'lucide-react';
import { Song } from '../types';

interface PlayerProps {
  currentSong: Song | null;
  isPlaying: boolean;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onGeminiClick: () => void;
}

export const Player: React.FC<PlayerProps> = ({ currentSong, isPlaying, onPlayPause, onNext, onPrev, onGeminiClick }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [ytPlayer, setYtPlayer] = useState<any>(null);

  // Background Play / Media Session API
  useEffect(() => {
    if ('mediaSession' in navigator && currentSong) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentSong.title,
        artist: currentSong.artist,
        album: currentSong.album || 'Vexio Music',
        artwork: [
          { src: currentSong.coverUrl || 'https://picsum.photos/128', sizes: '96x96', type: 'image/png' },
          { src: currentSong.coverUrl || 'https://picsum.photos/128', sizes: '128x128', type: 'image/png' },
          { src: currentSong.coverUrl || 'https://picsum.photos/256', sizes: '192x192', type: 'image/png' },
          { src: currentSong.coverUrl || 'https://picsum.photos/512', sizes: '512x512', type: 'image/png' },
        ]
      });

      navigator.mediaSession.setActionHandler('play', () => {
         onPlayPause();
      });
      navigator.mediaSession.setActionHandler('pause', () => {
         onPlayPause();
      });
      navigator.mediaSession.setActionHandler('previoustrack', () => {
         onPrev();
      });
      navigator.mediaSession.setActionHandler('nexttrack', () => {
         onNext();
      });
    }
  }, [currentSong, onPlayPause, onNext, onPrev]);

  // Local Audio Handling
  useEffect(() => {
    if (currentSong?.source === 'local' && audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Play error:", e));
      } else {
        audioRef.current.pause();
      }
    } else if (currentSong?.source === 'youtube' && ytPlayer) {
       // YouTube handling is done via state updates affecting the iframe wrapper
       if (isPlaying) {
          ytPlayer.playVideo();
       } else {
          ytPlayer.pauseVideo();
       }
    }
  }, [isPlaying, currentSong, ytPlayer]);

  useEffect(() => {
    if (currentSong?.source === 'local' && audioRef.current) {
       audioRef.current.src = currentSong.url;
       if (isPlaying) audioRef.current.play();
    }
    // YouTube URL change is handled by the iframe re-rendering or ID change logic
  }, [currentSong?.id]); // Only reset when ID changes

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      setProgress((current / duration) * 100);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (audioRef.current) audioRef.current.volume = val;
    if (ytPlayer && ytPlayer.setVolume) ytPlayer.setVolume(val * 100);
    setIsMuted(val === 0);
  };

  const toggleMute = () => {
     if (isMuted) {
        setVolume(1);
        if (audioRef.current) audioRef.current.volume = 1;
        if (ytPlayer) ytPlayer.setVolume(100);
        setIsMuted(false);
     } else {
        setVolume(0);
        if (audioRef.current) audioRef.current.volume = 0;
        if (ytPlayer) ytPlayer.setVolume(0);
        setIsMuted(true);
     }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-black/95 border-t border-red-900/30 px-4 py-3 z-50 flex items-center justify-between h-24 backdrop-blur-lg">
      {/* Hidden Audio Element for Local Files */}
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onEnded={onNext}
      />

      {/* Left: Song Info */}
      <div className="w-1/3 flex items-center gap-4">
        {currentSong ? (
          <>
             <div className="relative group">
                <img 
                   src={currentSong.coverUrl || "https://picsum.photos/60/60"} 
                   alt="Cover" 
                   className={`w-14 h-14 rounded shadow-lg ${currentSong.source === 'youtube' ? 'object-cover' : ''}`}
                />
                {currentSong.source === 'youtube' && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded">
                        <Youtube size={20} className="text-red-600" />
                    </div>
                )}
             </div>
             <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-medium text-white hover:underline cursor-pointer truncate">{currentSong.title}</span>
                <span className="text-xs text-neutral-400 hover:text-white hover:underline cursor-pointer truncate">{currentSong.artist}</span>
             </div>
             <button 
                onClick={onGeminiClick}
                className="ml-2 text-neutral-400 hover:text-red-500 transition-colors p-2 hover:bg-neutral-800 rounded-full"
                title="Ask Gemini"
            >
                <Sparkles size={16} />
             </button>
          </>
        ) : (
          <div className="flex items-center gap-4 opacity-50">
             <div className="w-14 h-14 bg-neutral-800 rounded animate-pulse"></div>
             <div className="flex flex-col gap-2">
                <div className="w-24 h-4 bg-neutral-800 rounded animate-pulse"></div>
                <div className="w-16 h-3 bg-neutral-800 rounded animate-pulse"></div>
             </div>
          </div>
        )}
      </div>

      {/* Center: Controls */}
      <div className="w-1/3 flex flex-col items-center gap-2">
         <div className="flex items-center gap-6">
            <button className="text-neutral-400 hover:text-white transition"><Shuffle size={18} /></button>
            <button onClick={onPrev} className="text-neutral-400 hover:text-white transition hover:scale-105"><SkipBack size={24} fill="currentColor" /></button>
            
            <button 
               onClick={onPlayPause}
               className="w-8 h-8 rounded-full bg-white flex items-center justify-center hover:scale-105 transition active:scale-95"
            >
               {isPlaying ? <Pause size={20} className="text-black fill-black" /> : <Play size={20} className="text-black fill-black ml-1" />}
            </button>
            
            <button onClick={onNext} className="text-neutral-400 hover:text-white transition hover:scale-105"><SkipForward size={24} fill="currentColor" /></button>
            <button className="text-neutral-400 hover:text-white transition"><Repeat size={18} /></button>
         </div>
         
         <div className="w-full max-w-md flex items-center gap-2 text-xs text-neutral-400 font-mono">
            <span>{currentSong && audioRef.current ? Math.floor(audioRef.current.currentTime / 60) + ':' + ('0' + Math.floor(audioRef.current.currentTime % 60)).slice(-2) : '0:00'}</span>
            <div className="flex-1 h-1 bg-neutral-600 rounded-full relative group">
               <div 
                 className="absolute top-0 left-0 h-full bg-red-600 rounded-full group-hover:bg-red-500 transition-all shadow-[0_0_10px_rgba(220,38,38,0.5)]"
                 style={{ width: `${progress}%` }}
               ></div>
               <div 
                  className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover:opacity-100 shadow pointer-events-none"
                  style={{ left: `${progress}%` }}
               ></div>
               <input 
                  type="range" 
                  min="0" 
                  max="100" 
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                  onChange={(e) => {
                     const val = parseFloat(e.target.value);
                     setProgress(val);
                     if (audioRef.current) {
                        audioRef.current.currentTime = (val / 100) * audioRef.current.duration;
                     }
                  }}
               />
            </div>
            <span>{currentSong?.duration ? Math.floor(currentSong.duration / 60) + ':' + ('0' + Math.floor(currentSong.duration % 60)).slice(-2) : '--:--'}</span>
         </div>
      </div>

      {/* Right: Volume & Extras */}
      <div className="w-1/3 flex items-center justify-end gap-3">
         <button className="text-neutral-400 hover:text-white"><Maximize2 size={18} /></button>
         <div className="flex items-center gap-2 w-32">
            <button onClick={toggleMute} className="text-neutral-400 hover:text-white">
               {isMuted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
            <div className="flex-1 h-1 bg-neutral-600 rounded-full relative group">
                <div 
                   className="absolute top-0 left-0 h-full bg-white rounded-full group-hover:bg-red-600" 
                   style={{ width: `${isMuted ? 0 : volume * 100}%` }}
                ></div>
                <input 
                   type="range" 
                   min="0" 
                   max="1" 
                   step="0.01" 
                   value={isMuted ? 0 : volume}
                   onChange={handleVolumeChange}
                   className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                />
            </div>
         </div>
      </div>
    </div>
  );
};