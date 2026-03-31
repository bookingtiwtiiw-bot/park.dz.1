import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { VehicleType, VEHICLE_LABELS, VEHICLE_ICONS, ParkingSpot, BookingTier } from '@/data/parkingData';
import { useApp } from '@/context/AppContext';
import ParkingFloorMap from '@/components/ParkingFloorMap';
import LeafletMap from '@/components/LeafletMap';
import { ArrowRight, Star, MapPin, Shield, Clock, Heart, Navigation, Layers, ChevronDown, Phone } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

const ParkingDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { createBooking, user, activeBooking, favorites, toggleFavorite, getLotsWithDistance } = useApp();
  const allLots = getLotsWithDistance();
  const lot = allLots.find(l => l.id === id);

  const [selectedFloor, setSelectedFloor] = useState(1);
  const [selectedSpot, setSelectedSpot] = useState<ParkingSpot | null>(null);
  const [showBooking, setShowBooking] = useState(false);
  const [bookingTier, setBookingTier] = useState<BookingTier>('normal');
  const [duration, setDuration] = useState(60);
  const [vehicleType, setVehicleType] = useState<VehicleType>(user?.vehicleType ?? 'car');
  const [showMap, setShowMap] = useState(false);
  const [showFeatures, setShowFeatures] = useState(false);

  if (!lot) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4 anim-float">🚫</div>
          <h2 className="font-bold text-lg mb-2">الموقف غير موجود</h2>
          <button onClick={() => navigate('/')} className="text-[var(--c-primary)] text-sm mt-2">العودة للرئيسية</button>
        </div>
      </div>
    );
  }

  const floorSpots = lot.spots.filter(s => s.floor === selectedFloor);
  const availPct = Math.round((lot.availableSpots / lot.totalSpots) * 100);
  const isFav = favorites.includes(lot.id);

  const floorStats = Array.from({ length: lot.floors }, (_, i) => {
    const spots = lot.spots.filter(s => s.floor === i + 1);
    const avail = spots.filter(s => s.status === 'available').length;
    return { floor: i + 1, total: spots.length, available: avail };
  });

  const normalDurations = [30, 60, 120, 180];
  const vipDurations = [1440, 2880, 4320];
  const currentDurations = bookingTier === 'vip' ? vipDurations : normalDurations;

  const totalPrice = bookingTier === 'vip'
    ? Math.ceil((duration / 1440) * lot.vipPricePerDay)
    : Math.ceil((duration / 60) * lot.pricePerHour);

  const handleBook = () => {
    if (!user) { toast.error('يرجى تسجيل الدخول أولاً'); navigate('/profile'); return; }
    if (activeBooking) { toast.error('لديك حجز نشط بالفعل'); return; }
    if (!selectedSpot) return;
    createBooking(lot.id, lot.nameAr, selectedSpot, duration, bookingTier, vehicleType, totalPrice);
    toast.success('✅ تم الحجز بنجاح!');
    setShowBooking(false);
    setTimeout(() => navigate('/my-car'), 600);
  };

  const formatDuration = (mins: number) => {
    if (mins >= 1440) return `${Math.floor(mins / 1440)} يوم`;
    if (mins >= 60) return `${Math.floor(mins / 60)} ساعة`;
    return `${mins} دقيقة`;
  };

  return (
    <div className="min-h-[100dvh] pb-8">
      {/* Header */}
      <div className="sticky top-0 z-30 glass-heavy">
        <div className="px-4 py-3 flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl glass hover:bg-white/5 transition-all">
            <ArrowRight className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0 text-center">
            <h1 className="text-sm font-bold truncate">{lot.nameAr}</h1>
            <p className="text-[10px] text-[var(--c-muted)]">{lot.distance} • {lot.wilaya}</p>
          </div>
          <button onClick={() => toggleFavorite(lot.id)} className="p-2 rounded-xl glass hover:bg-white/5 transition-all">
            <Heart className={`w-5 h-5 ${isFav ? 'text-red-500 fill-red-500' : 'text-[var(--c-muted)]'}`} />
          </button>
        </div>
      </div>

      {/* Hero Card */}
      <div className="px-4 pt-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-4 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--c-primary)]/[0.03] to-transparent pointer-events-none" />
          <div className="relative">
            {/* Icon + Info */}
            <div className="flex gap-4 mb-4">
              <div className="w-16 h-16 rounded-2xl bg-[var(--c-surface)] border border-[var(--c-border)] flex items-center justify-center text-3xl">
                {lot.image}
              </div>
              <div className="flex-1">
                <h2 className="font-bold text-base mb-1">{lot.nameAr}</h2>
                <div className="flex items-center gap-2 text-xs text-[var(--c-muted)] mb-1">
                  <MapPin className="w-3 h-3" /> {lot.address}
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="flex items-center gap-1 text-[var(--c-accent)]">
                    <Star className="w-3 h-3 fill-[var(--c-accent)]" /> {lot.rating}
                    <span className="text-[var(--c-muted)]">({lot.reviewCount})</span>
                  </span>
                  <span className="flex items-center gap-1 text-[var(--c-muted)]">
                    <Clock className="w-3 h-3" /> {lot.operatingHours}
                  </span>
                </div>
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-4 gap-2">
              {[
                { val: `${lot.availableSpots}`, label: 'حر', color: '#00e676' },
                { val: `${lot.totalSpots}`, label: 'إجمالي', color: '#38bdf8' },
                { val: `${lot.pricePerHour} دج`, label: 'سعر/سا', color: '#fbbf24' },
                { val: `${lot.floors}`, label: 'طوابق', color: '#a78bfa' },
              ].map((s, i) => (
                <div key={i} className="text-center p-2 rounded-xl bg-[var(--c-surface)]/50">
                  <div className="text-sm font-bold" style={{ color: s.color }}>{s.val}</div>
                  <div className="text-[8px] text-[var(--c-muted)]">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Availability bar */}
            <div className="mt-3 flex items-center gap-2">
              <div className="flex-1 h-2 rounded-full bg-[var(--c-surface)] overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${availPct}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="h-full rounded-full"
                  style={{ background: availPct > 60 ? '#00e676' : availPct > 30 ? '#fbbf24' : '#ef4444' }}
                />
              </div>
              <span className="text-[10px] font-bold" style={{ color: availPct > 60 ? '#00e676' : availPct > 30 ? '#fbbf24' : '#ef4444' }}>
                {availPct}%
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Features */}
      <div className="px-4 mt-3">
        <button
          onClick={() => setShowFeatures(v => !v)}
          className="w-full flex items-center justify-between p-3 glass rounded-xl text-xs"
        >
          <span className="flex items-center gap-2 font-medium">
            <Shield className="w-4 h-4 text-[var(--c-primary)]" />
            الخدمات ({lot.features.length})
          </span>
          <ChevronDown className={`w-4 h-4 text-[var(--c-muted)] transition-transform ${showFeatures ? 'rotate-180' : ''}`} />
        </button>
        <AnimatePresence>
          {showFeatures && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap gap-1.5 mt-2">
                {lot.features.map(f => (
                  <span key={f} className="tag">{f}</span>
                ))}
                {lot.hasEVCharging && <span className="tag" style={{ background: 'rgba(56,189,248,0.08)', color: '#38bdf8', borderColor: 'rgba(56,189,248,0.15)' }}>⚡ شحن كهربائي</span>}
                {lot.hasDisabledAccess && <span className="tag" style={{ background: 'rgba(168,85,247,0.08)', color: '#a855f7', borderColor: 'rgba(168,85,247,0.15)' }}>♿ ذوي الاحتياجات</span>}
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs text-[var(--c-muted)]">
                <Phone className="w-3.5 h-3.5" /> {lot.contactPhone}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Location Map */}
      <div className="px-4 mt-3">
        <button
          onClick={() => setShowMap(v => !v)}
          className="w-full flex items-center justify-between p-3 glass rounded-xl text-xs"
        >
          <span className="flex items-center gap-2 font-medium">
            <Navigation className="w-4 h-4 text-[var(--c-info)]" />
            الموقع على الخريطة
          </span>
          <ChevronDown className={`w-4 h-4 text-[var(--c-muted)] transition-transform ${showMap ? 'rotate-180' : ''}`} />
        </button>
        <AnimatePresence>
          {showMap && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mt-2"
            >
              <LeafletMap
                lots={[lot]}
                center={[lot.lat, lot.lng]}
                zoom={15}
                height="220px"
                showRoute
                targetLot={lot}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Floor Selector */}
      <div className="px-4 mt-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <Layers className="w-4 h-4 text-[var(--c-primary)]" />
            خريطة الطوابق
          </h3>
        </div>

        <div className="flex gap-2 overflow-x-auto hide-scroll mb-3">
          {floorStats.map(fs => (
            <button
              key={fs.floor}
              onClick={() => setSelectedFloor(fs.floor)}
              className={`flex-shrink-0 px-4 py-2 rounded-xl text-xs font-medium transition-all border ${
                selectedFloor === fs.floor
                  ? 'bg-[var(--c-primary)]/10 border-[var(--c-primary)]/30 text-[var(--c-primary)]'
                  : 'bg-[var(--c-surface)] border-[var(--c-border)] text-[var(--c-muted)]'
              }`}
            >
              <div className="font-bold">الطابق {fs.floor}</div>
              <div className="text-[9px] mt-0.5">
                <span style={{ color: fs.available > 0 ? '#00e676' : '#ef4444' }}>{fs.available}</span>
                <span className="text-[var(--c-muted)]"> / {fs.total}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Floor Map */}
        <div className="glass rounded-2xl p-3">
          <ParkingFloorMap
            spots={floorSpots}
            selectedSpot={selectedSpot}
            onSelectSpot={(spot: ParkingSpot) => {
              setSelectedSpot(spot);
              setShowBooking(true);
            }}
          />
        </div>
      </div>

      {/* Selected Spot + Booking */}
      <AnimatePresence>
        {showBooking && selectedSpot && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-0 left-0 right-0 z-40 max-w-lg mx-auto"
          >
            <div className="glass-heavy rounded-t-3xl p-5 shadow-2xl shadow-black/40 border-t border-[var(--c-primary)]/20">
              {/* Spot info */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[var(--c-primary)]/10 border border-[var(--c-primary)]/20 flex items-center justify-center text-xl">🅿️</div>
                  <div>
                    <div className="font-bold text-sm">المكان {selectedSpot.number}</div>
                    <div className="text-[10px] text-[var(--c-muted)]">الطابق {selectedSpot.floor} • القسم {selectedSpot.section}</div>
                  </div>
                </div>
                <button onClick={() => { setShowBooking(false); setSelectedSpot(null); }} className="p-2 rounded-xl glass text-[var(--c-muted)]">✕</button>
              </div>

              {/* Tier */}
              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => { setBookingTier('normal'); setDuration(60); }}
                  className={`flex-1 p-2.5 rounded-xl text-xs font-medium transition-all border ${
                    bookingTier === 'normal' ? 'bg-[var(--c-primary)]/10 border-[var(--c-primary)]/30 text-[var(--c-primary)]' : 'glass text-[var(--c-muted)]'
                  }`}
                >
                  🕐 عادي
                </button>
                <button
                  onClick={() => { setBookingTier('vip'); setDuration(1440); }}
                  className={`flex-1 p-2.5 rounded-xl text-xs font-medium transition-all border ${
                    bookingTier === 'vip' ? 'bg-[var(--c-accent)]/10 border-[var(--c-accent)]/30 text-[var(--c-accent)]' : 'glass text-[var(--c-muted)]'
                  }`}
                >
                  👑 VIP
                </button>
              </div>

              {/* Duration */}
              <div className="flex gap-2 mb-4 overflow-x-auto hide-scroll">
                {currentDurations.map(d => (
                  <button
                    key={d}
                    onClick={() => setDuration(d)}
                    className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-medium transition-all border ${
                      duration === d
                        ? 'bg-[var(--c-primary)]/10 border-[var(--c-primary)]/30 text-[var(--c-primary)]'
                        : 'bg-[var(--c-surface)] border-[var(--c-border)] text-[var(--c-muted)]'
                    }`}
                  >
                    {formatDuration(d)}
                  </button>
                ))}
              </div>

              {/* Vehicle */}
              <div className="flex gap-2 mb-4">
                {(['car', 'motorcycle', 'truck'] as VehicleType[]).map(vt => (
                  <button
                    key={vt}
                    onClick={() => setVehicleType(vt)}
                    className={`flex-1 p-2 rounded-xl text-[11px] font-medium transition-all border ${
                      vehicleType === vt
                        ? 'bg-[var(--c-primary)]/10 border-[var(--c-primary)]/30 text-[var(--c-primary)]'
                        : 'bg-[var(--c-surface)] border-[var(--c-border)] text-[var(--c-muted)]'
                    }`}
                  >
                    {VEHICLE_ICONS[vt]} {VEHICLE_LABELS[vt]}
                  </button>
                ))}
              </div>

              {/* Price + Book */}
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <div className="text-[10px] text-[var(--c-muted)]">المبلغ الإجمالي</div>
                  <div className="text-xl font-bold text-grad">{totalPrice} <span className="text-xs">دج</span></div>
                </div>
                <button
                  onClick={handleBook}
                  disabled={!!activeBooking}
                  className="px-8 py-3 rounded-2xl grad-primary text-black font-bold text-sm shadow-lg shadow-[var(--c-primary)]/20 disabled:opacity-40 transition-all hover:shadow-xl hover:shadow-[var(--c-primary)]/30 active:scale-95"
                >
                  {activeBooking ? 'لديك حجز' : 'احجز الآن'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ParkingDetailPage;
