import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { User, LogOut, Bell, Trash2, Car, Star, Shield, Settings } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import type { VehicleType } from '@/data/parkingData';

const ProfilePage = () => {
  const {
    user, isLoggedIn, login, logout,
    notifications, markNotificationRead, clearNotifications, unreadCount,
    bookingHistory, loyaltyPoints,
  } = useApp();

  const [tab, setTab] = useState<'profile' | 'notifications' | 'settings'>('profile');
  const [showLogin, setShowLogin] = useState(!isLoggedIn);

  // Login form state
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formPlate, setFormPlate] = useState('');
  const [formVehicle, setFormVehicle] = useState<VehicleType>('car');

  const handleLogin = () => {
    if (!formName.trim()) { toast.error('أدخل اسمك'); return; }
    login({
      name: formName,
      email: formEmail || `${formName.replace(/\s/g, '')}@smartpark.dz`,
      phone: formPhone || '0550-000-000',
      licensePlate: formPlate || 'غير محدد',
      vehicleType: formVehicle,
      vehicles: [],
      loyaltyPoints: 0,
      totalBookings: 0,
      memberSince: new Date().toISOString(),
    });
    setShowLogin(false);
    toast.success(`مرحباً ${formName}! 🎉`);
  };

  const tabs = [
    { key: 'profile', icon: User, label: 'الملف' },
    { key: 'notifications', icon: Bell, label: `الإشعارات${unreadCount > 0 ? ` (${unreadCount})` : ''}` },
    { key: 'settings', icon: Settings, label: 'إعدادات' },
  ];

  return (
    <div className="min-h-[100dvh] pb-28 px-5 pt-6">
      <h1 className="text-xl font-bold mb-5 flex items-center gap-2">
        <span className="w-8 h-8 rounded-xl bg-pink-500/10 flex items-center justify-center">
          <User className="w-4 h-4 text-pink-400" />
        </span>
        حسابي
      </h1>

      {/* Login Form */}
      {!isLoggedIn && showLogin && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-5 mb-5"
        >
          <div className="text-center mb-5">
            <div className="text-4xl mb-2">👤</div>
            <h2 className="text-lg font-bold">تسجيل الدخول</h2>
            <p className="text-xs text-[var(--c-muted)]">أدخل بياناتك للبدء</p>
          </div>

          <div className="space-y-3">
            <input
              type="text" placeholder="الاسم الكامل *" value={formName}
              onChange={e => setFormName(e.target.value)}
              className="w-full bg-[var(--c-surface)] border border-[var(--c-border)] rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--c-primary)]/30"
            />
            <input
              type="email" placeholder="البريد الإلكتروني" value={formEmail}
              onChange={e => setFormEmail(e.target.value)}
              className="w-full bg-[var(--c-surface)] border border-[var(--c-border)] rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--c-primary)]/30"
            />
            <input
              type="tel" placeholder="رقم الهاتف" value={formPhone}
              onChange={e => setFormPhone(e.target.value)}
              className="w-full bg-[var(--c-surface)] border border-[var(--c-border)] rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--c-primary)]/30"
            />
            <input
              type="text" placeholder="رقم لوحة السيارة" value={formPlate}
              onChange={e => setFormPlate(e.target.value)}
              className="w-full bg-[var(--c-surface)] border border-[var(--c-border)] rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--c-primary)]/30"
            />
            <div className="flex gap-2">
              {(['car', 'motorcycle', 'truck'] as VehicleType[]).map(v => (
                <button
                  key={v}
                  onClick={() => setFormVehicle(v)}
                  className={`flex-1 p-2.5 rounded-xl text-xs font-medium border transition-all ${
                    formVehicle === v
                      ? 'bg-[var(--c-primary)]/10 border-[var(--c-primary)]/30 text-[var(--c-primary)]'
                      : 'bg-[var(--c-surface)] border-[var(--c-border)] text-[var(--c-muted)]'
                  }`}
                >
                  {v === 'car' ? '🚗' : v === 'motorcycle' ? '🏍️' : '🚛'} {v === 'car' ? 'سيارة' : v === 'motorcycle' ? 'دراجة' : 'شاحنة'}
                </button>
              ))}
            </div>
            <button
              onClick={handleLogin}
              className="w-full py-3 rounded-xl grad-primary text-black font-bold text-sm shadow-lg shadow-[var(--c-primary)]/20"
            >
              تسجيل الدخول
            </button>
          </div>
        </motion.div>
      )}

      {/* Logged In Content */}
      {isLoggedIn && user && (
        <>
          {/* User Card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-2xl p-4 mb-4"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-14 h-14 rounded-2xl grad-primary flex items-center justify-center text-2xl shadow-lg shadow-[var(--c-primary)]/20">
                {user.name[0]}
              </div>
              <div className="flex-1">
                <h2 className="font-bold text-base">{user.name}</h2>
                <p className="text-[10px] text-[var(--c-muted)]">{user.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="text-center p-2 rounded-xl bg-[var(--c-surface)]/50">
                <div className="text-sm font-bold text-[var(--c-accent)]">{loyaltyPoints}</div>
                <div className="text-[8px] text-[var(--c-muted)]">🏆 نقاط</div>
              </div>
              <div className="text-center p-2 rounded-xl bg-[var(--c-surface)]/50">
                <div className="text-sm font-bold text-[var(--c-info)]">{user.totalBookings}</div>
                <div className="text-[8px] text-[var(--c-muted)]">📊 حجوزات</div>
              </div>
              <div className="text-center p-2 rounded-xl bg-[var(--c-surface)]/50">
                <div className="text-sm font-bold text-[var(--c-primary)]">{user.licensePlate}</div>
                <div className="text-[8px] text-[var(--c-muted)]">🚗 اللوحة</div>
              </div>
            </div>
          </motion.div>

          {/* Tabs */}
          <div className="flex gap-2 mb-4">
            {tabs.map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key as typeof tab)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-medium transition-all border ${
                  tab === t.key
                    ? 'bg-[var(--c-primary)]/10 border-[var(--c-primary)]/30 text-[var(--c-primary)]'
                    : 'glass text-[var(--c-muted)]'
                }`}
              >
                <t.icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {tab === 'notifications' && (
            <div>
              {notifications.length > 0 && (
                <button
                  onClick={() => { clearNotifications(); toast.success('تم مسح الإشعارات'); }}
                  className="text-[10px] text-[var(--c-danger)] mb-3 flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" /> مسح الكل
                </button>
              )}
              <div className="space-y-2">
                {notifications.length === 0 && (
                  <div className="text-center py-10">
                    <div className="text-4xl mb-2 anim-float">🔔</div>
                    <p className="text-sm text-[var(--c-muted)]">لا توجد إشعارات</p>
                  </div>
                )}
                {notifications.map(n => (
                  <motion.div
                    key={n.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={() => markNotificationRead(n.id)}
                    className={`glass rounded-xl p-3 cursor-pointer transition-all ${!n.read ? 'border-[var(--c-primary)]/20' : 'opacity-60'}`}
                  >
                    <div className="flex items-start gap-2">
                      <div className="text-lg">{n.type === 'success' ? '✅' : n.type === 'warning' ? '⚠️' : n.type === 'error' ? '❌' : 'ℹ️'}</div>
                      <div className="flex-1">
                        <div className="text-xs font-bold">{n.title}</div>
                        <div className="text-[10px] text-[var(--c-muted)] mt-0.5">{n.message}</div>
                      </div>
                      {!n.read && <div className="w-2 h-2 rounded-full bg-[var(--c-primary)] mt-1" />}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {tab === 'profile' && (
            <div className="space-y-2">
              {[
                { icon: '📱', label: 'الهاتف', value: user.phone },
                { icon: '🚗', label: 'نوع المركبة', value: user.vehicleType === 'car' ? 'سيارة' : user.vehicleType === 'motorcycle' ? 'دراجة' : 'شاحنة' },
                { icon: '📅', label: 'عضو منذ', value: new Date(user.memberSince).toLocaleDateString('ar-DZ') },
              ].map((item, i) => (
                <div key={i} className="glass rounded-xl p-3 flex items-center gap-3">
                  <span className="text-lg">{item.icon}</span>
                  <span className="text-xs text-[var(--c-muted)]">{item.label}</span>
                  <span className="flex-1 text-left text-xs font-medium">{item.value}</span>
                </div>
              ))}

              {/* Booking History */}
              {bookingHistory.length > 0 && (
                <div className="mt-4">
                  <h3 className="text-sm font-bold mb-2">📊 سجل الحجوزات</h3>
                  {bookingHistory.slice(0, 5).map(b => (
                    <div key={b.id} className="glass rounded-xl p-3 flex items-center gap-3 mb-2">
                      <div className="w-9 h-9 rounded-lg bg-[var(--c-surface)] flex items-center justify-center text-base">🅿️</div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] font-bold truncate">{b.lotName}</div>
                        <div className="text-[9px] text-[var(--c-muted)]">{b.spotNumber} • {b.duration >= 60 ? `${Math.floor(b.duration/60)}سا` : `${b.duration}د`}</div>
                      </div>
                      <span className="text-[11px] font-bold text-[var(--c-primary)]">{b.totalCost} دج</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'settings' && (
            <div className="space-y-2">
              <div className="glass rounded-xl p-3 flex items-center gap-3">
                <Shield className="w-5 h-5 text-[var(--c-primary)]" />
                <span className="text-xs flex-1">أكواد الطوارئ الليلية</span>
                <span className="text-[10px] text-[var(--c-muted)]">911 / 112 / 1021 / 1055</span>
              </div>
              <div className="glass rounded-xl p-3 flex items-center gap-3">
                <Star className="w-5 h-5 text-[var(--c-accent)]" />
                <span className="text-xs flex-1">برنامج الولاء</span>
                <span className="text-[10px] text-[var(--c-accent)]">{loyaltyPoints} نقطة</span>
              </div>
              <div className="glass rounded-xl p-3 flex items-center gap-3">
                <Car className="w-5 h-5 text-[var(--c-info)]" />
                <span className="text-xs flex-1">المركبات المسجلة</span>
                <span className="text-[10px] text-[var(--c-muted)]">{user.vehicles.length}</span>
              </div>
              <button
                onClick={() => { logout(); setShowLogin(true); toast.success('تم تسجيل الخروج'); }}
                className="w-full mt-4 py-3 rounded-xl bg-[var(--c-danger)]/10 border border-[var(--c-danger)]/20 text-sm font-medium text-[var(--c-danger)] flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                تسجيل الخروج
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ProfilePage;
