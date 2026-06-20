import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import type { UserRole } from '@/types';
import {
  LayoutDashboard, Users, Store, ShoppingBag, TrendingUp, Settings,
  ClipboardList, UtensilsCrossed, BarChart3, Wallet,
  MapPin, Bike, History,
  Search, Heart, Package, UserCircle,
  ChevronRight, LogOut, Zap, Receipt,
} from 'lucide-react';
import clsx from 'clsx';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  badge?: number;
}

const NAV_CONFIG: Record<UserRole, NavItem[]> = {
  admin: [
    { label: 'Overview', path: '/dashboard', icon: <LayoutDashboard size={18} /> },
    { label: 'Users', path: '/dashboard/users', icon: <Users size={18} /> },
    { label: 'Restaurants', path: '/dashboard/restaurants', icon: <Store size={18} /> },
    { label: 'Orders', path: '/dashboard/orders', icon: <ShoppingBag size={18} /> },
    { label: 'Revenue', path: '/dashboard/revenue', icon: <TrendingUp size={18} /> },
    { label: 'Settings', path: '/dashboard/settings', icon: <Settings size={18} /> },
  ],
  restaurant_owner: [
    { label: 'Live Orders', path: '/dashboard', icon: <ClipboardList size={18} /> },
    { label: 'Menu Manager', path: '/dashboard/menu', icon: <UtensilsCrossed size={18} /> },
    { label: 'Analytics', path: '/dashboard/analytics', icon: <BarChart3 size={18} /> },
    { label: 'Payouts', path: '/dashboard/payouts', icon: <Wallet size={18} /> },
    { label: 'Settings', path: '/dashboard/settings', icon: <Settings size={18} /> },
  ],
  rider: [
    { label: 'Active Delivery', path: '/dashboard', icon: <Bike size={18} /> },
    { label: 'Delivery Map', path: '/dashboard/map', icon: <MapPin size={18} /> },
    { label: 'Earnings', path: '/dashboard/earnings', icon: <Wallet size={18} /> },
    { label: 'History', path: '/dashboard/history', icon: <History size={18} /> },
    { label: 'Settings', path: '/dashboard/settings', icon: <Settings size={18} /> },
  ],
  customer: [
    { label: 'Browse Food', path: '/dashboard', icon: <Search size={18} /> },
    { label: 'My Orders', path: '/dashboard/orders', icon: <Package size={18} /> },
    { label: 'Favourites', path: '/dashboard/favourites', icon: <Heart size={18} /> },
    { label: 'Receipts', path: '/dashboard/receipts', icon: <Receipt size={18} /> },
    { label: 'Profile', path: '/dashboard/profile', icon: <UserCircle size={18} /> },
  ],
};

const ROLE_META: Record<UserRole, { label: string; color: string; gradient: string }> = {
  admin: { label: 'Master Admin', color: 'text-violet-400', gradient: 'from-violet-500 to-purple-600' },
  restaurant_owner: { label: 'Restaurant', color: 'text-orange-400', gradient: 'from-orange-500 to-red-600' },
  rider: { label: 'Rider', color: 'text-emerald-400', gradient: 'from-emerald-500 to-teal-600' },
  customer: { label: 'Customer', color: 'text-sky-400', gradient: 'from-sky-500 to-blue-600' },
};

interface SidebarProps {
  isCollapsed?: boolean;
  onToggle?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isCollapsed = false, onToggle }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const navItems = NAV_CONFIG[user.role];
  const roleMeta = ROLE_META[user.role];
  const initials = user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <aside
      className={clsx(
        'relative flex flex-col h-full transition-all duration-300 ease-in-out',
        'bg-[#0d0d14] border-r border-white/5',
        isCollapsed ? 'w-[72px]' : 'w-[260px]'
      )}
    >
      {/* Logo + Brand */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/5">
        <div className={clsx('flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-to-br', roleMeta.gradient)}>
          <Zap size={18} className="text-white" />
        </div>
        {!isCollapsed && (
          <div className="overflow-hidden">
            <p className="text-white font-bold text-sm leading-none tracking-tight">FoodCRM</p>
            <p className={clsx('text-xs font-medium mt-0.5', roleMeta.color)}>{roleMeta.label}</p>
          </div>
        )}
        <button
          onClick={onToggle}
          className="ml-auto p-1 rounded-md text-white/30 hover:text-white/70 hover:bg-white/5 transition-colors"
          aria-label="Toggle sidebar"
        >
          <ChevronRight size={14} className={clsx('transition-transform', isCollapsed ? '' : 'rotate-180')} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {!isCollapsed && (
          <p className="text-[10px] font-semibold uppercase tracking-widest text-white/20 px-2 mb-3">
            Navigation
          </p>
        )}
        {navItems.map((item) => {
          const isActive = location.pathname === item.path ||
            (item.path !== '/dashboard' && location.pathname.startsWith(item.path));

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/dashboard'}
              className={clsx(
                'group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                isActive
                  ? `bg-gradient-to-r ${roleMeta.gradient} text-white shadow-lg`
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              )}
            >
              <span className={clsx('flex-shrink-0 transition-transform group-hover:scale-110', isActive ? 'text-white' : '')}>
                {item.icon}
              </span>
              {!isCollapsed && (
                <span className="truncate">{item.label}</span>
              )}
              {!isCollapsed && item.badge && (
                <span className="ml-auto bg-white/20 text-white text-[10px] font-bold rounded-full px-1.5 py-0.5 min-w-[18px] text-center">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User Card + Logout */}
      <div className="p-3 border-t border-white/5 space-y-1">
        {!isCollapsed && (
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/5">
            <div className={clsx('w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white bg-gradient-to-br flex-shrink-0', roleMeta.gradient)}>
              {initials}
            </div>
            <div className="overflow-hidden flex-1 min-w-0">
              <p className="text-white text-sm font-semibold truncate leading-none">{user.name}</p>
              <p className="text-white/40 text-xs truncate mt-0.5">{user.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={logout}
          className={clsx(
            'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium',
            'text-red-400/70 hover:text-red-400 hover:bg-red-500/10 transition-all'
          )}
        >
          <LogOut size={18} className="flex-shrink-0" />
          {!isCollapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
