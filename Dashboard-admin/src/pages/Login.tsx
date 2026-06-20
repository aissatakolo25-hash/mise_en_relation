import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useTranslation } from 'react-i18next';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error(t('login.fillAll'));
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erreur de connexion');
      const token: string | undefined =
        data.token ?? data.accessToken ?? data.access_token ?? data.jwt ?? data.data?.token;
      if (!token || typeof token !== 'string') {
        throw new Error(t('login.invalidServer'));
      }
      localStorage.setItem('adminToken', token);
      toast.success(t('login.success'));
      navigate('/admin');
    } catch (err: any) {
      const msg = err.message || '';
      if (msg === 'Failed to fetch' || msg.includes('NetworkError') || msg.includes('fetch')) {
        toast.error('Serveur inaccessible — vérifiez que le backend est démarré (port 3000)');
      } else {
        toast.error(msg || 'Identifiants invalides');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-premium-gray-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-premium-orange rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-premium-orange/20">
            <span className="font-bold text-3xl text-white">S</span>
          </div>
          <h1 className="text-3xl font-bold text-premium-black">{t('login.welcome')}</h1>
          <p className="text-premium-gray-500 mt-2">{t('login.subtitle')}</p>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-premium border border-premium-gray-100">
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-premium-gray-700 mb-2">{t('login.email')}</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-premium-gray-400" size={20} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="premium-input pl-11"
                  placeholder="admin@admin.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-premium-gray-700 mb-2">{t('login.password')}</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-premium-gray-400" size={20} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="premium-input pl-11 pr-11"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-premium-gray-400 hover:text-premium-orange transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input type="checkbox" className="w-4 h-4 rounded border-premium-gray-300 text-premium-orange focus:ring-premium-orange" />
                <span className="text-premium-gray-600 group-hover:text-premium-black transition-colors">{t('login.remember')}</span>
              </label>
              <a href="#" className="text-premium-orange font-medium hover:underline">{t('login.forgot')}</a>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-premium-black text-white py-4 rounded-premium font-bold text-lg hover:bg-zinc-800 transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-xl shadow-black/10 disabled:opacity-70"
            >
              {isLoading ? <Loader2 className="animate-spin" size={24} /> : t('login.submit')}
            </button>
          </form>
        </div>

        <p className="text-center text-premium-gray-500 mt-8 text-sm">
          &copy; 2024 {t('login.footer')}
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
