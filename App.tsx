import React, { useState, useEffect, useRef } from 'react';
import { Layout } from './components/Layout';
import { Player } from './components/Player';
import { Library } from './components/Library';
import { Converter } from './components/Converter';
import { Song, View } from './types';
import { getSongInsights, getRecommendations } from './services/geminiService';
import { Sparkles, X, Music, Search as SearchIcon, Youtube, Plus } from 'lucide-react';

export default function App() {
  const [view, setView] = useState<View>(View.HOME);
  const [songs, setSongs] = useState<Song[]>([
    {
       id: 'demo-1',
       title: 'Midnight City',
       artist: 'M83',
       album: 'Hurry Up, We\'re Dreaming',
       source: 'local', // Simulated local for demo
       url: '', 
       duration: 243,
       coverUrl: 'https://picsum.photos/seed/m83/300/300'
    },
    {
       id: 'demo-2',
       title: 'Starboy',
       artist: 'The Weeknd',
       album: 'Starboy',
       source: 'local',
       url: '',
       duration: 230,
       coverUrl: 'https://picsum.photos/seed/weeknd/300/300'
    }
  ]);
  const [likedSongs, setLikedSongs] = useState<Song[]>([]);
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Gemini State
  const [showAI, setShowAI] = useState(false);
  const [aiContent, setAiContent] = useState<string>('');
  const [aiLoading, setAiLoading] = useState(false);
  const [moodInput, setMoodInput] = useState('');
  const [recommendations, setRecommendations] = useState<any[]>([]);

  // YouTube / File Inputs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [ytUrl, setYtUrl] = useState('');

  // Handlers
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newSongs: Song[] = Array.from(e.target.files).map((file: File) => ({
        id: crypto.randomUUID(),
        title: file.name.replace(/\.[^/.]+$/, ""),
        artist: 'Unknown Artist',
        album: 'Local Import',
        source: 'local',
        url: URL.createObjectURL(file),
        file: file,
        coverUrl: `https://picsum.photos/seed/${file.name}/300/300` // Placeholder
      }));
      setSongs(prev => [...prev, ...newSongs]);
    }
  };

  const addYoutubeSong = () => {
    if (!ytUrl) return;
    
    // Simple parser for video ID
    let videoId = '';
    try {
        if (ytUrl.includes('youtu.be')) {
            videoId = ytUrl.split('/').pop()?.split('?')[0] || '';
        } else if (ytUrl.includes('youtube.com')) {
            const url = new URL(ytUrl);
            videoId = url.searchParams.get('v') || '';
        }
    } catch(e) {
        console.error(e);
    }

    if (videoId) {
        const newSong: Song = {
            id: videoId,
            title: `YouTube Video (${videoId})`,
            artist: 'YouTube',
            source: 'youtube',
            url: videoId, // Store ID as URL for YT
            coverUrl: `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`
        };
        setSongs(prev => [...prev, newSong]);
        setYtUrl('');
        setView(View.LIBRARY);
    } else {
        alert("Invalid YouTube URL");
    }
  };

  const playSong = (song: Song) => {
    // If it's a demo song with no URL, we can't play it really.
    // In a real app we'd fetch it.
    if (song.id.startsWith('demo') && !song.url) {
        alert("This is a demo metadata track. Please upload real files or add a YouTube link!");
        return;
    }
    setCurrentSong(song);
    setIsPlaying(true);
  };

  const togglePlayPause = () => {
    if (!currentSong) return;
    setIsPlaying(!isPlaying);
  };

  const playNext = () => {
    if (!currentSong) return;
    const currentIndex = songs.findIndex(s => s.id === currentSong.id);
    const nextIndex = (currentIndex + 1) % songs.length;
    playSong(songs[nextIndex]);
  };

  const playPrev = () => {
    if (!currentSong) return;
    const currentIndex = songs.findIndex(s => s.id === currentSong.id);
    const prevIndex = (currentIndex - 1 + songs.length) % songs.length;
    playSong(songs[prevIndex]);
  };

  const moveSong = (index: number, direction: 'up' | 'down') => {
      if (direction === 'up' && index > 0) {
          const newSongs = [...songs];
          [newSongs[index], newSongs[index - 1]] = [newSongs[index - 1], newSongs[index]];
          setSongs(newSongs);
      } else if (direction === 'down' && index < songs.length - 1) {
          const newSongs = [...songs];
          [newSongs[index], newSongs[index + 1]] = [newSongs[index + 1], newSongs[index]];
          setSongs(newSongs);
      }
  };

  // Gemini Handlers
  const fetchInsight = async () => {
    if (!currentSong) return;
    setShowAI(true);
    setAiLoading(true);
    setAiContent('');
    const insight = await getSongInsights(currentSong);
    setAiContent(insight);
    setAiLoading(false);
  };

  const fetchRecommendations = async () => {
     if (!moodInput) return;
     setAiLoading(true);
     const recs = await getRecommendations(moodInput, songs);
     setRecommendations(recs);
     setAiLoading(false);
  };

  return (
    <div className="font-sans">
      <Layout 
        currentView={view} 
        onChangeView={setView} 
        onUploadClick={() => fileInputRef.current?.click()}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          multiple 
          accept="audio/*" 
          onChange={handleFileSelect} 
        />

        {/* Home View */}
        {view === View.HOME && (
           <div className="space-y-8">
              <section className="relative h-64 rounded-xl overflow-hidden bg-gradient-to-r from-red-900 to-black flex items-center px-8 shadow-2xl border border-red-900/20">
                 <div className="relative z-10 max-w-2xl">
                    <h1 className="text-4xl font-bold mb-4 text-white">Welcome to Vexio</h1>
                    <p className="text-lg text-red-100 mb-6">Experience music with the power of AI. Upload your tracks or paste YouTube links.</p>
                    <div className="flex gap-4">
                       <button onClick={() => setView(View.SEARCH)} className="px-6 py-3 bg-white text-black font-bold rounded-full hover:scale-105 transition shadow-lg shadow-red-900/20">
                          Discover
                       </button>
                       <button onClick={() => fileInputRef.current?.click()} className="px-6 py-3 bg-black/40 backdrop-blur text-white font-bold rounded-full hover:bg-black/60 transition border border-white/10">
                          Upload
                       </button>
                    </div>
                 </div>
                 <div className="absolute right-0 top-0 w-1/2 h-full bg-gradient-to-l from-black/40 to-transparent"></div>
                 <Sparkles className="absolute right-10 top-10 text-red-500/20 w-64 h-64 rotate-12" />
              </section>

              <section>
                 <h2 className="text-2xl font-bold mb-6">Recently Added</h2>
                 <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                    {songs.slice(0, 5).map(song => (
                       <div key={song.id} className="bg-white/5 p-4 rounded-md hover:bg-red-900/20 transition group cursor-pointer border border-transparent hover:border-red-900/30" onClick={() => playSong(song)}>
                          <div className="relative mb-4">
                             <img src={song.coverUrl} className="w-full aspect-square object-cover rounded shadow-lg" alt={song.title} />
                             <button className="absolute bottom-2 right-2 w-10 h-10 bg-red-600 rounded-full shadow-xl flex items-center justify-center opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                                <span className="sr-only">Play</span>
                                <div className="ml-1 border-l-[10px] border-l-white border-y-[6px] border-y-transparent h-0 w-0"></div>
                             </button>
                          </div>
                          <h3 className="font-bold truncate text-white">{song.title}</h3>
                          <p className="text-sm text-neutral-400 truncate">{song.artist}</p>
                       </div>
                    ))}
                 </div>
              </section>
           </div>
        )}

        {/* Library View */}
        {(view === View.LIBRARY || view === View.LIKED) && (
           <div className="space-y-4">
              <h2 className="text-2xl font-bold mb-4">{view === View.LIKED ? "Liked Songs" : "Your Library"}</h2>
              <Library 
                songs={view === View.LIKED ? likedSongs : songs} 
                currentSong={currentSong} 
                onPlay={playSong} 
                onDelete={(id) => setSongs(prev => prev.filter(s => s.id !== id))}
                onMove={moveSong}
                isPlaying={isPlaying}
              />
           </div>
        )}

        {/* Converter View */}
        {view === View.CONVERTER && (
            <Converter />
        )}

        {/* Search / YouTube Add View */}
        {view === View.SEARCH && (
           <div className="max-w-3xl mx-auto pt-10">
              <div className="text-center mb-10">
                 <h2 className="text-3xl font-bold mb-4">Add Music</h2>
                 <p className="text-neutral-400">Paste a YouTube URL to add it to your library instantly.</p>
              </div>
              
              <div className="flex gap-2 mb-12">
                 <div className="relative flex-1">
                    <Youtube className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" />
                    <input 
                       type="text" 
                       value={ytUrl}
                       onChange={(e) => setYtUrl(e.target.value)}
                       placeholder="https://www.youtube.com/watch?v=..."
                       className="w-full bg-neutral-800 border border-neutral-700 text-white pl-12 pr-4 py-4 rounded-full focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition"
                    />
                 </div>
                 <button 
                   onClick={addYoutubeSong}
                   className="px-8 py-4 bg-red-600 hover:bg-red-500 text-white font-bold rounded-full transition shadow-lg shadow-red-900/30"
                 >
                    Add
                 </button>
              </div>

              <div className="bg-gradient-to-br from-red-900/20 to-black border border-white/10 rounded-2xl p-8 text-center">
                  <Sparkles className="mx-auto w-12 h-12 text-red-400 mb-4" />
                  <h3 className="text-xl font-bold mb-2">Ask Gemini for Recommendations</h3>
                  <p className="text-neutral-400 mb-6 text-sm">Describe your mood and let AI curate suggestions for you.</p>
                  
                  <div className="flex gap-2 max-w-md mx-auto mb-6">
                     <input 
                        type="text"
                        value={moodInput}
                        onChange={(e) => setMoodInput(e.target.value)}
                        placeholder="e.g. Rainy day coding lo-fi..."
                        className="flex-1 bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-red-600"
                     />
                     <button 
                        onClick={fetchRecommendations}
                        disabled={aiLoading}
                        className="bg-white text-black px-4 py-2 rounded-lg text-sm font-bold hover:bg-neutral-200 transition disabled:opacity-50"
                     >
                        {aiLoading ? 'Thinking...' : 'Inspire Me'}
                     </button>
                  </div>

                  {recommendations.length > 0 && (
                     <div className="text-left space-y-3 bg-black/20 p-4 rounded-xl">
                        {recommendations.map((rec, i) => (
                           <div key={i} className="flex justify-between items-start border-b border-white/5 last:border-0 pb-2 last:pb-0">
                              <div>
                                 <div className="font-bold text-white">{rec.title}</div>
                                 <div className="text-xs text-neutral-400">{rec.artist}</div>
                              </div>
                              <div className="text-xs text-red-300 italic max-w-xs text-right pl-4">"{rec.reason}"</div>
                           </div>
                        ))}
                     </div>
                  )}
              </div>
           </div>
        )}
      </Layout>

      {/* Persistent Player */}
      <Player 
         currentSong={currentSong} 
         isPlaying={isPlaying} 
         onPlayPause={togglePlayPause} 
         onNext={playNext}
         onPrev={playPrev}
         onGeminiClick={fetchInsight}
      />
      
      {/* YouTube Embed Handler (Hidden or Pip) */}
      {/* 
         In a real scenario, we put the YouTube Iframe here. 
         We toggle its visibility based on playing state to allow video watching 
         or just keep it hidden for audio.
         For this demo, we overlay it in the corner if it's playing.
      */}
      {currentSong?.source === 'youtube' && (
          <div className={`fixed bottom-28 right-6 z-40 w-80 h-48 bg-black shadow-2xl rounded-lg overflow-hidden border border-neutral-800 animate-in slide-in-from-bottom-10 fade-in transition-all duration-300 ${isPlaying ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none scale-95'}`}>
             <iframe 
                width="100%" 
                height="100%" 
                src={`https://www.youtube.com/embed/${currentSong.url}?autoplay=1&controls=0&modestbranding=1&enablejsapi=1`} 
                title="YouTube video player" 
                frameBorder="0" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen
                className="w-full h-full"
             ></iframe>
             <div className="absolute top-2 right-2">
                 <div className="bg-red-600 text-white text-[10px] px-2 py-0.5 rounded uppercase font-bold tracking-wider">Live</div>
             </div>
          </div>
      )}

      {/* AI Modal */}
      {showAI && (
         <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowAI(false)}></div>
            <div className="relative bg-neutral-900 border border-neutral-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
               <div className="bg-gradient-to-r from-red-600 to-red-900 p-6 flex justify-between items-start">
                  <div>
                     <h3 className="text-xl font-bold flex items-center gap-2">
                        <Sparkles className="fill-white text-white" /> Gemini Insights
                     </h3>
                     <p className="text-white/80 text-sm mt-1">AI-powered knowledge about your music.</p>
                  </div>
                  <button onClick={() => setShowAI(false)} className="text-white/80 hover:text-white">
                     <X size={24} />
                  </button>
               </div>
               
               <div className="p-6 overflow-y-auto">
                  {aiLoading ? (
                     <div className="flex flex-col items-center justify-center py-8 space-y-4">
                        <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-neutral-400 animate-pulse">Analyzing track data...</p>
                     </div>
                  ) : (
                     <div className="prose prose-invert">
                        <p className="text-lg leading-relaxed text-neutral-200">
                           {aiContent}
                        </p>
                     </div>
                  )}
               </div>

               <div className="p-4 border-t border-neutral-800 bg-black/20 text-center">
                  <p className="text-xs text-neutral-500">Powered by Google Gemini</p>
               </div>
            </div>
         </div>
      )}
    </div>
  );
}