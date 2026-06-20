import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Star, Clock, ChevronRight, Flame, Leaf, Award } from 'lucide-react';
import api from '@/api/axios';
import type { Restaurant } from '@/types';
import clsx from 'clsx';

const CUISINE_FILTERS = ['All', 'Pizza', 'Burgers', 'Sushi', 'Indian', 'Chinese', 'Salads', 'Desserts'];

const CUISINE_GRADIENTS = [
  'from-red-500 to-orange-600',
  'from-violet-500 to-purple-600',
  'from-emerald-500 to-teal-600',
  'from-sky-500 to-blue-600',
  'from-pink-500 to-rose-600',
  'from-amber-500 to-yellow-600',
];

const RestaurantCard: React.FC<{ restaurant: Restaurant; index: number }> = ({ restaurant, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.06 }}
    className="group rounded-2xl bg-white/[0.03] border border-white/[0.07] overflow-hidden hover:border-white/15 hover:bg-white/[0.05] transition-all cursor-pointer"
  >
    <div className={clsx('h-32 bg-gradient-to-br relative', CUISINE_GRADIENTS[index % CUISINE_GRADIENTS.length])}>
      <div className="absolute inset-0 bg-black/20" />
      <div className="absolute top-3 left-3 flex gap-1.5">
        {restaurant.isOpen ? (
          <span className="text-[10px] font-bold text-white bg-emerald-500/80 backdrop-blur px-2 py-0.5 rounded-full">OPEN</span>
        ) : (
          <span className="text-[10px] font-bold text-white bg-black/50 backdrop-blur px-2 py-0.5 rounded-full">CLOSED</span>
        )}
        {index % 3 === 0 && (
          <span className="text-[10px] font-bold text-amber-300 bg-black/50 backdrop-blur px-2 py-0.5 rounded-full flex items-center gap-1">
            <Flame size={9} /> Popular
          </span>
        )}
      </div>
      <div className="absolute bottom-3 right-3">
        <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
          <span className="text-lg">🍽️</span>
        </div>
      </div>
    </div>

    <div className="p-4">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h3 className="text-white font-semibold text-sm truncate group-hover:text-violet-300 transition-colors">{restaurant.name}</h3>
          <p className="text-white/40 text-xs mt-0.5 truncate">
            {restaurant.cuisine?.slice(0, 3).join(' • ')}
          </p>
        </div>
        <ChevronRight size={16} className="text-white/20 group-hover:text-white/50 transition-colors flex-shrink-0 mt-0.5" />
      </div>

      <div className="flex items-center gap-3 mt-3 pt-3 border-t border-white/5">
        <div className="flex items-center gap-1 text-xs">
          <Star size={11} className="text-amber-400 fill-amber-400" />
          <span className="text-white/70 font-medium">{restaurant.rating?.toFixed(1) ?? '4.5'}</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-white/40">
          <Clock size={11} />
          <span>{restaurant.estimatedDeliveryTime ?? 30} min</span>
        </div>
        <div className="text-xs text-white/40 ml-auto">
          ${restaurant.deliveryFee?.toFixed(2) ?? '0.00'} delivery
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
    <div className="space-y-5">
      <div>
        <h2 className="text-white text-xl font-bold">Discover Food</h2>
        <p className="text-white/40 text-sm mt-0.5">Order from the best restaurants near you</p>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search restaurants, cuisines..."
          className="w-full bg-white/[0.04] border border-white/10 rounded-2xl pl-10 pr-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-violet-500/50 focus:bg-white/[0.06] transition-all"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          { label: 'Free Delivery', sub: 'On first order', icon: <Award size={20} className="text-white" />, gradient: 'from-violet-500 to-purple-600' },
          { label: 'Healthy Picks', sub: 'Low calorie options', icon: <Leaf size={20} className="text-white" />, gradient: 'from-emerald-500 to-teal-600' },
          { label: 'Trending Now', sub: 'Most ordered today', icon: <Flame size={20} className="text-white" />, gradient: 'from-orange-500 to-red-600' },
        ].map((b, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className={clsx('relative overflow-hidden rounded-2xl p-4 bg-gradient-to-br cursor-pointer hover:scale-[1.02] transition-transform', b.gradient)}
          >
            <div className="absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-white/10" />
            <div className="relative flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">{b.icon}</div>
              <div>
                <p className="text-white font-semibold text-sm">{b.label}</p>
                <p className="text-white/60 text-xs">{b.sub}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {CUISINE_FILTERS.map((c) => (
          <button
            key={c}
            onClick={() => setActiveCuisine(c)}
            className={clsx(
              'flex-shrink-0 px-4 py-2 rounded-xl text-xs font-medium border transition-all',
              activeCuisine === c
                ? 'bg-violet-500/20 text-violet-400 border-violet-500/30'
                : 'text-white/40 border-white/10 hover:border-white/20 hover:text-white/60'
            )}
          >
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-48 rounded-2xl bg-white/[0.03] border border-white/[0.07] animate-pulse" />)}
        </div>
      ) : (
        <>
          <p className="text-white/30 text-xs">{filtered.length} restaurant{filtered.length !== 1 ? 's' : ''} found</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((r, i) => <RestaurantCard key={r._id} restaurant={r} index={i} />)}
          </div>
          {filtered.length === 0 && (
            <div className="py-16 text-center">
              <p className="text-white/30">No restaurants match your search</p>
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
    deliveryFee: Math.random() * 3 + 1,
    estimatedDeliveryTime: Math.floor(Math.random() * 25) + 20,
    isOpen: i % 5 !== 3,
    address: { street: '100 Food St', city: 'New York', postalCode: '10001' },
  }));
}

export default FoodBrowse;
