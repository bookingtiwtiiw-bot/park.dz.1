import { useState, useEffect, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { Moon, Shield, Key, AlertTriangle, Car, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const NightModeOverlay = () => {
  const { nightMode, nightModeUnlocked, unlockNightMode, activeBooking } = useApp();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Generate stars
  const stars = useMemo(() =>
    Array.from({ length: 50 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 1 + Math.random() * 2,
      delay: Math.random() * 3,
      duration: 2 + Math.random() * 3,
    })),
  []);

  if (!nightMode || nightModeUnlocked) return null;

  const handleSubmit = () => {
    if (!code.trim()) return;
    const result = unlockNightMode(code.trim());
    if (!result.success) {
      setError('❌ كود غير صحيح! حاول مرة أخرى');
      setShake(true);
      setTimeout(() => { setShake(false); setError(''); }, 2000);
    }
    setCode('');
  };

  const timeStr = currentTime.toLocaleTimeString('ar-DZ', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0d0520 0%, #1a0a3e 30%, #0a0520 60%, #150830 100%)' }}
      >
        {/* Stars */}
        {stars.map(star => (
          <div
            key={star.id}
            className="absolute rounded-full bg-white star"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              '--delay': `${star.delay}s`,
              '--duration': `${star.duration}s`,
            } as React.CSSProperties}
          />
        ))}

        {/* Moon glow */}
        <div className="absolute top-10 left-10 w-32 h-32 rounded-full bg-purple-500/10 blur-3xl" />
        <div className="absolute top-12 left-12 w-20 h-20 rounded-full bg-purple-400/20 blur-xl" />

        <div className="relative z-10 w-full max-w-sm mx-auto px-6">
          {/* Moon Icon */}
          <motion.div
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-center mb-8"
          >
            <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-purple-600/30 to-indigo-600/30 border border-purple-500/30 flex items-center justify-center mb-4 night-glow">
              <Moon className="w-12 h-12 text-purple-300" />
            </div>
            <h1 className="text-3xl font-black text-white mb-2">الوضع الليلي</h1>
            <p className="text-purple-300/80 text-sm">🌙 الموقف مغلق من 22:00 إلى 06:00</p>
            <div className="text-4xl font-mono text-purple-200 mt-4 tracking-wider">
              {timeStr}
            </div>
          </motion.div>

          {/* Lock Info */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="glass-night rounded-2xl p-5 mb-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <Lock className="w-5 h-5 text-purple-400" />
              <h2 className="font-bold text-white text-sm">الدخول يتطلب كود خاص</h2>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                <AlertTriangle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-bold text-red-300 mb-1">كود الطوارئ</div>
                  <div className="text-red-200/70">للحالات الطارئة فقط (911, 112, 1021, 1055)</div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                <Car className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-bold text-blue-300 mb-1">كود سحب السيارة</div>
                  <div className="text-blue-200/70">
                    {activeBooking
                      ? 'استخدم كود السحب الذي حصلت عليه عند الحجز'
                      : 'لا يوجد حجز نشط حالياً'}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Code Input */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className={shake ? 'animate-[shake_0.3s_ease-in-out]' : ''}
          >
            <div className="relative mb-4">
              <Key className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-400" />
              <input
                type="text"
                placeholder="أدخل الكود هنا..."
                value={code}
                onChange={e => setCode(e.target.value.toUpperCase())}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                className="w-full bg-purple-900/30 border border-purple-500/30 rounded-2xl pr-12 pl-5 py-4 text-center text-lg font-mono text-white placeholder:text-purple-400/50 focus:outline-none focus:ring-2 focus:ring-purple-500/50 tracking-widest"
                dir="ltr"
                autoFocus
              />
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-400 text-xs text-center mb-4"
              >
                {error}
              </motion.p>
            )}

            <button
              onClick={handleSubmit}
              disabled={!code.trim()}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-base flex items-center justify-center gap-3 disabled:opacity-40 disabled:cursor-not-allowed hover:from-purple-500 hover:to-indigo-500 transition-all glow-purple"
            >
              <Shield className="w-5 h-5" />
              فتح القفل
            </button>
          </motion.div>

          {/* Footer */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-center text-[10px] text-purple-400/50 mt-8"
          >
            🔒 Smart Park DZ - نظام أمان ليلي متقدم
            <br />
            جميع محاولات الدخول مسجلة ومراقبة
          </motion.p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default NightModeOverlay;
