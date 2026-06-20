/* eslint-disable react-hooks/set-state-in-effect */
import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  MapPin, Navigation, Package, CheckCircle2, Clock,
  DollarSign, Star, Bike
} from 'lucide-react';
import api from '@/api/axios';
import type { Order } from '@/types';
import clsx from 'clsx';

interface EarningEntry {
  _id: string;
  totalEarnings: number;
  totalDeliveries: number;
}

const DeliveryMap: React.FC = () => {
  const [availableOrders, setAvailableOrders] = useState<Order[]>([]);
  const [myDeliveries, setMyDeliveries] = useState<Order[]>([]);
  const [earnings, setEarnings] = useState<EarningEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);

  const fetchRiderData = useCallback(async () => {
    setLoading(true);
    try {
      const [avail, mine, earn] = await Promise.all([
        api.get<{ data: Order[] }>('/rider/available-orders').catch(() => ({ data: { data: generateMockAvailableOrders() } })),
        api.get<{ data: Order[] }>('/rider/my-deliveries?status=out_for_delivery').catch(() => ({ data: { data: [] as Order[] } })),
        api.get<{ data: EarningEntry[] }>('/rider/earnings').catch(() => ({ data: { data: generateMockEarnings() } })),
      ]);
      setAvailableOrders(avail.data.data);
      setMyDeliveries(mine.data.data);
      setEarnings(earn.data.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchRiderData();
  }, [fetchRiderData]);

  const handleAcceptOrder = async (orderId: string) => {
    setAcceptingId(orderId);
    try {
      await api.post(`/rider/accept/${orderId}`);
      const accepted = availableOrders.find((o) => o._id === orderId);
      if (accepted) {
        setMyDeliveries((prev) => [...prev, { ...accepted, status: 'out_for_delivery' }]);
        setAvailableOrders((prev) => prev.filter((o) => o._id !== orderId));
      }
    } catch {
      // Mock acceptance if API is down
      const accepted = availableOrders.find((o) => o._id === orderId);
      if (accepted) {
        setMyDeliveries((prev) => [...prev, { ...accepted, status: 'out_for_delivery' }]);
        setAvailableOrders((prev) => prev.filter((o) => o._id !== orderId));
      }
    } finally {
      setAcceptingId(null);
    }
  };

  const totalEarned = earnings.reduce((a, e) => a + e.totalEarnings, 0);
  const totalDeliveries = earnings.reduce((a, e) => a + e.totalDeliveries, 0);

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white text-2xl font-bold tracking-tight">Delivery Hub</h2>
          <p className="text-zinc-400 text-xs mt-1">Accept courier jobs, track navigation maps & monitor payouts</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-3.5 py-1.5 font-bold uppercase tracking-wider">
          <Bike size={12} className="animate-pulse" />
          <span>On Patrol</span>
        </div>
      </div>

      {/* Bento Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'This Month', value: `$${totalEarned.toFixed(0)}`, icon: <DollarSign size={16} className="text-white" />, gradient: 'from-emerald-500 to-teal-600', trend: '+14%' },
          { label: 'Total Runs', value: String(totalDeliveries), icon: <Package size={16} className="text-white" />, gradient: 'from-sky-500 to-blue-600', trend: '+8%' },
          { label: 'Active Jobs', value: String(myDeliveries.length), icon: <Navigation size={16} className="text-white" />, gradient: 'from-orange-500 to-red-500', trend: 'Live' },
          { label: 'Courier Rating', value: '4.9★', icon: <Star size={16} className="text-white" />, gradient: 'from-violet-500 to-purple-600', trend: 'Top 5%' },
        ].map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05, duration: 0.3 }}
            className="rounded-2xl bg-white/[0.02] backdrop-blur-xl border border-white/[0.08] p-5 hover:border-white/15 transition-all duration-200"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={clsx('w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-to-br', s.gradient)}>
                {s.icon}
              </div>
              <span className="text-[10px] font-bold text-zinc-500 bg-white/[0.03] px-2 py-0.5 rounded-md border border-white/[0.05]">{s.trend}</span>
            </div>
            <p className="text-white font-extrabold text-2xl tracking-tight">{s.value}</p>
            <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mt-1.5">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Active Navigation HUD Map */}
      {myDeliveries.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-white/[0.02] backdrop-blur-xl border border-white/[0.08] overflow-hidden hover:border-white/15 transition-all"
        >
          <div className="p-4 border-b border-white/[0.05] bg-white/[0.01]">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <h3 className="text-white font-bold text-sm">Active Navigation Radar</h3>
              <span className="ml-auto text-[10px] font-bold text-emerald-400 bg-emerald-400/10 px-2.5 py-0.5 rounded-lg border border-emerald-400/20 uppercase tracking-wider">En Route</span>
            </div>
          </div>
          
          <div className="relative h-56 bg-gradient-to-br from-[#0c0d13] to-[#121420] overflow-hidden">
            {/* HUD Grid overlay */}
            <div className="absolute inset-0 opacity-15" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.1) 1px, transparent 0)', backgroundSize: '16px 16px' }} />
            
            {/* Cyber Radar Circles */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full border border-white/[0.02] pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full border border-white/[0.01] pointer-events-none" />
            
            {/* SVG HUD Map Path */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 224">
              <path
                d="M 80 170 Q 200 90 320 70"
                stroke="url(#routeGlow)"
                strokeWidth="3"
                strokeDasharray="6,4"
                fill="none"
                className="animate-[dash_10s_linear_infinite]"
              />
              <circle cx="80" cy="170" r="7" fill="#FF5A36" className="animate-pulse" />
              <circle cx="320" cy="70" r="7" fill="#10b981" />
              <circle cx="200" cy="115" r="10" fill="#3b82f6" opacity="0.8" />
              <circle cx="200" cy="115" r="18" fill="#3b82f6" opacity="0.15" className="animate-ping" style={{ transformOrigin: '200px 115px' }} />
              
              <defs>
                <linearGradient id="routeGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FF5A36" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>
            </svg>

            {/* Custom Key Indicators */}
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between pointer-events-none">
              <div className="flex items-center gap-2 bg-black/60 backdrop-blur border border-white/[0.05] rounded-xl px-3 py-1.5">
                <MapPin size={11} className="text-[#FF5A36]" />
                <span className="text-zinc-400 text-[10px] font-bold uppercase tracking-wider">Kitchen</span>
              </div>
              <div className="flex items-center gap-2 bg-black/60 backdrop-blur border border-white/[0.05] rounded-xl px-3 py-1.5">
                <CheckCircle2 size={11} className="text-emerald-400" />
                <span className="text-zinc-400 text-[10px] font-bold uppercase tracking-wider">Dropoff</span>
              </div>
            </div>
          </div>

          {/* Map metadata footer */}
          <div className="p-5 grid grid-cols-2 gap-6 bg-white/[0.01] border-t border-white/[0.04]">
            <div>
              <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider">Order ID</p>
              <p className="text-white text-base font-bold mt-1">{myDeliveries[0]?.orderNumber}</p>
            </div>
            <div>
              <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider">Navigation ETA</p>
              <p className="text-white text-base font-bold mt-1 flex items-center gap-1.5">
                <Clock size={14} className="text-zinc-400" /> ~15 mins
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Available pickups */}
      <div>
        <h3 className="text-white font-bold text-sm mb-4 flex items-center gap-2">
          <span>Available Jobs</span>
          <span className="text-xs bg-orange-500/10 border border-orange-500/20 text-[#FF5A36] px-2.5 py-0.5 rounded-lg font-bold">
            {availableOrders.length}
          </span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {loading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="h-28 rounded-2xl bg-white/[0.02] border border-white/[0.08] animate-pulse" />
            ))
          ) : availableOrders.length === 0 ? (
            <div className="col-span-2 py-16 text-center border border-dashed border-white/5 rounded-2xl bg-white/[0.01]">
              <p className="text-zinc-500 text-sm">No jobs in dispatch pool</p>
              <p className="text-zinc-600 text-xs mt-1">New pickups will appear dynamically on dispatch release</p>
            </div>
          ) : (
            availableOrders.map((order, i) => (
              <motion.div
                key={order._id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05, duration: 0.3 }}
                className="flex items-center justify-between p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/15 hover:shadow-xl transition-all duration-200"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-white text-sm font-bold truncate">{order.orderNumber}</p>
                    <span className="text-[9px] font-bold text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded-md border border-blue-500/20 uppercase">Ready</span>
                  </div>
                  <p className="text-zinc-500 text-xs mt-1.5 truncate flex items-center gap-1.5">
                    <MapPin size={12} className="text-zinc-600" />
                    <span className="truncate">{order.deliveryAddress?.street}</span>
                  </p>
                  <p className="text-emerald-400 text-base font-extrabold mt-2">
                    ${order.total?.toFixed(2)}
                    <span className="text-[10px] font-semibold text-zinc-500 ml-1">Est. Payout</span>
                  </p>
                </div>
                
                <button
                  onClick={() => void handleAcceptOrder(order._id)}
                  disabled={acceptingId === order._id}
                  className="ml-4 flex-shrink-0 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-500/10 transition-all disabled:opacity-50"
                >
                  {acceptingId === order._id ? 'Accepting...' : 'Accept Job'}
                </button>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

function generateMockAvailableOrders(): Order[] {
  return Array.from({ length: 4 }, (_, i) => ({
    _id: `avail-${i}`,
    orderNumber: `ORD-MOCK-${i + 1}`,
    status: 'ready_for_pickup' as const,
    total: Math.random() * 40 + 15,
    subtotal: 0, deliveryFee: 3, tax: 1,
    items: [{ name: 'Burger', price: 12, quantity: 2 }],
    restaurant: { _id: 'r1', name: 'Burger Palace' },
    deliveryAddress: { street: `${Math.floor(Math.random() * 999) + 1} Oak Ave`, city: 'New York', postalCode: '10001' },
    paymentMethod: 'card',
    statusHistory: [],
    createdAt: new Date().toISOString(),
  }));
}

function generateMockEarnings(): EarningEntry[] {
  return [
    { _id: '2026-06', totalEarnings: 487.5, totalDeliveries: 42 },
    { _id: '2026-05', totalEarnings: 612.0, totalDeliveries: 58 },
  ];
}

export default DeliveryMap;
