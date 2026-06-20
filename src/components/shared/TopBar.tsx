import React from 'react';
import { Bell, Search, Wifi, WifiOff } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import clsx from 'clsx';

interface TopBarProps {
  isSocketConnected?: boolean;
}

const TopBar: React.FC<TopBarProps> = ({ isSocketConnected = false }) => {
  const { user } = useAuth();

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <header className="flex items-center justify-between px-6 py-4 bg-[#0d0d14]/60 backdrop-blur-xl border-b border-white/5">
      {/* Left: Greeting */}
      <div>
        <h1 className="text-white font-semibold text-base">
          {greeting()}, <span className="text-white/70">{user?.name?.split(' ')[0]}</span> 👋
        </h1>
        <p className="text-white/30 text-xs mt-0.5">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="hidden md:flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white/40 text-sm w-48 hover:border-white/20 transition-colors">
          <Search size={14} />
          <span>Search...</span>
          <kbd className="ml-auto text-[10px] bg-white/10 px-1.5 py-0.5 rounded font-mono">⌘K</kbd>
        </div>

        {/* Socket status */}
        <div
          className={clsx(
            'hidden sm:flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border',
            isSocketConnected
              ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10'
              : 'text-red-400 border-red-500/20 bg-red-500/10'
          )}
          title={isSocketConnected ? 'Real-time connected' : 'Real-time disconnected'}
        >
          {isSocketConnected ? <Wifi size={12} /> : <WifiOff size={12} />}
          <span>{isSocketConnected ? 'Live' : 'Offline'}</span>
        </div>

        {/* Notifications */}
        <button className="relative p-2 rounded-xl bg-white/5 border border-white/10 text-white/50 hover:text-white hover:bg-white/10 transition-all">
          <Bell size={16} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-violet-500 ring-2 ring-[#0d0d14]" />
        </button>

        {/* Avatar */}
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold cursor-pointer hover:scale-105 transition-transform">
          {user?.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
        </div>
      </div>
    </header>
  );
};

export default TopBar;
