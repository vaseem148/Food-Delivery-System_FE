import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Star, Clock, ChevronRight, Flame, Leaf, Award } from 'lucide-react';
import api from '@/api/axios';
import type { Restaurant } from '@/types';
import clsx from 'clsx';

const CUISINE_FILTERS = ['All', 'Pizza', 'Burgers', 'Sushi', 'Indian', 'Chinese', 'Salads', 'Desserts'];

const CUISINE_GRADIENTS = [
  'from-orange-500/30 to-red-600/30',
  'from-violet-500/30 to-purple-600/30',
  'from-emerald-500/30 to-teal-600/30',
  'from-sky-500/30 to-blue-600/30',
  'from-pink-500/30 to-rose-600/30',
  'from-amber-500/30 to-yellow-600/30',
];

const RestaurantCard: React.FC<{ restaurant: Restaurant; index: number }> = ({ restaurant, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.05, duration: 0.3 }}
    className="group relative overflow-hidden rounded-2xl bg-white/[0.02] backdrop-blur-xl border border-white/[0.08] hover:border-white/15 hover:shadow-2xl hover:shadow-violet-500/5 transition-all duration-300 cursor-pointer"
  >
    {/* Card Header Background Gradient */}
    <div className={clsx('h-36 bg-gradient-to-br relative overflow-hidden border-b border-white/[0.05]', CUISINE_GRADIENTS[index % CUISINE_GRADIENTS.length])}>
      {/* Decorative patterns */}
      <div className="absolute inset-0 bg-black/35 backdrop-blur-[1px]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-white/[0.02] rounded-full blur-2xl" />
      
      {/* Tags */}
      <div className="absolute top-4 left-4 flex gap-1.5 z-10">
        {restaurant.isOpen ? (
          <span className="text-[10px] font-bold tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-md px-2.5 py-0.5 rounded-full">OPEN</span>
        ) : (
          <span className="text-[10px] font-bold tracking-wider text-zinc-400 bg-black/60 border border-white/[0.05] backdrop-blur-md px-2.5 py-0.5 rounded-full">CLOSED</span>
        )}
        {index % 3 === 0 && (
          <span className="text-[10px] font-bold tracking-wider text-amber-400 bg-amber-500/10 border border-amber-500/20 backdrop-blur-md px-2.5 py-0.5 rounded-full flex items-center gap-1">
            <Flame size={10} className="animate-pulse" /> POPULAR
          </span>
        )}
      </div>

      {/* Cuisine Badge in circle */}
      <div className="absolute bottom-4 right-4 z-10">
        <div className="w-11 h-11 rounded-xl bg-white/[0.04] border border-white/[0.08] backdrop-blur-md flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
          <span className="text-xl">🍽️</span>
        </div>
      </div>
    </div>

    {/* Content */}
    <div className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="text-white font-bold text-base truncate group-hover:text-violet-400 transition-colors duration-200 leading-tight">
            {restaurant.name}
          </h3>
          <p className="text-zinc-500 text-xs mt-1.5 truncate">
            {restaurant.cuisine?.slice(0, 3).join(' • ')}
          </p>
        </div>
        <div className="w-7 h-7 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-zinc-500 group-hover:text-white group-hover:bg-white/[0.06] transition-all">
          <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
        </div>
      </div>

      <div className="flex items-center gap-4 mt-5 pt-4 border-t border-white/[0.04]">
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold">
          <Star size={11} className="fill-amber-400" />
          <span>{restaurant.rating?.toFixed(1) ?? '4.5'}</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-zinc-400 font-medium">
          <Clock size={12} className="text-zinc-500" />
          <span>{restaurant.estimatedDeliveryTime ?? 30} mins</span>
        </div>
        <div className="text-xs text-zinc-500 font-medium ml-auto">
          {restaurant.deliveryFee === 0 ? (
            <span className="text-emerald-400 font-bold">Free delivery</span>
          ) : (
            <span>${restaurant.deliveryFee?.toFixed(2) ?? '0.00'} delivery</span>
          )}
        </div>
      </div>
    </div>
  </motion.div>
);

const FoodBrowse: React.FC = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCuisine, setActiveCuisine] = useState('All');

  useEffect(() => {
    api.get<{ data: Restaurant[] }>('/customer/restaurants')
      .then((res: { data: { data: Restaurant[] } }) => setRestaurants(res.data.data))
      .catch(() => setRestaurants(generateMockRestaurants()))
      .finally(() => setLoading(false));
  }, []);

  const filtered = restaurants.filter((r) => {
    const matchSearch = !search || r.name.toLowerCase().includes(search.toLowerCase());
    const matchCuisine = activeCuisine === 'All' || r.cuisine?.some((c: string) => c.toLowerCase() === activeCuisine.toLowerCase());
    return matchSearch && matchCuisine;
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-white text-2xl font-bold tracking-tight">Discover Food</h2>
        <p className="text-zinc-400 text-xs mt-1">Premium curations from the finest partner merchants near you</p>
      </div>

      {/* Glass Search Bar */}
      <div className="relative group">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-violet-400 transition-colors" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search restaurants, cuisines, culinary experiences..."
          className="w-full bg-white/[0.02] backdrop-blur-xl border border-white/[0.08] rounded-2xl pl-11 pr-4 py-3.5 text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.04] focus:shadow-[0_0_20px_rgba(139,92,246,0.06)] transition-all duration-300"
        />
      </div>

      {/* Promos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Free Delivery', sub: 'On initial purchase runs', icon: <Award size={18} className="text-white" />, gradient: 'from-violet-500/20 to-purple-600/10 border-violet-500/30' },
          { label: 'Healthy Picks', sub: 'Low calorie & organic blends', icon: <Leaf size={18} className="text-white" />, gradient: 'from-emerald-500/20 to-teal-600/10 border-emerald-500/30' },
          { label: 'Trending Now', sub: 'Highly ordered delicacies', icon: <Flame size={18} className="text-white" />, gradient: 'from-orange-500/20 to-red-600/10 border-orange-500/30' },
        ].map((b, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05, duration: 0.3 }}
            className={clsx('relative overflow-hidden rounded-2xl p-5 border bg-white/[0.01] backdrop-blur-xl cursor-pointer hover:scale-[1.01] hover:border-white/20 transition-all duration-200 group', b.gradient)}
          >
            <div className="absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-white/[0.01] blur-md group-hover:scale-110 transition-transform" />
            <div className="relative flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center shadow-lg group-hover:bg-white/10 transition-colors">{b.icon}</div>
              <div>
                <p className="text-white font-bold text-sm leading-tight">{b.label}</p>
                <p className="text-zinc-400 text-[11px] mt-1">{b.sub}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Cuisine filter pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {CUISINE_FILTERS.map((c) => (
          <button
            key={c}
            onClick={() => setActiveCuisine(c)}
            className={clsx(
              'flex-shrink-0 px-4 py-2 rounded-xl text-xs font-semibold border transition-all duration-200',
              activeCuisine === c
                ? 'bg-violet-500/10 text-violet-400 border-violet-500/30 shadow-[0_0_15px_rgba(139,92,246,0.1)]'
                : 'text-zinc-400 border-white/[0.06] bg-white/[0.01] hover:border-white/20 hover:text-zinc-100 hover:bg-white/[0.03]'
            )}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Grid List */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-64 rounded-2xl bg-white/[0.02] border border-white/[0.08] animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          <p className="text-zinc-500 text-[11px] uppercase tracking-wider font-bold">{filtered.length} merchant partners active</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtered.map((r, i) => (
              <RestaurantCard key={r._id} restaurant={r} index={i} />
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="py-20 text-center border border-dashed border-white/5 rounded-2xl bg-white/[0.01]">
              <p className="text-zinc-500 text-sm">No kitchen matches this selection</p>
              <p className="text-zinc-600 text-xs mt-1">Try resetting your culinary filter parameters</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

function generateMockRestaurants(): Restaurant[] {
  const names = ["Luigi's Pizzeria", 'Burger Palace', 'Tokyo Ramen', 'Spice Garden', 'The Green Bowl', 'Dessert Heaven'];
  const cuisines = [['Pizza', 'Italian'], ['Burgers', 'American'], ['Sushi', 'Japanese'], ['Indian', 'Curry'], ['Salads', 'Healthy'], ['Desserts', 'Bakery']];
  return names.map((name, i) => ({
    _id: `r${i}`,
    name,
    description: 'Delicious food made with love',
    cuisine: cuisines[i] ?? [],
    rating: 3.8 + Math.random() * 1.2,
    deliveryFee: Math.random() > 0.5 ? 0 : Math.random() * 3 + 1,
    estimatedDeliveryTime: Math.floor(Math.random() * 25) + 20,
    isOpen: i % 5 !== 3,
    address: { street: '100 Food St', city: 'New York', postalCode: '10001' },
  }));
}

export default FoodBrowse;
