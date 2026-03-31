import { Home, BarChart3, Car, User, Wallet } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { motion } from 'framer-motion';

const tabs = [
  { path: '/', icon: Home, label: 'الرئيسية', color: '#00e676' },
  { path: '/stats', icon: BarChart3, label: 'إحصائيات', color: '#38bdf8' },
  { path: '/wallet', icon: Wallet, label: 'المحفظة', color: '#fbbf24' },
  { path: '/my-car', icon: Car, label: 'سيارتي', color: '#a78bfa' },
  { path: '/profile', icon: User, label: 'حسابي', color: '#f472b6' },
];

const BottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { activeBooking, nightMode, nightModeUnlocked } = useApp();

  if (location.pathname.startsWith('/parking/')) return null;
  if (nightMode && !nightModeUnlocked) return null;

  return (
    <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg z-50 px-3 pb-3">
      <motion.nav
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="glass-heavy rounded-[20px] flex justify-around items-center py-1.5 px-1 shadow-2xl shadow-black/40"
      >
        {tabs.map(tab => {
          const isActive = tab.path === '/'
            ? location.pathname === '/'
            : location.pathname.startsWith(tab.path);
          const Icon = tab.icon;
          const showDot = tab.path === '/my-car' && !!activeBooking;

          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className="relative flex flex-col items-center gap-0.5 py-2 px-3 rounded-2xl transition-all duration-300"
            >
              {showDot && (
                <span className="absolute top-0.5 right-2 w-2 h-2 rounded-full bg-[var(--c-primary)]">
                  <span className="absolute inset-0 rounded-full bg-[var(--c-primary)] anim-pulse-ring" />
                </span>
              )}
              <div
                className="p-2 rounded-xl transition-all duration-300"
                style={{
                  background: isActive ? `${tab.color}15` : 'transparent',
                  boxShadow: isActive ? `0 0 20px ${tab.color}10` : 'none',
                }}
              >
                <Icon
                  className="w-5 h-5 transition-all duration-300"
                  style={{ color: isActive ? tab.color : '#6b7a8d' }}
                />
              </div>
              <span
                className="text-[9px] font-semibold transition-all duration-300"
                style={{ color: isActive ? tab.color : '#6b7a8d' }}
              >
                {tab.label}
              </span>
              {isActive && (
                <motion.div
                  layoutId="nav-dot"
                  className="absolute -bottom-0 w-5 h-1 rounded-full"
                  style={{ background: tab.color }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </motion.nav>
    </div>
  );
};

export default BottomNav;
