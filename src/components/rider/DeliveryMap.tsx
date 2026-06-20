import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  MapPin, Navigation, Package, CheckCircle2, Clock,
  DollarSign, Star, Bike,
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

  useEffect(() => {
    Promise.all([
      api.get<{ data: Order[] }>('/rider/available-orders').catch(() => ({ data: { data: generateMockAvailableOrders() } })),
      api.get<{ data: Order[] }>('/rider/my-deliveries?status=out_for_delivery').catch(() => ({ data: { data: [] as Order[] } })),
      api.get<{ data: EarningEntry[] }>('/rider/earnings').catch(() => ({ data: { data: generateMockEarnings() } })),
    ]).then(([avail, mine, earn]) => {
      setAvailableOrders(avail.data.data);
      setMyDeliveries(mine.data.data);
      setEarnings(earn.data.data);
    }).finally(() => setLoading(false));
  }, []);

  const handleAcceptOrder = async (orderId: string) => {
    setAcceptingId(orderId);
    try {
      await api.post(`/rider/accept/${orderId}`);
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
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white text-xl font-bold">Delivery Hub</h2>
          <p className="text-white/40 text-sm mt-0.5">Pick up and manage your deliveries</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-1.5">
          <Bike size={12} />
          <span>Active</span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'This Month', value: `$${totalEarned.toFixed(0)}`, icon: <DollarSign size={16} className="text-white" />, gradient: 'from-emerald-500 to-teal-600' },
          { label: 'Total Deliveries', value: String(totalDeliveries), icon: <Package size={16} className="text-white" />, gradient: 'from-sky-500 to-blue-600' },
          { label: 'Active Now', value: String(myDeliveries.length), icon: <Navigation size={16} className="text-white" />, gradient: 'from-orange-500 to-red-500' },
          { label: 'Rating', value: '4.9★', icon: <Star size={16} className="text-white" />, gradient: 'from-violet-500 to-purple-600' },
        ].map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-2xl bg-white/[0.03] border border-white/[0.07] p-4"
          >
            <div className={clsx('w-8 h-8 rounded-xl flex items-center justify-center mb-3 bg-gradient-to-br', s.gradient)}>
              {s.icon}
            </div>
            <p className="text-white font-bold text-xl">{s.value}</p>
            <p className="text-white/40 text-xs mt-0.5">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {myDeliveries.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-white/[0.03] border border-white/[0.07] overflow-hidden"
        >
          <div className="p-4 border-b border-white/5">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <h3 className="text-white font-semibold text-sm">Active Delivery</h3>
              <span className="ml-auto text-xs text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-md border border-emerald-400/20">En Route</span>
            </div>
          </div>
          <div className="relative h-48 bg-gradient-to-br from-[#0f1628] to-[#1a1a2e] overflow-hidden">
            <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)', backgroundSize: '24px 24px' }} />
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 192">
              <path d="M 80 150 Q 200 80 320 60" stroke="#10b981" strokeWidth="2" strokeDasharray="8,4" fill="none" opacity="0.6" />
              <circle cx="80" cy="150" r="8" fill="#f97316" opacity="0.9" />
              <circle cx="320" cy="60" r="8" fill="#10b981" opacity="0.9" />
              <circle cx="200" cy="100" r="12" fill="#3b82f6" opacity="0.9" />
              <circle cx="200" cy="100" r="20" fill="#3b82f6" opacity="0.2" className="animate-ping" style={{ transformOrigin: '200px 100px' }} />
            </svg>
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
              <div className="flex items-center gap-2 bg-black/50 backdrop-blur rounded-lg px-3 py-2">
                <MapPin size={12} className="text-orange-400" /> <span className="text-white/80 text-xs">Restaurant</span>
              </div>
              <div className="flex items-center gap-2 bg-black/50 backdrop-blur rounded-lg px-3 py-2">
                <CheckCircle2 size={12} className="text-emerald-400" /> <span className="text-white/80 text-xs">Destination</span>
              </div>
            </div>
          </div>
          <div className="p-4 grid grid-cols-2 gap-4">
            <div>
              <p className="text-white/40 text-xs">Order</p>
              <p className="text-white text-sm font-medium">{myDeliveries[0]?.orderNumber}</p>
            </div>
            <div>
              <p className="text-white/40 text-xs">ETA</p>
              <p className="text-white text-sm font-medium flex items-center gap-1"><Clock size={12} /> ~15 min</p>
            </div>
          </div>
        </motion.div>
      )}

      <div>
        <h3 className="text-white font-semibold text-sm mb-3 flex items-center gap-2">
          Available Pickups
          <span className="text-xs bg-orange-500/20 text-orange-400 border border-orange-500/30 px-2 py-0.5 rounded-md">
            {availableOrders.length}
          </span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {loading ? (
            [...Array(4)].map((_, i) => <div key={i} className="h-24 rounded-xl bg-white/[0.03] border border-white/[0.07] animate-pulse" />)
          ) : availableOrders.length === 0 ? (
            <div className="col-span-2 py-10 text-center">
              <p className="text-white/30 text-sm">No available pickups right now</p>
            </div>
          ) : (
            availableOrders.map((order, i) => (
              <motion.div
                key={order._id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-white/[0.07] hover:border-white/10 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{order.orderNumber}</p>
                  <p className="text-white/40 text-xs mt-0.5 truncate flex items-center gap-1">
                    <MapPin size={10} /> {order.deliveryAddress?.street}
                  </p>
                  <p className="text-emerald-400 text-sm font-semibold mt-1">${order.total?.toFixed(2)}</p>
                </div>
                <button
                  onClick={() => void handleAcceptOrder(order._id)}
                  disabled={acceptingId === order._id}
                  className="ml-4 flex-shrink-0 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {acceptingId === order._id ? '...' : 'Accept'}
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
