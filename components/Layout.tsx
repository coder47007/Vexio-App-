import React, { useState, useEffect } from 'react';
import { Home, Search, Library, PlusSquare, Heart, RefreshCcw, Download } from 'lucide-react';
import { View } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  currentView: View;
  onChangeView: (view: View) => void;
  onUploadClick: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentView, onChangeView, onUploadClick }) => {
  const [installPrompt, setInstallPrompt] = useState<any>(null);

  useEffect(() => {
    const handler = (e: any) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Stash the event so it can be triggered later.
      setInstallPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  const handleInstallClick = () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    installPrompt.userChoice.then((choiceResult: any) => {
      if (choiceResult.outcome === 'accepted') {
        setInstallPrompt(null);
      }
    });
  };

  const NavItem = ({ view, icon: Icon, label }: { view: View; icon: React.ElementType; label: string }) => (
    <button
      onClick={() => onChangeView(view)}
      className={`flex items-center gap-4 px-4 py-3 text-sm font-medium transition-colors duration-200 ${
        currentView === view ? 'text-white bg-white/10 rounded-md mx-2' : 'text-neutral-400 hover:text-white hover:bg-white/5 rounded-md mx-2'
      }`}
    >
      <Icon size={24} />
      <span>{label}</span>
    </button>
  );

  const MobileNavItem = ({ view, icon: Icon, label }: { view: View; icon: React.ElementType; label: string }) => (
    <button
      onClick={() => onChangeView(view)}
      className={`flex flex-col items-center justify-center px-3 py-2 rounded-lg transition-all ${
        currentView === view ? 'text-red-500 bg-red-900/20' : 'text-neutral-400'
      }`}
    >
      <Icon size={18} className="mb-0.5" />
      <span className="text-[10px] font-bold uppercase tracking-wide">{label}</span>
    </button>
  );

  return (
    <div className="flex flex-col md:flex-row h-screen bg-black text-white">
      
      {/* Mobile Top Navigation Bar */}
      <div className="md:hidden bg-black border-b border-red-900/30 z-30 flex items-center justify-between px-2 py-1 flex-shrink-0 shadow-lg shadow-red-900/10">
         <div className="flex items-center gap-1 overflow-x-auto no-scrollbar flex-1 py-1">
            <MobileNavItem view={View.HOME} icon={Home} label="Home" />
            <MobileNavItem view={View.SEARCH} icon={Search} label="Search" />
            <MobileNavItem view={View.LIBRARY} icon={Library} label="Lib" />
            <MobileNavItem view={View.LIKED} icon={Heart} label="Liked" />
            <MobileNavItem view={View.CONVERTER} icon={RefreshCcw} label="Tools" />
         </div>
         <div className="pl-2 border-l border-white/10 ml-1 flex gap-2">
             {installPrompt && (
                <button 
                  onClick={handleInstallClick}
                  className="p-2 text-green-400 hover:text-white bg-green-900/20 rounded-full animate-pulse"
                  title="Install App"
                >
                  <Download size={20} />
                </button>
             )}
             <button 
                onClick={onUploadClick} 
                className="p-2 text-neutral-400 hover:text-white bg-white/5 rounded-full"
                title="Add Songs"
             >
                <PlusSquare size={20} />
             </button>
         </div>
      </div>

      {/* Sidebar (Desktop) */}
      <aside className="w-64 bg-black flex-shrink-0 flex flex-col pt-6 pb-24 h-full border-r border-red-900/20 hidden md:flex z-20">
        <div className="px-6 mb-8">
          <div className="flex items-center gap-3 text-white font-bold text-2xl tracking-tighter">
             <div className="w-10 h-10 bg-gradient-to-br from-red-600 via-red-700 to-black rounded-xl flex items-center justify-center shadow-lg shadow-red-900/50 border border-red-500/30 transform rotate-3">
                <span className="font-black text-2xl italic pr-0.5">V</span>
             </div>
             <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-neutral-400">Vexio</span>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          <NavItem view={View.HOME} icon={Home} label="Home" />
          <NavItem view={View.SEARCH} icon={Search} label="Search" />
          <NavItem view={View.LIBRARY} icon={Library} label="Your Library" />
          <NavItem view={View.CONVERTER} icon={RefreshCcw} label="Converter" />
          
          <div className="mt-8 px-4">
             <div className="uppercase text-xs font-bold text-neutral-500 tracking-wider mb-2 px-2">Playlists</div>
             <button 
                onClick={onUploadClick}
                className="flex items-center gap-4 px-2 py-3 text-neutral-400 hover:text-white transition-colors w-full text-left hover:bg-white/5 rounded-md"
             >
                <div className="bg-neutral-800 p-1 rounded-sm">
                   <PlusSquare size={20} />
                </div>
                <span className="text-sm font-medium">Add Local Songs</span>
             </button>
             <button 
                onClick={() => onChangeView(View.LIKED)}
                className="flex items-center gap-4 px-2 py-3 text-neutral-400 hover:text-white transition-colors w-full text-left hover:bg-white/5 rounded-md"
             >
                <div className="bg-gradient-to-br from-red-800 to-rose-600 p-1 rounded-sm opacity-80">
                   <Heart size={20} className="text-white fill-white" />
                </div>
                <span className="text-sm font-medium">Liked Songs</span>
             </button>

             {installPrompt && (
               <button 
                  onClick={handleInstallClick}
                  className="mt-6 flex items-center gap-4 px-2 py-3 text-green-400 hover:text-white transition-colors w-full text-left bg-green-900/10 hover:bg-green-900/20 rounded-md border border-green-900/30"
               >
                  <div className="bg-green-800/20 p-1 rounded-sm">
                     <Download size={20} />
                  </div>
                  <span className="text-sm font-bold">Install App</span>
               </button>
             )}
          </div>
        </nav>
        
        <div className="px-6 text-xs text-neutral-500">
           <p className="hover:underline cursor-pointer">Cookies</p>
           <p className="hover:underline cursor-pointer mt-1">Privacy</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 h-full overflow-hidden relative bg-gradient-to-b from-[#330505] via-[#120202] to-black md:rounded-lg md:my-2 md:mr-2 overflow-y-auto custom-scrollbar border-t md:border-t-0 border-red-900/10">
         {/* Top Bar / Header would go here (Sticky) */}
         <div className="sticky top-0 z-20 bg-black/20 backdrop-blur-xl p-4 flex justify-between items-center border-b border-white/5">
             <div className="flex gap-2">
                <button className="w-8 h-8 rounded-full bg-black/40 flex items-center justify-center text-neutral-400 hover:text-white">
                   &lt;
                </button>
                <button className="w-8 h-8 rounded-full bg-black/40 flex items-center justify-center text-neutral-400 hover:text-white">
                   &gt;
                </button>
             </div>
             
             <div className="flex items-center gap-4">
                <button className="text-sm font-bold text-neutral-400 hover:text-white transition uppercase tracking-widest hover:scale-105 transform">
                    Vexio Pro
                </button>
                <div className="w-8 h-8 rounded-full bg-red-900/40 flex items-center justify-center text-xs font-bold border border-red-500/50 text-white">
                    V
                </div>
             </div>
         </div>
         
         <div className="p-6 pb-32">
           {children}
         </div>
      </main>
    </div>
  );
};