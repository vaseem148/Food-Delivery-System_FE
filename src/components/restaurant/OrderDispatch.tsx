/* eslint-disable react-hooks/set-state-in-effect */
import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, CheckCircle2, ChefHat, Package, AlertCircle, RefreshCw } from 'lucide-react';
import api from '@/api/axios';
import type { Order, OrderStatus } from '@/types';
import clsx from 'clsx';

const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; bg: string; icon: React.ReactNode; glowColor: string }> = {
  pending: { label: 'New', color: 'text-amber-400', bg: 'bg-amber-400/10 border-amber-400/20', glowColor: 'bg-amber-400', icon: <AlertCircle size={12} /> },
  confirmed: { label: 'Confirmed', color: 'text-blue-400', bg: 'bg-blue-400/10 border-blue-400/20', glowColor: 'bg-blue-400', icon: <CheckCircle2 size={12} /> },
  preparing: { label: 'Preparing', color: 'text-purple-400', bg: 'bg-purple-400/10 border-purple-400/20', glowColor: 'bg-purple-400', icon: <ChefHat size={12} /> },
  ready_for_pickup: { label: 'Ready', color: 'text-orange-400', bg: 'bg-orange-400/10 border-orange-400/20', glowColor: 'bg-orange-400', icon: <Package size={12} /> },
  out_for_delivery: { label: 'Delivering', color: 'text-cyan-400', bg: 'bg-cyan-400/10 border-cyan-400/20', glowColor: 'bg-cyan-400', icon: <Package size={12} /> },
  delivered: { label: 'Delivered', color: 'text-emerald-400', bg: 'bg-emerald-400/10 border-emerald-400/20', glowColor: 'bg-emerald-500', icon: <CheckCircle2 size={12} /> },
  cancelled: { label: 'Cancelled', color: 'text-red-400', bg: 'bg-red-400/10 border-red-400/20', glowColor: 'bg-red-400', icon: <AlertCircle size={12} /> },
};

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: 'confirmed',
  confirmed: 'preparing',
  preparing: 'ready_for_pickup',
};

const OrderDispatch: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<OrderStatus | 'all'>('all');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<{ data: Order[] }>('/restaurant/orders');
      setOrders(res.data.data);
    } catch {
      setOrders(generateMockOrders());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const handleStatusAdvance = async (order: Order) => {
    const nextStatus = NEXT_STATUS[order.status];
    if (!nextStatus) return;
    setUpdatingId(order._id);
    try {
      await api.patch(`/restaurant/orders/${order._id}/status`, { status: nextStatus });
      setOrders((prev) => prev.map((o) => o._id === order._id ? { ...o, status: nextStatus } : o));
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = activeFilter === 'all' ? orders : orders.filter((o) => o.status === activeFilter);
  const filterTabs: (OrderStatus | 'all')[] = ['all', 'pending', 'confirmed', 'preparing', 'ready_for_pickup'];

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white text-2xl font-bold tracking-tight">Live Order Board</h2>
          <p className="text-zinc-400 text-xs mt-1">Accept, track and dispatch incoming customer orders</p>
        </div>
        <button
          onClick={() => void fetchOrders()}
          className="flex items-center gap-2 text-xs text-zinc-400 hover:text-white bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.08] rounded-xl px-4 py-2.5 transition-all"
        >
          <RefreshCw size={12} className={clsx(loading && 'animate-spin')} />
          <span>Refresh telemetry</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        {filterTabs.map((f) => (
          <button
            key={f}
            onClick={() => setActiveFilter(f)}
            className={clsx(
              'px-3.5 py-2 rounded-xl text-xs font-semibold capitalize border transition-all duration-200',
              activeFilter === f
                ? 'bg-[#FF5A36]/10 text-[#FF5A36] border-[#FF5A36]/30 shadow-[0_0_15px_rgba(255,90,54,0.1)]'
                : 'text-zinc-400 border-white/[0.06] bg-white/[0.01] hover:border-white/20 hover:text-zinc-200'
            )}
          >
            {f === 'all'
              ? `All runs (${orders.length})`
              : `${f.replace(/_/g, ' ')} (${orders.filter(o => o.status === f).length})`}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-56 rounded-2xl bg-white/[0.02] border border-white/[0.08] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((order, i) => {
              const statusCfg = STATUS_CONFIG[order.status];
              const nextStatus = NEXT_STATUS[order.status];
              return (
                <motion.div
                  key={order._id}
                  layoutId={`dispatch-${order._id}`}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.03, duration: 0.3 }}
                  className="rounded-2xl bg-white/[0.02] backdrop-blur-xl border border-white/[0.08] p-5 hover:border-white/15 hover:shadow-2xl hover:shadow-orange-500/[0.02] flex flex-col justify-between transition-all duration-200 group"
                >
                  <div>
                    {/* Card Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <p className="text-white font-bold text-base tracking-tight">{order.orderNumber}</p>
                        <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider mt-1.5 flex items-center gap-1.5">
                          <Clock size={11} className="text-zinc-600" />
                          {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      
                      {/* Status pill with glow dot */}
                      <span className={clsx('flex items-center gap-2 px-2.5 py-1 rounded-xl text-xs font-bold border', statusCfg.color, statusCfg.bg)}>
                        <span className={clsx('w-1.5 h-1.5 rounded-full animate-pulse', statusCfg.glowColor)} />
                        {statusCfg.label}
                      </span>
                    </div>

                    {/* Items List */}
                    <div className="space-y-2 mb-5 py-2.5 border-t border-b border-white/[0.04]">
                      {order.items.slice(0, 3).map((item, idx) => (
                        <div key={idx} className="flex justify-between text-xs font-medium">
                          <span className="text-zinc-400">{item.quantity}× {item.name}</span>
                          <span className="text-zinc-500">${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                      {order.items.length > 3 && (
                        <p className="text-zinc-600 text-[11px] font-bold uppercase tracking-wider mt-1">+{order.items.length - 3} more items</p>
                      )}
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="flex items-center justify-between pt-2">
                    <div>
                      <p className="text-white font-extrabold text-lg">${order.total?.toFixed(2)}</p>
                      <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider mt-0.5">{order.items.length} item{order.items.length !== 1 ? 's' : ''}</p>
                    </div>

                    {/* Next Action trigger */}
                    {nextStatus ? (
                      <button
                        onClick={() => void handleStatusAdvance(order)}
                        disabled={updatingId === order._id}
                        className="text-xs font-bold px-4 py-2 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/20 hover:border-orange-500/30 transition-all duration-200 disabled:opacity-50"
                      >
                        {updatingId === order._id ? 'Updating...' : `→ ${nextStatus.replace(/_/g, ' ')}`}
                      </button>
                    ) : (
                      <span className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1">
                        <CheckCircle2 size={12} /> Dispatched
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
          
          {filtered.length === 0 && (
            <div className="col-span-full py-20 text-center border border-dashed border-white/5 rounded-2xl bg-white/[0.01] flex flex-col items-center justify-center">
              <div className="w-12 h-12 rounded-xl bg-white/[0.04] flex items-center justify-center mb-4 text-zinc-600">
                <Package size={22} />
              </div>
              <p className="text-zinc-400 font-bold text-sm">No Active Runs</p>
              <p className="text-zinc-600 text-xs mt-1">Orders in this state will populate here dynamically</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

function generateMockOrders(): Order[] {
  const statuses: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'ready_for_pickup'];
  return Array.from({ length: 6 }, (_, i) => ({
    _id: `mock-${i}`,
    orderNumber: `ORD-${Date.now()}-${i.toString().padStart(3, '0')}`,
    status: statuses[i % statuses.length],
    total: Math.random() * 50 + 15,
    subtotal: Math.random() * 40 + 10,
    deliveryFee: 3,
    tax: 2,
    items: [
      { name: 'Margherita Pizza', price: 14.99, quantity: 1 },
      { name: 'Caesar Salad', price: 8.99, quantity: 2 },
    ],
    restaurant: { _id: 'r1', name: "Luigi's Pizzeria" },
    deliveryAddress: { street: '123 Main St', city: 'New York', postalCode: '10001' },
    paymentMethod: 'card',
    statusHistory: [],
    createdAt: new Date(Date.now() - i * 600000).toISOString(),
  }));
}

export default OrderDispatch;
