import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import type { UserRole } from '@/types';
import clsx from 'clsx';

type Mode = 'login' | 'register';

const ROLE_OPTIONS: { value: UserRole; label: string; emoji: string }[] = [
  { value: 'customer', label: 'Customer', emoji: '🛍️' },
  { value: 'restaurant_owner', label: 'Restaurant Owner', emoji: '🍽️' },
  { value: 'rider', label: 'Delivery Rider', emoji: '🏍️' },
];

const Login: React.FC = () => {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('login');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'customer' as UserRole });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
      } else {
        await register({ name: form.name, email: form.email, password: form.password, role: form.role });
      }
      void navigate('/dashboard');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080810] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="relative w-full max-w-md"
      >
        <div className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.08] rounded-3xl p-8 shadow-2xl shadow-black/50">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg">
              <Zap size={20} className="text-white" />
            </div>
            <div>
              <p className="text-white font-bold text-lg leading-none">FoodCRM</p>
              <p className="text-violet-400 text-xs font-medium mt-0.5">Platform</p>
            </div>
          </div>

          <div className="flex items-center bg-white/5 rounded-2xl p-1 mb-6">
            {(['login', 'register'] as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(''); }}
                className={clsx(
                  'flex-1 py-2 rounded-xl text-sm font-semibold capitalize transition-all',
                  mode === m
                    ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow'
                    : 'text-white/40 hover:text-white/60'
                )}
              >
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          <div className="mb-6">
            <h1 className="text-white text-2xl font-bold">
              {mode === 'login' ? 'Welcome back' : 'Get started'}
            </h1>
            <p className="text-white/40 text-sm mt-1">
              {mode === 'login' ? 'Sign in to your workspace' : 'Create your account to continue'}
            </p>
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="text-white/60 text-xs font-medium block mb-1.5">Full Name</label>
                <input
                  name="name" value={form.name} onChange={handleChange} required
                  placeholder="John Doe"
                  className="w-full bg-white/[0.05] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 text-sm focus:outline-none focus:border-violet-500/60 focus:bg-white/[0.07] transition-all"
                />
              </div>
            )}

            <div>
              <label className="text-white/60 text-xs font-medium block mb-1.5">Email Address</label>
              <input
                type="email" name="email" value={form.email} onChange={handleChange} required
                placeholder="you@example.com"
                className="w-full bg-white/[0.05] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 text-sm focus:outline-none focus:border-violet-500/60 focus:bg-white/[0.07] transition-all"
              />
            </div>

            <div>
              <label className="text-white/60 text-xs font-medium block mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} required
                  placeholder="••••••••"
                  className="w-full bg-white/[0.05] border border-white/10 rounded-xl px-4 py-3 pr-11 text-white placeholder-white/20 text-sm focus:outline-none focus:border-violet-500/60 focus:bg-white/[0.07] transition-all"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="text-white/60 text-xs font-medium block mb-2">I am a...</label>
                <div className="grid grid-cols-3 gap-2">
                  {ROLE_OPTIONS.map((r) => (
                    <button
                      key={r.value} type="button"
                      onClick={() => setForm((prev) => ({ ...prev, role: r.value }))}
                      className={clsx(
                        'py-2.5 px-2 rounded-xl border text-center transition-all text-xs',
                        form.role === r.value
                          ? 'bg-violet-500/20 border-violet-500/40 text-violet-300'
                          : 'bg-white/[0.03] border-white/10 text-white/40 hover:border-white/20'
                      )}
                    >
                      <div className="text-lg mb-1">{r.emoji}</div>
                      <div className="font-medium leading-tight">{r.label}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2"
              >
                {error}
              </motion.p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-400 hover:to-purple-500 text-white font-semibold py-3 rounded-xl transition-all disabled:opacity-70 shadow-lg shadow-violet-500/20"
            >
              {isLoading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <>
                  <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/5">
            <p className="text-white/20 text-xs text-center mb-3">Demo accounts</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { role: 'Admin', email: 'admin@food.com', color: 'text-violet-400' },
                { role: 'Restaurant', email: 'resto@food.com', color: 'text-orange-400' },
                { role: 'Rider', email: 'rider@food.com', color: 'text-emerald-400' },
                { role: 'Customer', email: 'user@food.com', color: 'text-sky-400' },
              ].map((d) => (
                <button
                  key={d.role}
                  onClick={() => setForm((prev) => ({ ...prev, email: d.email, password: 'password123' }))}
                  className="text-left px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-white/10 transition-colors"
                >
                  <p className={clsx('text-xs font-semibold', d.color)}>{d.role}</p>
                  <p className="text-white/20 text-[10px] mt-0.5 truncate">{d.email}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
