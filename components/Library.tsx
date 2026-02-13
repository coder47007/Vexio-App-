import React from 'react';
import { Clock3, Play, Trash2, Youtube, ChevronUp, ChevronDown } from 'lucide-react';
import { Song } from '../types';

interface LibraryProps {
  songs: Song[];
  currentSong: Song | null;
  onPlay: (song: Song) => void;
  onDelete: (id: string) => void;
  onMove: (index: number, direction: 'up' | 'down') => void;
  isPlaying: boolean;
}

export const Library: React.FC<LibraryProps> = ({ songs, currentSong, onPlay, onDelete, onMove, isPlaying }) => {
  return (
    <div className="w-full">
      <div className="sticky top-0 bg-transparent backdrop-blur-md z-10 grid grid-cols-[auto_1fr_1fr_auto_auto] gap-4 px-4 py-2 border-b border-white/5 text-sm font-medium text-neutral-400 uppercase tracking-wider mb-2">
         <div className="w-8 text-center">#</div>
         <div>Title</div>
         <div>Album / Source</div>
         <div className="flex justify-end"><Clock3 size={16} /></div>
         <div className="w-16"></div>
      </div>

      <div className="space-y-1">
        {songs.map((song, index) => {
           const isCurrent = currentSong?.id === song.id;
           return (
              <div 
                 key={song.id} 
                 className={`group grid grid-cols-[auto_1fr_1fr_auto_auto] gap-4 px-4 py-3 rounded-md items-center hover:bg-white/10 transition-colors ${isCurrent ? 'bg-red-900/20 text-red-500' : 'text-neutral-300'}`}
                 onDoubleClick={() => onPlay(song)}
              >
                 <div className="w-8 text-center flex justify-center items-center">
                    {isCurrent && isPlaying ? (
                       <div className="flex gap-1 items-end h-4">
                          <div className="w-1 bg-red-600 h-2 animate-[bounce_1s_infinite]"></div>
                          <div className="w-1 bg-red-600 h-4 animate-[bounce_1.2s_infinite]"></div>
                          <div className="w-1 bg-red-600 h-3 animate-[bounce_0.8s_infinite]"></div>
                       </div>
                    ) : (
                       <span className="group-hover:hidden text-neutral-500 font-mono">{index + 1}</span>
                    )}
                    <button 
                       className={`hidden group-hover:block ${isCurrent ? 'text-white' : 'text-white'}`}
                       onClick={() => onPlay(song)}
                    >
                       <Play size={16} fill="currentColor" />
                    </button>
                 </div>

                 <div className="flex items-center gap-3 overflow-hidden">
                    <img 
                       src={song.coverUrl || `https://picsum.photos/seed/${song.id}/40/40`} 
                       alt="Art" 
                       className="w-10 h-10 rounded shadow object-cover flex-shrink-0"
                    />
                    <div className="flex flex-col min-w-0">
                       <span className={`truncate font-medium ${isCurrent ? 'text-red-500' : 'text-white'}`}>{song.title}</span>
                       <span className="truncate text-xs text-neutral-400 group-hover:text-white transition-colors">{song.artist}</span>
                    </div>
                 </div>

                 <div className="flex items-center text-sm text-neutral-400 truncate">
                    {song.source === 'youtube' ? (
                        <div className="flex items-center gap-1 text-red-400">
                           <Youtube size={14} />
                           <span>YouTube</span>
                        </div>
                    ) : (
                        <span>{song.album || "Local File"}</span>
                    )}
                 </div>

                 <div className="flex justify-end text-sm text-neutral-400 font-mono">
                    {song.duration ? (
                       `${Math.floor(song.duration / 60)}:${('0' + Math.floor(song.duration % 60)).slice(-2)}`
                    ) : '--:--'}
                 </div>

                 <div className="w-16 flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="flex flex-col">
                        <button 
                           onClick={(e) => { e.stopPropagation(); onMove(index, 'up'); }}
                           className="text-neutral-500 hover:text-white disabled:opacity-30"
                           disabled={index === 0}
                        >
                           <ChevronUp size={14} />
                        </button>
                        <button 
                           onClick={(e) => { e.stopPropagation(); onMove(index, 'down'); }}
                           className="text-neutral-500 hover:text-white disabled:opacity-30"
                           disabled={index === songs.length - 1}
                        >
                           <ChevronDown size={14} />
                        </button>
                    </div>
                    <button 
                       onClick={(e) => { e.stopPropagation(); onDelete(song.id); }}
                       className="text-neutral-600 hover:text-red-500 ml-2"
                    >
                       <Trash2 size={16} />
                    </button>
                 </div>
              </div>
           );
        })}
      </div>
      
      {songs.length === 0 && (
         <div className="flex flex-col items-center justify-center py-20 text-neutral-500">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
               <Play size={32} className="ml-1 opacity-50" />
            </div>
            <p className="text-lg font-medium mb-1">Your library is empty</p>
            <p className="text-sm">Add local files or YouTube links to get started.</p>
         </div>
      )}
    </div>
  );
};