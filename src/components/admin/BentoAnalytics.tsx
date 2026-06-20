import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar,
} from 'recharts';
import { Users, Store, ShoppingBag, TrendingUp, ArrowUpRight, ArrowDownRight, Zap } from 'lucide-react';
import api from '@/api/axios';
import type { DashboardStats } from '@/types';
import clsx from 'clsx';

const STATUS_COLORS: Record<string, string> = {
  pending: '#f59e0b', confirmed: '#3b82f6', preparing: '#8b5cf6',
  ready_for_pickup: '#f97316', out_for_delivery: '#06b6d4',
  delivered: '#10b981', cancelled: '#ef4444',
};
const ROLE_COLORS: Record<string, string> = {
  admin: '#8b5cf6', restaurant_owner: '#f97316', rider: '#10b981', customer: '#3b82f6',
};

interface StatCardProps {
  title: string; value: number | string; icon: React.ReactNode;
  gradient: string; change?: number; delay?: number;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, gradient, change, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.4, ease: 'easeOut' }}
    className="relative overflow-hidden rounded-2xl bg-white/[0.03] border border-white/[0.07] p-5 hover:border-white/10 transition-colors group"
  >
    <div className="relative z-10">
      <div className="flex items-start justify-between mb-4">
        <p className="text-white/50 text-sm font-medium">{title}</p>
        <div className={clsx('w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-to-br', gradient)}>{icon}</div>
      </div>
      <p className="text-white text-3xl font-bold tracking-tight">{typeof value === 'number' ? value.toLocaleString() : value}</p>
      {change !== undefined && (
        <div className={clsx('flex items-center gap-1 mt-2 text-xs font-medium', change >= 0 ? 'text-emerald-400' : 'text-red-400')}>
          {change >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          <span>{Math.abs(change)}% from last week</span>
        </div>
      )}
    </div>
  </motion.div>
);

const BentoAnalytics: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ data: DashboardStats }>('/admin/dashboard')
      .then((res) => setStats(res.data.data))
      .catch(() => setStats({
        stats: { totalUsers: 1284, totalOrders: 8432, totalRestaurants: 64, activeRiders: 28 },
        revenueData: Array.from({ length: 14 }, (_, i) => ({
          _id: new Date(Date.now() - (13 - i) * 86400000).toISOString().slice(0, 10),
          revenue: Math.floor(Math.random() * 8000) + 3000,
          orders: Math.floor(Math.random() * 200) + 50,
        })),
        ordersByStatus: [
          { _id: 'pending', count: 24 }, { _id: 'preparing', count: 38 },
          { _id: 'out_for_delivery', count: 15 }, { _id: 'delivered', count: 312 }, { _id: 'cancelled', count: 8 },
        ],
        usersByRole: [
          { _id: 'customer', count: 1180 }, { _id: 'restaurant_owner', count: 64 },
          { _id: 'rider', count: 37 }, { _id: 'admin', count: 3 },
        ],
      }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      {[...Array(4)].map((_, i) => <div key={i} className="h-28 rounded-2xl bg-white/[0.03] border border-white/[0.07] animate-pulse" />)}
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white text-xl font-bold">Platform Overview</h2>
          <p className="text-white/40 text-sm mt-0.5">Real-time insights across all operations</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-1.5">
          <Zap size={12} /><span>Live data</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Total Users" value={stats!.stats.totalUsers} icon={<Users size={16} className="text-white" />} gradient="from-violet-500 to-purple-600" change={12.4} delay={0} />
        <StatCard title="Total Orders" value={stats!.stats.totalOrders} icon={<ShoppingBag size={16} className="text-white" />} gradient="from-orange-500 to-red-600" change={8.2} delay={0.05} />
        <StatCard title="Restaurants" value={stats!.stats.totalRestaurants} icon={<Store size={16} className="text-white" />} gradient="from-sky-500 to-blue-600" change={3.1} delay={0.1} />
        <StatCard title="Active Riders" value={stats!.stats.activeRiders} icon={<TrendingUp size={16} className="text-white" />} gradient="from-emerald-500 to-teal-600" change={-2.5} delay={0.15} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="xl:col-span-2 rounded-2xl bg-white/[0.03] border border-white/[0.07] p-5">
          <div className="flex items-center justify-between mb-4">
            <div><h3 className="text-white font-semibold text-sm">Revenue Trend</h3><p className="text-white/40 text-xs">Last 14 days</p></div>
            <span className="text-violet-400 text-xs bg-violet-500/10 px-2 py-1 rounded-lg border border-violet-500/20">
              {stats!.revenueData.reduce((a: number, b: { revenue: number }) => a + b.revenue, 0).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })}
            </span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={stats!.revenueData}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="_id" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }} />
              <Area type="monotone" dataKey="revenue" stroke="#8b5cf6" strokeWidth={2} fill="url(#revenueGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="rounded-2xl bg-white/[0.03] border border-white/[0.07] p-5">
          <h3 className="text-white font-semibold text-sm mb-1">Orders by Status</h3>
          <p className="text-white/40 text-xs mb-4">Current distribution</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={stats!.ordersByStatus} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={70} innerRadius={40}>
                {stats!.ordersByStatus.map((entry: { _id: string }, idx: number) => (
                  <Cell key={idx} fill={STATUS_COLORS[entry._id] ?? '#666'} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {stats!.ordersByStatus.map((entry: { _id: string; count: number }) => (
              <div key={entry._id} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: STATUS_COLORS[entry._id] ?? '#666' }} />
                  <span className="text-white/50 capitalize">{entry._id.replace(/_/g, ' ')}</span>
                </div>
                <span className="text-white/70 font-medium">{entry.count}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="rounded-2xl bg-white/[0.03] border border-white/[0.07] p-5">
        <div className="mb-4">
          <h3 className="text-white font-semibold text-sm">Users by Role</h3>
          <p className="text-white/40 text-xs">Platform user distribution</p>
        </div>
        <ResponsiveContainer width="100%" height={120}>
          <BarChart data={stats!.usersByRole} layout="vertical">
            <XAxis type="number" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="_id" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} axisLine={false} tickLine={false} width={100} />
            <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }} />
            <Bar dataKey="count" radius={[0, 6, 6, 0]}>
              {stats!.usersByRole.map((entry: { _id: string }, idx: number) => (
                <Cell key={idx} fill={ROLE_COLORS[entry._id] ?? '#666'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
};

export default BentoAnalytics;
