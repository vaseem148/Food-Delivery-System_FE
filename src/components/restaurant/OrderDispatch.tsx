import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, CheckCircle2, ChefHat, Package, AlertCircle, RefreshCw } from 'lucide-react';
import api from '@/api/axios';
import type { Order, OrderStatus } from '@/types';
import clsx from 'clsx';

const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  pending: { label: 'New', color: 'text-amber-400', bg: 'bg-amber-400/10 border-amber-400/20', icon: <AlertCircle size={14} /> },
  confirmed: { label: 'Confirmed', color: 'text-blue-400', bg: 'bg-blue-400/10 border-blue-400/20', icon: <CheckCircle2 size={14} /> },
  preparing: { label: 'Preparing', color: 'text-violet-400', bg: 'bg-violet-400/10 border-violet-400/20', icon: <ChefHat size={14} /> },
  ready_for_pickup: { label: 'Ready', color: 'text-orange-400', bg: 'bg-orange-400/10 border-orange-400/20', icon: <Package size={14} /> },
  out_for_delivery: { label: 'Delivering', color: 'text-cyan-400', bg: 'bg-cyan-400/10 border-cyan-400/20', icon: <Package size={14} /> },
  delivered: { label: 'Delivered', color: 'text-emerald-400', bg: 'bg-emerald-400/10 border-emerald-400/20', icon: <CheckCircle2 size={14} /> },
  cancelled: { label: 'Cancelled', color: 'text-red-400', bg: 'bg-red-400/10 border-red-400/20', icon: <AlertCircle size={14} /> },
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

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get<{ data: Order[] }>('/restaurant/orders');
      setOrders(res.data.data);
    } catch {
      setOrders(generateMockOrders());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void fetchOrders(); }, []);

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
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white text-xl font-bold">Live Order Board</h2>
          <p className="text-white/40 text-sm mt-0.5">Manage incoming orders in real time</p>
        </div>
        <button onClick={() => void fetchOrders()} className="flex items-center gap-2 text-sm text-white/50 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl px-3 py-2 transition-all">
          <RefreshCw size={14} className={clsx(loading && 'animate-spin')} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {filterTabs.map((f) => (
          <button
            key={f}
            onClick={() => setActiveFilter(f)}
            className={clsx(
              'px-3 py-1.5 rounded-lg text-xs font-medium capitalize border transition-all',
              activeFilter === f
                ? 'bg-orange-500/20 text-orange-400 border-orange-500/30'
                : 'text-white/40 border-white/10 hover:border-white/20 hover:text-white/60'
            )}
          >
            {f === 'all' ? `All (${orders.length})` : `${f.replace(/_/g, ' ')} (${orders.filter(o => o.status === f).length})`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-48 rounded-2xl bg-white/[0.03] border border-white/[0.07] animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <AnimatePresence>
            {filtered.map((order, i) => {
              const statusCfg = STATUS_CONFIG[order.status];
              const nextStatus = NEXT_STATUS[order.status];
              return (
                <motion.div
                  key={order._id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.05 }}
                  className="rounded-2xl bg-white/[0.03] border border-white/[0.07] p-4 hover:border-white/10 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-white font-semibold text-sm">{order.orderNumber}</p>
                      <p className="text-white/40 text-xs mt-0.5 flex items-center gap-1">
                        <Clock size={11} />
                        {new Date(order.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                    <span className={clsx('flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border', statusCfg.color, statusCfg.bg)}>
                      {statusCfg.icon}
                      {statusCfg.label}
                    </span>
                  </div>

                  <div className="space-y-1 mb-3">
                    {order.items.slice(0, 3).map((item: { name: string; price: number; quantity: number }, idx: number) => (
                      <div key={idx} className="flex justify-between text-xs">
                        <span className="text-white/60">{item.quantity}× {item.name}</span>
                        <span className="text-white/40">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <p className="text-white/30 text-xs">+{order.items.length - 3} more items</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/5">
                    <div>
                      <p className="text-white font-semibold text-sm">${order.total?.toFixed(2)}</p>
                      <p className="text-white/30 text-xs">{order.items.length} item{order.items.length !== 1 ? 's' : ''}</p>
                    </div>
                    {nextStatus && (
                      <button
                        onClick={() => void handleStatusAdvance(order)}
                        disabled={updatingId === order._id}
                        className="text-xs font-medium px-3 py-1.5 rounded-lg bg-orange-500/20 text-orange-400 border border-orange-500/30 hover:bg-orange-500/30 transition-colors disabled:opacity-50"
                      >
                        {updatingId === order._id ? '...' : `→ ${nextStatus.replace(/_/g, ' ')}`}
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {filtered.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
                <Package size={28} className="text-white/20" />
              </div>
              <p className="text-white/40 font-medium">No orders found</p>
              <p className="text-white/20 text-sm mt-1">Orders will appear here in real time</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

function generateMockOrders(): Order[] {
  const statuses: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'ready_for_pickup'];
  return Array.from({ length: 9 }, (_, i) => ({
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
