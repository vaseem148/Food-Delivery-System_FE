/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/purity */
import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell
} from 'recharts';
import {
  Store, ArrowUpRight, DollarSign, Clock, MessageSquare, Check,
  RefreshCw, Send, ShieldAlert, Bike, Sparkles, Activity
} from 'lucide-react';
import api from '@/api/axios';
import type { DashboardStats } from '@/types';

// Custom Toast Interface
interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning';
}

interface ChurnClient {
  id: string;
  name: string;
  value: number;
  drop: number;
  risk: number;
  status: 'critical' | 'high' | 'medium';
  offerSent: boolean;
}

interface ActiveOrder {
  id: string;
  restaurant: string;
  items: number;
  prepProgress: number;
  status: 'cooking' | 'transit' | 'confirmed';
  eta: string;
  distance: number;
}

const BentoAnalytics: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Custom states for Luxury Dashboard features
  const [currency, setCurrency] = useState<'USD' | 'INR'>('USD');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [orderFilter, setOrderFilter] = useState<'all' | 'cooking' | 'transit'>('all');
  
  // Simulated dynamic values
  const [activeRuns, setActiveRuns] = useState(24);
  const [liveVolumeChange, setLiveVolumeChange] = useState(14.2);
  const [recentEvents, setRecentEvents] = useState<string[]>([
    "Order #2041 accepted by Green Salad Co",
    "Rider #402 dispatched to Burger Club",
    "Order #2038 delivered to TechCorp HQ"
  ]);

  // AI Churn Clients state
  const [churnClients, setChurnClients] = useState<ChurnClient[]>([
    { id: '1', name: 'CorpBites Inc', value: 2400, drop: 68, risk: 94, status: 'critical', offerSent: false },
    { id: '2', name: 'Jessica Miller', value: 420, drop: 45, risk: 76, status: 'high', offerSent: false },
    { id: '3', name: 'TechFlow HQ', value: 1850, drop: 30, risk: 62, status: 'medium', offerSent: false },
  ]);

  // Active Orders state
  const [activeOrders, setActiveOrders] = useState<ActiveOrder[]>([
    { id: '2041', restaurant: 'Green Salad Co', items: 2, prepProgress: 65, status: 'cooking', eta: '12m', distance: 1.8 },
    { id: '2039', restaurant: 'Burger Club', items: 1, prepProgress: 90, status: 'transit', eta: '4m', distance: 0.6 },
    { id: '2042', restaurant: 'Pizza Express', items: 3, prepProgress: 15, status: 'confirmed', eta: '28m', distance: 4.2 },
    { id: '2043', restaurant: 'Wok Station', items: 2, prepProgress: 40, status: 'cooking', eta: '18m', distance: 2.5 }
  ]);

  // Toast handler
  const triggerToast = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Trigger Smart Offer Churn mitigation
  const handleTriggerOffer = (clientId: string, clientName: string) => {
    setChurnClients(prev => prev.map(c => c.id === clientId ? { ...c, offerSent: true } : c));
    triggerToast(`Sent custom 20% retention voucher to ${clientName}!`, 'success');
  };

  // Simulating Live Drift of Active Orders & Metrics
  useEffect(() => {
    const interval = setInterval(() => {
      // Drift active runs slightly
      setActiveRuns(prev => {
        const drift = Math.random() > 0.5 ? 1 : -1;
        const next = prev + drift;
        return next > 30 ? 29 : next < 15 ? 16 : next;
      });

      // Drift live order rate
      setLiveVolumeChange(prev => {
        const drift = (Math.random() - 0.5) * 0.6;
        return parseFloat((prev + drift).toFixed(1));
      });

      // Update active order prep progress
      setActiveOrders(prev => prev.map(order => {
        if (order.status === 'cooking' || order.status === 'confirmed') {
          const nextPrep = order.prepProgress + Math.floor(Math.random() * 8) + 2;
          if (nextPrep >= 100) {
            return {
              ...order,
              prepProgress: 100,
              status: 'transit',
              eta: '8m'
            };
          }
          return { ...order, prepProgress: nextPrep };
        }
        return order;
      }));

      // Add a simulated live activity event occasionally
      if (Math.random() > 0.6) {
        const restNames = ['Green Salad Co', 'Burger Club', 'Pizza Express', 'Wok Station', 'Sushi Palace'];
        const randomRest = restNames[Math.floor(Math.random() * restNames.length)];
        const orderId = Math.floor(Math.random() * 100) + 2040;
        const newEvent = `Order #${orderId} prep level increased at ${randomRest}`;
        setRecentEvents(prev => [newEvent, prev[0], prev[1]].slice(0, 3));
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const loadData = useCallback(() => {
    setIsRefreshing(true);
    api.get<{ data: DashboardStats }>('/admin/dashboard')
      .then((res) => {
        setStats(res.data.data);
        triggerToast("Dashboard stats synchronized with API.", "info");
      })
      .catch(() => {
        // Build beautiful rich mock statistics on API failure
        setStats({
          stats: { totalUsers: 1484, totalOrders: 9842, totalRestaurants: 78, activeRiders: 36 },
          revenueData: [
            { _id: '09:00', revenue: 1200, orders: 42 },
            { _id: '10:00', revenue: 1800, orders: 55 },
            { _id: '11:00', revenue: 2100, orders: 60 },
            { _id: '12:00', revenue: 3800, orders: 98 },
            { _id: '13:00', revenue: 4100, orders: 110 },
            { _id: '14:00', revenue: 3200, orders: 85 },
            { _id: '15:00', revenue: 2400, orders: 70 },
            { _id: '16:00', revenue: 2900, orders: 75 },
            { _id: '17:00', revenue: 3600, orders: 90 },
            { _id: '18:00', revenue: 4800, orders: 130 },
            { _id: '19:00', revenue: 5900, orders: 154 },
            { _id: '20:00', revenue: 6400, orders: 180 },
            { _id: '21:00', revenue: 4900, orders: 120 },
            { _id: '22:00', revenue: 3200, orders: 80 },
          ],
          ordersByStatus: [
            { _id: 'pending', count: 18 },
            { _id: 'preparing', count: 28 },
            { _id: 'out_for_delivery', count: 14 },
            { _id: 'delivered', count: 412 },
            { _id: 'cancelled', count: 6 },
          ],
          usersByRole: [
            { _id: 'customer', count: 1380 },
            { _id: 'restaurant_owner', count: 78 },
            { _id: 'rider', count: 45 },
            { _id: 'admin', count: 4 },
          ],
        });
      })
      .finally(() => {
        setLoading(false);
        setTimeout(() => setIsRefreshing(false), 800);
      });
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-96">
      <div className="w-10 h-10 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mb-4" />
      <p className="text-zinc-400 text-sm tracking-wide">Syncing telemetry logs...</p>
    </div>
  );

  // Conversion calculations for Toggle
  const exchangeRate = 83.5;
  const formatCurrency = (usdVal: number) => {
    if (currency === 'INR') {
      return (usdVal * exchangeRate).toLocaleString('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
      });
    }
    return usdVal.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    });
  };

  // Row 1 metrics calculation
  const totalRevenueUSD = stats!.revenueData.reduce((acc, curr) => acc + curr.revenue, 0);

  // Filtered orders for Tile 4
  const filteredOrders = activeOrders.filter(order => {
    if (orderFilter === 'all') return true;
    return order.status === orderFilter;
  });

  return (
    <div className="space-y-6 select-none relative pb-12">
      
      {/* Absolute Toast Container */}
      <div className="fixed top-6 right-6 z-50 flex flex-col gap-3 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, transition: { duration: 0.2 } }}
              className="pointer-events-auto flex items-center gap-3 bg-zinc-900/90 backdrop-blur-2xl border border-white/[0.1] shadow-2xl rounded-xl py-3 px-4 min-w-[280px]"
            >
              <div className="w-2 h-2 rounded-full bg-[#FF5A36] animate-pulse" />
              <div className="flex-1 text-sm text-zinc-100 font-medium">{toast.message}</div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
            <h1 className="text-white text-2xl font-bold tracking-tight">AI CRM Command Center</h1>
          </div>
          <p className="text-zinc-400 text-xs mt-1 font-medium">Predictive Operations, Rider Dispatch & Customer Intelligence</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Currency Toggle */}
          <div className="flex bg-white/[0.03] border border-white/[0.08] p-1 rounded-xl">
            <button
              onClick={() => { setCurrency('USD'); triggerToast("Switched currency view to USD ($)", "info"); }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold tracking-wider transition-all ${
                currency === 'USD' ? 'bg-[#FF5A36] text-white' : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              USD ($)
            </button>
            <button
              onClick={() => { setCurrency('INR'); triggerToast("Switched currency view to INR (₹)", "info"); }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold tracking-wider transition-all ${
                currency === 'INR' ? 'bg-[#FF5A36] text-white' : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              INR (₹)
            </button>
          </div>

          {/* Sync Trigger */}
          <button
            onClick={loadData}
            disabled={isRefreshing}
            className="flex items-center justify-center p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] hover:border-white/20 text-zinc-400 hover:text-white transition-all disabled:opacity-50"
          >
            <RefreshCw size={16} className={isRefreshing ? 'animate-spin text-[#FF5A36]' : ''} />
          </button>
        </div>
      </div>

      {/* 12-COLUMN BENTO GRID */}
      <div className="grid grid-cols-12 gap-6">

        {/* --- ROW 1 --- */}

        {/* Tile 1: Live Order Hub (Span 4) */}
        <div className="col-span-12 lg:col-span-4 relative overflow-hidden rounded-2xl bg-white/[0.02] backdrop-blur-xl border border-white/[0.08] p-6 transition-all duration-300 hover:scale-[1.01] hover:border-white/15 hover:shadow-2xl group cursor-pointer">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/[0.01] to-transparent pointer-events-none" />
          
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <p className="text-zinc-400 text-xs font-semibold tracking-widest uppercase">Live Order Hub</p>
            </div>
            <Activity className="text-emerald-500 w-4 h-4" />
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-white text-5xl font-extrabold tracking-tighter">
                  {activeRuns}
                </span>
                <span className="text-emerald-400 text-xs font-semibold flex items-center">
                  <ArrowUpRight size={14} /> {liveVolumeChange}%
                </span>
              </div>
              <p className="text-zinc-500 text-[11px] mt-1 uppercase font-semibold tracking-wider">Active deliveries in-flight</p>
            </div>

            <div className="pt-4 border-t border-white/[0.05] grid grid-cols-2 gap-4">
              <div>
                <p className="text-zinc-400 text-xs">Pending Dispatch</p>
                <p className="text-white text-lg font-bold mt-0.5">4</p>
              </div>
              <div>
                <p className="text-zinc-400 text-xs">Hold Threshold</p>
                <p className="text-white text-lg font-bold mt-0.5">8.4m</p>
              </div>
            </div>

            {/* Micro Live Ticker */}
            <div className="mt-4 bg-black/20 rounded-xl p-3 border border-white/[0.03]">
              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1.5">Dispatch Stream</p>
              <div className="space-y-1.5">
                {recentEvents.map((evt, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 text-zinc-400 text-[11px] truncate">
                    <div className="w-1 h-1 rounded-full bg-emerald-400" />
                    <span className="truncate">{evt}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tile 2: Revenue Performance (Span 4) */}
        <div className="col-span-12 lg:col-span-4 relative overflow-hidden rounded-2xl bg-white/[0.02] backdrop-blur-xl border border-white/[0.08] p-6 transition-all duration-300 hover:scale-[1.01] hover:border-white/15 hover:shadow-2xl group cursor-pointer">
          <div className="absolute inset-0 bg-gradient-to-br from-[#FF5A36]/[0.01] to-transparent pointer-events-none" />
          
          <div className="flex items-center justify-between mb-4">
            <p className="text-zinc-400 text-xs font-semibold tracking-widest uppercase">Revenue Performance</p>
            <DollarSign className="text-[#FF5A36] w-4 h-4" />
          </div>

          <div className="space-y-3">
            <div>
              <p className="text-white text-4xl font-extrabold tracking-tighter">
                {formatCurrency(totalRevenueUSD)}
              </p>
              <div className="flex items-center gap-1.5 mt-1 text-emerald-400 text-xs font-semibold">
                <ArrowUpRight size={14} />
                <span>+8.2% vs yesterday</span>
              </div>
            </div>

            {/* Sparkline chart */}
            <div className="h-[95px] w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats!.revenueData} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
                  <defs>
                    <linearGradient id="areaColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FF5A36" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="#FF5A36" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(20, 20, 25, 0.95)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '10px',
                      fontSize: '11px',
                      color: '#fff'
                    }}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter={(value: any) => [formatCurrency(Number(value)), 'Revenue']}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#FF5A36"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#areaColor)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Tile 3: Fleet Status (Span 4) */}
        <div className="col-span-12 lg:col-span-4 relative overflow-hidden rounded-2xl bg-white/[0.02] backdrop-blur-xl border border-white/[0.08] p-6 transition-all duration-300 hover:scale-[1.01] hover:border-white/15 hover:shadow-2xl group cursor-pointer">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/[0.01] to-transparent pointer-events-none" />
          
          <div className="flex items-center justify-between mb-4">
            <p className="text-zinc-400 text-xs font-semibold tracking-widest uppercase">Fleet Utilization</p>
            <Bike className="text-blue-400 w-4 h-4" />
          </div>

          <div className="flex items-center gap-6">
            {/* Circular Progress Ring */}
            <div className="relative flex items-center justify-center flex-shrink-0">
              <svg className="w-24 h-24 transform -rotate-90">
                <circle cx="48" cy="48" r="40" stroke="rgba(255,255,255,0.03)" strokeWidth="6" fill="transparent" />
                <circle cx="48" cy="48" r="40" stroke="url(#blueGrad)" strokeWidth="6" fill="transparent"
                  strokeDasharray={251.2}
                  strokeDashoffset={251.2 * (1 - 0.78)}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out"
                />
                <defs>
                  <linearGradient id="blueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#60a5fa" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-white text-xl font-extrabold">78%</span>
                <span className="text-zinc-500 text-[9px] uppercase font-bold">Active</span>
              </div>
            </div>

            <div className="flex-1 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400 font-medium">Active Riders</span>
                <span className="text-white font-bold">{stats!.stats.activeRiders}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400 font-medium">Idle Riders</span>
                <span className="text-white font-bold">9</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400 font-medium">Avg Trip Speed</span>
                <span className="text-white font-bold">22.4 km/h</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400 font-medium">Rider Rating</span>
                <span className="text-emerald-400 font-bold">4.8★</span>
              </div>
            </div>
          </div>
        </div>

        {/* --- ROW 2 --- */}

        {/* Tile 4: Live Operations Heatmap & Delivery Queue (Span 7) */}
        <div className="col-span-12 lg:col-span-7 relative overflow-hidden rounded-2xl bg-white/[0.02] backdrop-blur-xl border border-white/[0.08] p-6 transition-all duration-300 hover:scale-[1.01] hover:border-white/15 hover:shadow-2xl group cursor-pointer">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-zinc-400 text-xs font-semibold tracking-widest uppercase">Live Dispatch Queue</p>
              <p className="text-zinc-500 text-[11px] mt-0.5">Real-time status of orders in kitchen & transit</p>
            </div>

            {/* Filter buttons */}
            <div className="flex bg-white/[0.02] border border-white/[0.06] p-0.5 rounded-lg text-xs self-start sm:self-center">
              <button
                onClick={() => setOrderFilter('all')}
                className={`px-2.5 py-1 rounded-md transition-all ${orderFilter === 'all' ? 'bg-white/10 text-white font-medium' : 'text-zinc-400'}`}
              >
                All Runs
              </button>
              <button
                onClick={() => setOrderFilter('cooking')}
                className={`px-2.5 py-1 rounded-md transition-all ${orderFilter === 'cooking' ? 'bg-white/10 text-white font-medium' : 'text-zinc-400'}`}
              >
                In Kitchen
              </button>
              <button
                onClick={() => setOrderFilter('transit')}
                className={`px-2.5 py-1 rounded-md transition-all ${orderFilter === 'transit' ? 'bg-white/10 text-white font-medium' : 'text-zinc-400'}`}
              >
                Transit
              </button>
            </div>
          </div>

          <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
            <AnimatePresence mode="popLayout">
              {filteredOrders.map((order) => (
                <motion.div
                  key={order.id}
                  layoutId={`order-${order.id}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white/[0.02] border border-white/[0.05] hover:border-white/[0.1] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-200"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      order.status === 'cooking' ? 'bg-[#FF5A36]/10 text-[#FF5A36]' :
                      order.status === 'transit' ? 'bg-emerald-500/10 text-emerald-400' :
                      'bg-blue-500/10 text-blue-400'
                    }`}>
                      {order.status === 'transit' ? <Bike size={16} /> : <Clock size={16} />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-white text-sm font-bold">#{order.id}</span>
                        <span className="text-zinc-500 text-[10px] uppercase tracking-wider font-semibold">{order.restaurant}</span>
                      </div>
                      <p className="text-zinc-400 text-xs mt-0.5">{order.items} Items • {order.distance} km away</p>
                    </div>
                  </div>

                  {/* Progress Indicators */}
                  <div className="flex-1 max-w-[180px]">
                    <div className="flex justify-between text-[10px] text-zinc-500 mb-1">
                      <span>Prep Stage</span>
                      <span className="font-semibold">{order.prepProgress}%</span>
                    </div>
                    <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-1000 ${
                          order.status === 'transit' ? 'bg-emerald-500' : 'bg-[#FF5A36]'
                        }`}
                        style={{ width: `${order.prepProgress}%` }}
                      />
                    </div>
                  </div>

                  {/* Right side Controls */}
                  <div className="flex items-center justify-between sm:justify-end gap-4 min-w-[120px]">
                    <div className="text-right">
                      <p className="text-white text-xs font-bold">{order.eta}</p>
                      <p className="text-zinc-500 text-[9px] uppercase font-bold tracking-wider">Estimated ETA</p>
                    </div>
                    <button
                      onClick={() => triggerToast(`Pinging rider assigned to Order #${order.id}...`, 'info')}
                      className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] hover:bg-white/10 hover:border-white/20 text-zinc-300 text-xs font-medium transition-all"
                    >
                      Ping
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Tile 5: AI Churn Predictor & Customer Retention (Span 5) */}
        <div className="col-span-12 lg:col-span-5 relative overflow-hidden rounded-2xl bg-white/[0.02] backdrop-blur-xl border border-white/[0.08] p-6 transition-all duration-300 hover:scale-[1.01] hover:border-white/15 hover:shadow-2xl group cursor-pointer">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/[0.01] to-transparent pointer-events-none" />
          
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-zinc-400 text-xs font-semibold tracking-widest uppercase flex items-center gap-1.5">
                <Sparkles size={12} className="text-purple-400 animate-pulse" />
                AI Churn Predictor
              </p>
              <p className="text-zinc-500 text-[11px] mt-0.5">High-value clients with dropped frequency</p>
            </div>
            <ShieldAlert className="text-purple-400 w-4 h-4" />
          </div>

          <div className="space-y-4">
            {churnClients.map((client) => (
              <div key={client.id} className="flex items-center justify-between bg-white/[0.01] border border-white/[0.04] p-3 rounded-xl">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-white text-sm font-semibold">{client.name}</p>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider ${
                      client.status === 'critical' ? 'bg-red-500/10 text-red-400' :
                      client.status === 'high' ? 'bg-orange-500/10 text-orange-400' :
                      'bg-yellow-500/10 text-yellow-400'
                    }`}>
                      {client.risk}% Risk
                    </span>
                  </div>
                  <p className="text-zinc-500 text-[11px] mt-1">
                    Value: <span className="text-zinc-300 font-semibold">${client.value}/mo</span> • Freq: <span className="text-red-400 font-semibold">-{client.drop}% drop</span>
                  </p>
                </div>

                {/* Offer Action Button */}
                <button
                  onClick={() => handleTriggerOffer(client.id, client.name)}
                  disabled={client.offerSent}
                  className={`flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    client.offerSent
                      ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 cursor-not-allowed'
                      : 'bg-white/[0.04] border border-white/[0.08] hover:bg-white/10 hover:border-white/20 text-zinc-100 hover:text-white'
                  }`}
                >
                  {client.offerSent ? (
                    <>
                      <Check size={12} />
                      <span>Sent</span>
                    </>
                  ) : (
                    <>
                      <Send size={12} />
                      <span>Retain</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* --- ROW 3 --- */}

        {/* Tile 6: Top Performing Kitchens / Hot Zones (Span 4) */}
        <div className="col-span-12 lg:col-span-4 relative overflow-hidden rounded-2xl bg-white/[0.02] backdrop-blur-xl border border-white/[0.08] p-6 transition-all duration-300 hover:scale-[1.01] hover:border-white/15 hover:shadow-2xl group cursor-pointer">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-zinc-400 text-xs font-semibold tracking-widest uppercase">Merchant Hot Zones</p>
              <p className="text-zinc-500 text-[11px] mt-0.5">Top performing kitchens & surge multipliers</p>
            </div>
            <Store className="text-zinc-400 w-4 h-4" />
          </div>

          <div className="space-y-4">
            {[
              { name: 'Pizza Express', orders: 432, surge: '9.8x', rating: 4.9, active: true },
              { name: 'Burger Club', orders: 381, surge: '8.4x', rating: 4.8, active: true },
              { name: 'Wok Station', orders: 310, surge: '7.2x', rating: 4.6, active: true },
              { name: 'Green Salad Co', orders: 219, surge: '4.8x', rating: 4.7, active: false }
            ].map((merchant, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-white/5 flex items-center justify-center font-bold text-xs text-zinc-400">
                    {idx + 1}
                  </div>
                  <div>
                    <p className="text-white text-sm font-semibold">{merchant.name}</p>
                    <p className="text-zinc-500 text-xs mt-0.5">{merchant.orders} Completed • {merchant.rating}★</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-extrabold bg-[#FF5A36]/10 border border-[#FF5A36]/20 text-[#FF5A36] px-2 py-0.5 rounded-lg">
                    {merchant.surge}
                  </span>
                  <span className={`w-1.5 h-1.5 rounded-full ${merchant.active ? 'bg-emerald-500' : 'bg-zinc-600'}`} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tile 7: Customer Sentiment & Ticket Flow (Span 8) */}
        <div className="col-span-12 lg:col-span-8 relative overflow-hidden rounded-2xl bg-white/[0.02] backdrop-blur-xl border border-white/[0.08] p-6 transition-all duration-300 hover:scale-[1.01] hover:border-white/15 hover:shadow-2xl group cursor-pointer">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-zinc-400 text-xs font-semibold tracking-widest uppercase">Support Sentiment & Classifier</p>
              <p className="text-zinc-500 text-[11px] mt-0.5">Real-time AI classified conversations & ticketing trends</p>
            </div>
            <MessageSquare className="text-zinc-400 w-4 h-4" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Sentiment Breakdown */}
            <div className="md:col-span-4 flex flex-col justify-center space-y-4 pr-0 md:pr-4 border-b md:border-b-0 md:border-r border-white/[0.06] pb-6 md:pb-0">
              <p className="text-zinc-400 text-xs uppercase tracking-wider font-bold">Sentiment Matrix</p>
              
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-emerald-400 font-medium">Positive Response</span>
                    <span className="text-white font-bold">64%</span>
                  </div>
                  <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: '64%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-zinc-400 font-medium">Neutral Response</span>
                    <span className="text-white font-bold">22%</span>
                  </div>
                  <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-zinc-400 rounded-full" style={{ width: '22%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-red-400 font-medium">Negative Response</span>
                    <span className="text-white font-bold">14%</span>
                  </div>
                  <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-[#FF5A36] rounded-full" style={{ width: '14%' }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Support Ticket bar chart */}
            <div className="md:col-span-8 flex flex-col">
              <p className="text-zinc-400 text-xs uppercase tracking-wider font-bold mb-4">Topic Classifier</p>
              <div className="h-[140px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[
                      { name: 'Late Delivery', count: 42, color: '#FF5A36' },
                      { name: 'Cold Food', count: 24, color: '#3b82f6' },
                      { name: 'Wrong Item', count: 28, color: '#a855f7' },
                      { name: 'Missing Item', count: 18, color: '#10b981' },
                      { name: 'App Glitch', count: 12, color: '#eab308' },
                    ]}
                    margin={{ top: 5, right: 5, left: -20, bottom: 5 }}
                  >
                    <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: 'rgba(20, 20, 25, 0.95)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '10px',
                        fontSize: '11px',
                        color: '#fff'
                      }}
                    />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {[
                        { count: 42, color: '#FF5A36' },
                        { count: 24, color: '#3b82f6' },
                        { count: 28, color: '#8b5cf6' },
                        { count: 18, color: '#10b981' },
                        { count: 12, color: '#eab308' },
                      ].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default BentoAnalytics;
