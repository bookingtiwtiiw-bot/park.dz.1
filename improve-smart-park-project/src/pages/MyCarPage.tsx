import { useApp } from '@/context/AppContext';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Clock, MapPin, Navigation, Plus, Layers, Copy, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useState } from 'react';
import ParkingFloorMap from '@/components/ParkingFloorMap';
import LeafletMap from '@/components/LeafletMap';
import { parkingLots } from '@/data/parkingData';

const MyCarPage = () => {
  const { activeBooking, timeRemaining, cancelBooking, extendBooking, bookingHistory } = useApp();
  const navigate = useNavigate();
  const [showExtend, setShowExtend] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [showQR, setShowQR] = useState(false);

  const lot = activeBooking ? parkingLots.find(l => l.id === activeBooking.lotId) : null;

  const hours = Math.floor(timeRemaining / 3600);
  const mins = Math.floor((timeRemaining % 3600) / 60);
  const secs = timeRemaining % 60;
  const isUrgent = timeRemaining < 300 && timeRemaining > 0;
  const isExpired = timeRemaining <= 0 && !!activeBooking;
  const progress = activeBooking ? Math.max(0, Math.min(1, timeRemaining / (activeBooking.duration * 60))) : 0;

  const handleCopyCode = () => {
    if (activeBooking) {
      navigator.clipboard.writeText(activeBooking.withdrawalCode);
      setCopiedCode(true);
      toast.success('تم نسخ كود السحب');
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handleExtend = (mins: number) => {
    extendBooking(mins);
    setShowExtend(false);
    toast.success(`تم تمديد ${mins} دقيقة`);
  };

  // No active booking
  if (!activeBooking) {
    return (
      <div className="min-h-[100dvh] pb-28 px-5 pt-8">
        <h1 className="text-xl font-bold mb-6 flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-purple-500/10 flex items-center justify-center">🚗</span>
          سيارتي
        </h1>

        <div className="text-center py-16">
          <div className="text-6xl mb-4 anim-float">🅿️</div>
          <h2 className="text-lg font-bold mb-2">لا يوجد حجز نشط</h2>
          <p className="text-sm text-[var(--c-muted)] mb-6">ابحث عن موقف واحجز مكانك الآن</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 rounded-2xl grad-primary text-black font-bold text-sm shadow-lg shadow-[var(--c-primary)]/20"
          >
            ابحث عن موقف
          </button>
        </div>

        {/* History */}
        {bookingHistory.length > 0 && (
          <div className="mt-8">
            <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-[var(--c-muted)]" />
              السجل ({bookingHistory.length})
            </h3>
            <div className="space-y-2">
              {bookingHistory.slice(0, 5).map(b => (
                <div key={b.id} className="glass rounded-xl p-3 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--c-surface)] flex items-center justify-center text-lg">🅿️</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold truncate">{b.lotName}</div>
                    <div className="text-[10px] text-[var(--c-muted)]">{b.spotNumber} • {b.duration >= 60 ? `${Math.floor(b.duration/60)} سا` : `${b.duration} د`}</div>
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-bold text-[var(--c-primary)]">{b.totalCost} دج</div>
                    <div className="text-[9px] text-[var(--c-muted)]">{b.status === 'completed' ? '✅' : '⏰'}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  const floorSpots = lot ? lot.spots.filter(s => s.floor === activeBooking.spotFloor) : [];
  const bookedSpot = lot?.spots.find(s => s.id === activeBooking.spotId) || null;

  return (
    <div className="min-h-[100dvh] pb-28 px-5 pt-6">
      <h1 className="text-xl font-bold mb-4 flex items-center gap-2">
        <span className="w-8 h-8 rounded-xl bg-purple-500/10 flex items-center justify-center">🚗</span>
        سيارتي
      </h1>

      {/* Timer Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-2xl p-5 relative overflow-hidden ${
          isExpired ? 'bg-[var(--c-danger)]/10 border border-[var(--c-danger)]/20'
          : isUrgent ? 'bg-[var(--c-accent)]/10 border border-[var(--c-accent)]/20'
          : 'glass'
        }`}
      >
        {!isExpired && <div className="absolute inset-0 anim-shimmer pointer-events-none" />}

        <div className="relative text-center">
          {/* Circular Timer */}
          <div className="relative w-36 h-36 mx-auto mb-4">
            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
              <circle cx="60" cy="60" r="52" fill="none" stroke="#1b2a3f" strokeWidth="6" />
              <circle
                cx="60" cy="60" r="52" fill="none"
                stroke={isExpired ? '#ef4444' : isUrgent ? '#fbbf24' : '#00e676'}
                strokeWidth="6" strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 52}`}
                strokeDashoffset={`${2 * Math.PI * 52 * (1 - progress)}`}
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className={`text-2xl font-bold font-mono tabular-nums ${
                isExpired ? 'text-[var(--c-danger)]' : isUrgent ? 'text-[var(--c-accent)]' : 'text-[var(--c-primary)]'
              }`}>
                {isExpired ? '00:00' : `${hours > 0 ? `${hours}:` : ''}${mins.toString().padStart(2,'0')}:${secs.toString().padStart(2,'0')}`}
              </div>
              <div className="text-[10px] text-[var(--c-muted)] mt-0.5">{isExpired ? 'منتهي' : 'متبقي'}</div>
            </div>
          </div>

          {/* Spot Info */}
          <div className="flex items-center justify-center gap-4 text-xs mb-3">
            <span className="flex items-center gap-1 text-[var(--c-muted)]">
              <MapPin className="w-3 h-3" /> {activeBooking.lotName}
            </span>
          </div>
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="tag">🅿️ {activeBooking.spotNumber}</span>
            <span className="tag" style={{ background: 'rgba(168,85,247,0.08)', color: '#a855f7', borderColor: 'rgba(168,85,247,0.15)' }}>
              <Layers className="w-3 h-3" /> الطابق {activeBooking.spotFloor}
            </span>
            <span className="tag" style={{ background: 'rgba(56,189,248,0.08)', color: '#38bdf8', borderColor: 'rgba(56,189,248,0.15)' }}>
              القسم {activeBooking.spotSection}
            </span>
          </div>

          {/* Withdrawal Code */}
          <div className="glass rounded-xl p-3 mb-4">
            <div className="text-[10px] text-[var(--c-muted)] mb-2">🔑 كود سحب السيارة (للوضع الليلي)</div>
            <div className="flex items-center justify-center gap-2">
              <span className="text-lg font-bold font-mono tracking-widest text-[var(--c-accent)]">
                {activeBooking.withdrawalCode}
              </span>
              <button
                onClick={handleCopyCode}
                className="p-1.5 rounded-lg bg-[var(--c-accent)]/10 hover:bg-[var(--c-accent)]/20 transition-all"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-[var(--c-primary)]" /> : <Copy className="w-3.5 h-3.5 text-[var(--c-accent)]" />}
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <button
              onClick={() => setShowQR(v => !v)}
              className="flex-1 py-2.5 rounded-xl glass text-xs font-medium hover:bg-white/5 transition-all"
            >
              📱 QR Code
            </button>
            <button
              onClick={() => setShowExtend(v => !v)}
              className="flex-1 py-2.5 rounded-xl bg-[var(--c-primary)]/10 border border-[var(--c-primary)]/20 text-xs font-medium text-[var(--c-primary)] hover:bg-[var(--c-primary)]/15 transition-all"
            >
              <Plus className="w-3.5 h-3.5 inline ml-1" />
              تمديد
            </button>
            <button
              onClick={() => { cancelBooking(); toast.success('تم إنهاء الحجز'); }}
              className="flex-1 py-2.5 rounded-xl bg-[var(--c-danger)]/10 border border-[var(--c-danger)]/20 text-xs font-medium text-[var(--c-danger)] hover:bg-[var(--c-danger)]/15 transition-all"
            >
              إنهاء
            </button>
          </div>
        </div>
      </motion.div>

      {/* QR Code */}
      <AnimatePresence>
        {showQR && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mt-3"
          >
            <div className="glass rounded-2xl p-5 text-center">
              <p className="text-xs text-[var(--c-muted)] mb-3">امسح هذا الكود عند الدخول/الخروج</p>
              <div className="bg-white p-4 rounded-xl inline-block">
                <QRCodeSVG
                  value={JSON.stringify({
                    id: activeBooking.id,
                    lot: activeBooking.lotId,
                    spot: activeBooking.spotNumber,
                    floor: activeBooking.spotFloor,
                    code: activeBooking.withdrawalCode,
                    exp: activeBooking.endTime.toISOString(),
                  })}
                  size={180}
                  level="H"
                  includeMargin={false}
                />
              </div>
              <p className="text-[10px] text-[var(--c-muted)] mt-2">Booking #{activeBooking.id.slice(-8)}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Extend options */}
      <AnimatePresence>
        {showExtend && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mt-3"
          >
            <div className="glass rounded-2xl p-4">
              <div className="text-xs font-bold mb-3">⏰ تمديد الحجز</div>
              <div className="flex gap-2">
                {[15, 30, 60, 120].map(m => (
                  <button
                    key={m}
                    onClick={() => handleExtend(m)}
                    className="flex-1 py-2.5 rounded-xl bg-[var(--c-surface)] border border-[var(--c-border)] text-xs font-medium text-[var(--c-text)] hover:border-[var(--c-primary)]/30 transition-all"
                  >
                    +{m >= 60 ? `${m/60} سا` : `${m} د`}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floor Map */}
      {lot && (
        <div className="mt-4">
          <h3 className="text-sm font-bold mb-2 flex items-center gap-2">
            <Layers className="w-4 h-4 text-[var(--c-primary)]" />
            موقع سيارتك
          </h3>
          <div className="glass rounded-2xl p-3">
            <ParkingFloorMap
              spots={floorSpots}
              selectedSpot={bookedSpot}
              onSelectSpot={() => {}}
              highlightSpot={activeBooking.spotId}
            />
          </div>
        </div>
      )}

      {/* Navigate to parking */}
      {lot && (
        <div className="mt-4">
          <h3 className="text-sm font-bold mb-2 flex items-center gap-2">
            <Navigation className="w-4 h-4 text-[var(--c-info)]" />
            التنقل إلى الموقف
          </h3>
          <LeafletMap
            lots={[lot]}
            center={[lot.lat, lot.lng]}
            zoom={15}
            height="200px"
            showRoute
            targetLot={lot}
          />
        </div>
      )}
    </div>
  );
};

export default MyCarPage;
