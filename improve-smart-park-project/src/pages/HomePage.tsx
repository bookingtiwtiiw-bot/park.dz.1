import { useState, useMemo, useCallback } from 'react';
import { Search, MapPin, TrendingUp, Filter, ChevronDown, Navigation, Star, Zap, Bell, X } from 'lucide-react';
import { WILAYAS, ParkingLot, CATEGORY_LABELS, calcDistance, formatDistance } from '@/data/parkingData';
import LeafletMap from '@/components/LeafletMap';
import { useApp } from '@/context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import BookingTimer from '@/components/BookingTimer';

const HomePage = () => {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'distance' | 'available' | 'price' | 'rating'>('distance');
  const [showFilters, setShowFilters] = useState(false);
  const [showWilayaList, setShowWilayaList] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [hoveredLot, setHoveredLot] = useState<string | null>(null);

  const {
    activeBooking, unreadCount, selectedWilaya, setSelectedWilaya,
    getLotsWithDistance, userLocation, nightMode, nightModeUnlocked, favorites, toggleFavorite
  } = useApp();
  const navigate = useNavigate();

  const allLots = useMemo(() => getLotsWithDistance(), [getLotsWithDistance]);

  const filtered = useMemo(() => {
    let lots = allLots;
    if (selectedWilaya) lots = lots.filter(l => l.wilayaCode === selectedWilaya);
    if (categoryFilter) lots = lots.filter(l => l.category === categoryFilter);
    if (search) {
      lots = lots.filter(l =>
        l.nameAr.includes(search) || l.wilaya.includes(search) ||
        l.name.toLowerCase().includes(search.toLowerCase()) ||
        l.address.includes(search)
      );
    }
    if (sortBy === 'available') lots = [...lots].sort((a, b) => b.availableSpots - a.availableSpots);
    else if (sortBy === 'price') lots = [...lots].sort((a, b) => a.pricePerHour - b.pricePerHour);
    else if (sortBy === 'rating') lots = [...lots].sort((a, b) => b.rating - a.rating);
    else lots = [...lots].sort((a, b) => a.distanceValue - b.distanceValue);
    return lots;
  }, [search, sortBy, allLots, selectedWilaya, categoryFilter]);

  const displayLots = filtered.slice(0, 30);
  const totalAvailable = allLots.reduce((s, l) => s + l.availableSpots, 0);
  const totalSpots = allLots.reduce((s, l) => s + l.totalSpots, 0);
  const occupancyRate = Math.round((1 - totalAvailable / totalSpots) * 100);
  const selectedWilayaName = selectedWilaya ? WILAYAS.find(w => w.code === selectedWilaya)?.name : null;

  const mapCenter = useMemo((): [number, number] => {
    if (selectedWilaya) {
      const w = WILAYAS.find(w => w.code === selectedWilaya);
      if (w) return [w.lat, w.lng];
    }
    if (userLocation) return [userLocation.lat, userLocation.lng];
    return [28.0, 3.0];
  }, [selectedWilaya, userLocation]);

  const mapZoom = selectedWilaya ? 12 : 5;

  const handleSelectLot = useCallback((lot: ParkingLot) => {
    navigate(`/parking/${lot.id}`);
  }, [navigate]);

  const categories = [
    { key: 'mall', icon: '🛒', label: 'تسوق' },
    { key: 'hospital', icon: '🏥', label: 'مستشفى' },
    { key: 'airport', icon: '✈️', label: 'مطار' },
    { key: 'university', icon: '🎓', label: 'جامعة' },
    { key: 'downtown', icon: '🏢', label: 'مدينة' },
    { key: 'hotel', icon: '🏨', label: 'فندق' },
    { key: 'station', icon: '🚉', label: 'محطة' },
    { key: 'mosque', icon: '🕌', label: 'مسجد' },
    { key: 'market', icon: '🏪', label: 'سوق' },
    { key: 'stadium', icon: '🏟️', label: 'ملعب' },
  ];

  const getDistToUser = (lot: ParkingLot) => {
    if (!userLocation) return null;
    const d = calcDistance(userLocation.lat, userLocation.lng, lot.lat, lot.lng);
    return formatDistance(d);
  };

  return (
    <div className="min-h-[100dvh] pb-28">
      {/* ── Hero Header ── */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--c-primary)]/[0.06] to-transparent pointer-events-none" />
        <div className="relative px-5 pt-6 pb-2">
          {/* Top bar */}
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between mb-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl grad-primary flex items-center justify-center text-lg shadow-lg shadow-[var(--c-primary)]/20">
                🅿️
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight leading-tight">
                  Smart <span className="text-grad">Park</span>
                  <span className="text-[10px] text-[var(--c-accent)] mr-1.5 font-semibold bg-[var(--c-accent)]/10 px-1.5 py-0.5 rounded-full border border-[var(--c-accent)]/20">DZ</span>
                </h1>
                <p className="text-[10px] text-[var(--c-muted)] flex items-center gap-1">
                  <span>🇩🇿</span> {allLots.length} موقف ذكي • 58 ولاية
                  {nightMode && <span className="text-purple-400 mr-1">🌙 ليلي</span>}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate('/profile')}
                className="relative p-2.5 rounded-2xl glass hover:bg-white/5 transition-all"
              >
                <Bell className="w-4.5 h-4.5 text-[var(--c-muted)]" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full bg-[var(--c-danger)] text-white text-[9px] font-bold flex items-center justify-center px-1">
                    {unreadCount}
                  </span>
                )}
              </button>
            </div>
          </motion.div>

          {/* Night Mode Banner */}
          <AnimatePresence>
            {nightMode && nightModeUnlocked && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-3 p-3 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-xl bg-purple-500/20 flex items-center justify-center">🌙</div>
                <div className="flex-1">
                  <div className="text-xs font-bold text-purple-200">الوضع الليلي مفعّل</div>
                  <div className="text-[10px] text-purple-300/60">وصول مصرّح - سحب السيارات فقط</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Live Stats Cards */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="grid grid-cols-4 gap-2 mb-4"
          >
            {[
              { val: totalAvailable.toLocaleString(), label: 'مكان متاح', color: '#00e676', icon: '🅿️' },
              { val: allLots.length.toString(), label: 'موقف', color: '#38bdf8', icon: '📍' },
              { val: '58', label: 'ولاية', color: '#fbbf24', icon: '🇩🇿' },
              {
                val: `${occupancyRate}%`, label: 'إشغال',
                color: occupancyRate > 80 ? '#ef4444' : occupancyRate > 50 ? '#fbbf24' : '#00e676',
                icon: occupancyRate > 80 ? '🔴' : occupancyRate > 50 ? '🟡' : '🟢'
              },
            ].map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.05 + i * 0.05 }}
                className="glass rounded-2xl p-2.5 text-center relative overflow-hidden group"
              >
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: `radial-gradient(circle at center, ${s.color}08, transparent)` }} />
                <div className="text-[10px] mb-0.5">{s.icon}</div>
                <div className="text-base font-bold" style={{ color: s.color }}>{s.val}</div>
                <div className="text-[8px] text-[var(--c-muted)] mt-0.5">{s.label}</div>
              </motion.div>
            ))}
          </motion.div>

          {/* Search */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="relative mb-3"
          >
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--c-muted)]" />
            <input
              type="text"
              placeholder="ابحث بالولاية، اسم الموقف..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-[var(--c-surface)] border border-[var(--c-border)] rounded-2xl pl-11 pr-4 py-3 text-sm text-[var(--c-text)] placeholder:text-[var(--c-muted)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--c-primary)]/30 transition-all"
              dir="rtl"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-white/5">
                <X className="w-3.5 h-3.5 text-[var(--c-muted)]" />
              </button>
            )}
          </motion.div>

          {/* Category Pills */}
          <div className="flex gap-2 overflow-x-auto hide-scroll pb-2">
            {categories.map(c => (
              <button
                key={c.key}
                onClick={() => setCategoryFilter(prev => prev === c.key ? null : c.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium whitespace-nowrap transition-all border ${
                  categoryFilter === c.key
                    ? 'bg-[var(--c-primary)]/15 border-[var(--c-primary)]/30 text-[var(--c-primary)]'
                    : 'bg-[var(--c-surface)] border-[var(--c-border)] text-[var(--c-muted)] hover:border-[var(--c-primary)]/20'
                }`}
              >
                <span>{c.icon}</span>
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Active Booking */}
      <AnimatePresence>
        {activeBooking && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-5 mb-3"
          >
            <BookingTimer />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Wilaya Filter + Sort ── */}
      <div className="px-5 mb-3 flex items-center gap-2">
        <button
          onClick={() => setShowWilayaList(v => !v)}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all border ${
            selectedWilaya
              ? 'bg-[var(--c-primary)]/10 border-[var(--c-primary)]/30 text-[var(--c-primary)]'
              : 'glass text-[var(--c-muted)]'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" />
          {selectedWilayaName || 'كل الولايات'}
          <ChevronDown className={`w-3 h-3 transition-transform ${showWilayaList ? 'rotate-180' : ''}`} />
        </button>

        {selectedWilaya && (
          <button
            onClick={() => setSelectedWilaya(null)}
            className="p-2 rounded-xl glass text-[var(--c-muted)] hover:text-[var(--c-danger)] transition-all"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        <div className="flex-1" />

        <button
          onClick={() => setShowFilters(v => !v)}
          className="flex items-center gap-1 px-3 py-2 rounded-xl glass text-[var(--c-muted)] text-xs font-medium"
        >
          <Filter className="w-3.5 h-3.5" />
          ترتيب
        </button>
      </div>

      {/* Sort Options */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-5 mb-3"
          >
            <div className="flex gap-2 flex-wrap">
              {[
                { key: 'distance', label: '📏 الأقرب', icon: Navigation },
                { key: 'available', label: '🅿️ الأكثر توفراً', icon: Zap },
                { key: 'price', label: '💰 الأرخص', icon: TrendingUp },
                { key: 'rating', label: '⭐ الأعلى تقييماً', icon: Star },
              ].map(s => (
                <button
                  key={s.key}
                  onClick={() => setSortBy(s.key as typeof sortBy)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-medium transition-all border ${
                    sortBy === s.key
                      ? 'bg-[var(--c-primary)]/10 border-[var(--c-primary)]/30 text-[var(--c-primary)]'
                      : 'bg-[var(--c-surface)] border-[var(--c-border)] text-[var(--c-muted)]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Wilaya Dropdown */}
      <AnimatePresence>
        {showWilayaList && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-5 mb-3 overflow-hidden"
          >
            <div className="glass rounded-2xl p-3 max-h-60 overflow-y-auto hide-scroll">
              <div className="grid grid-cols-3 gap-1.5">
                {WILAYAS.map(w => {
                  const lotCount = allLots.filter(l => l.wilayaCode === w.code).length;
                  return (
                    <button
                      key={w.code}
                      onClick={() => { setSelectedWilaya(w.code); setShowWilayaList(false); }}
                      className={`flex items-center gap-1 px-2 py-1.5 rounded-lg text-[10px] font-medium transition-all ${
                        selectedWilaya === w.code
                          ? 'bg-[var(--c-primary)]/15 text-[var(--c-primary)]'
                          : 'hover:bg-white/5 text-[var(--c-muted)]'
                      }`}
                    >
                      <span className="text-[9px] text-[var(--c-primary)] font-bold w-5">{w.code}</span>
                      <span className="truncate flex-1 text-right">{w.name}</span>
                      <span className="text-[8px] opacity-50">{lotCount}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Interactive Map ── */}
      <div className="px-5 mb-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-[var(--c-info)]/10 flex items-center justify-center text-[var(--c-info)]">
              <MapPin className="w-3.5 h-3.5" />
            </span>
            الخريطة التفاعلية
          </h2>
          <span className="text-[10px] text-[var(--c-muted)]">
            {filtered.length} موقف {selectedWilayaName ? `في ${selectedWilayaName}` : 'في الجزائر'}
          </span>
        </div>
        <LeafletMap
          lots={displayLots}
          onSelectLot={handleSelectLot}
          center={mapCenter}
          zoom={mapZoom}
          height="320px"
        />
      </div>

      {/* ── Parking List ── */}
      <div className="px-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-[var(--c-primary)]/10 flex items-center justify-center">🅿️</span>
            المواقف القريبة
          </h2>
          <span className="text-[10px] text-[var(--c-muted)] bg-[var(--c-surface)] px-2 py-1 rounded-full border border-[var(--c-border)]">
            {filtered.length} نتيجة
          </span>
        </div>

        <div className="space-y-2.5">
          {displayLots.map((lot, i) => {
            const distText = getDistToUser(lot);
            const availPct = lot.totalSpots > 0 ? lot.availableSpots / lot.totalSpots : 0;
            const statusColor = availPct > 0.3 ? '#00e676' : availPct > 0.1 ? '#fbbf24' : '#ef4444';
            const isFav = favorites.includes(lot.id);

            return (
              <motion.div
                key={lot.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.03, 0.3) }}
                onMouseEnter={() => setHoveredLot(lot.id)}
                onMouseLeave={() => setHoveredLot(null)}
                onClick={() => navigate(`/parking/${lot.id}`)}
                className={`glass rounded-2xl p-3.5 cursor-pointer transition-all duration-300 group relative overflow-hidden ${
                  hoveredLot === lot.id ? 'border-[var(--c-primary)]/30 shadow-lg shadow-[var(--c-primary)]/5' : ''
                }`}
              >
                {/* Hover glow */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-br from-[var(--c-primary)]/[0.03] to-transparent pointer-events-none" />

                <div className="relative flex gap-3">
                  {/* Icon */}
                  <div className="w-14 h-14 rounded-2xl bg-[var(--c-surface)] border border-[var(--c-border)] flex items-center justify-center text-2xl flex-shrink-0 relative">
                    {lot.image}
                    <div
                      className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[var(--c-card)]"
                      style={{ background: statusColor }}
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-1">
                      <h3 className="text-[13px] font-bold text-[var(--c-text)] leading-tight truncate ml-2">{lot.nameAr}</h3>
                      <button
                        onClick={e => { e.stopPropagation(); toggleFavorite(lot.id); }}
                        className="flex-shrink-0 p-0.5"
                      >
                        <span className={`text-sm ${isFav ? '' : 'opacity-30 grayscale'}`}>{isFav ? '❤️' : '🤍'}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2 mb-1.5 text-[10px] text-[var(--c-muted)]">
                      <span className="flex items-center gap-0.5">
                        <MapPin className="w-3 h-3" /> {lot.wilaya}
                      </span>
                      {distText && (
                        <span className="flex items-center gap-0.5">
                          <Navigation className="w-3 h-3" /> {distText}
                        </span>
                      )}
                      <span>⭐ {lot.rating}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <div className="w-16 h-1.5 rounded-full bg-[var(--c-surface)] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${availPct * 100}%`, background: statusColor }}
                          />
                        </div>
                        <span className="text-[10px] font-bold" style={{ color: statusColor }}>
                          {lot.availableSpots}
                        </span>
                        <span className="text-[9px] text-[var(--c-muted)]">/ {lot.totalSpots}</span>
                      </div>

                      <div className="flex-1" />

                      <span className="text-[11px] font-bold text-[var(--c-primary)]">
                        {lot.pricePerHour} <span className="text-[9px] font-normal text-[var(--c-muted)]">دج/سا</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex gap-1.5 mt-2 flex-wrap">
                  {lot.hasEVCharging && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-green-500/10 text-green-400 border border-green-500/15">⚡ شحن</span>
                  )}
                  {lot.hasDisabledAccess && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/15">♿ ذوي الاحتياجات</span>
                  )}
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/15">
                    🏢 {lot.floors} {lot.floors > 1 ? 'طوابق' : 'طابق'}
                  </span>
                  {(CATEGORY_LABELS as Record<string, string>)[lot.category] && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[var(--c-accent)]/10 text-[var(--c-accent)] border border-[var(--c-accent)]/15">
                      {(CATEGORY_LABELS as Record<string, string>)[lot.category]}
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12">
            <div className="text-4xl mb-3 anim-float">🔍</div>
            <p className="text-sm text-[var(--c-muted)]">لا توجد نتائج مطابقة</p>
          </div>
        )}

        {filtered.length > 30 && (
          <div className="text-center py-4">
            <p className="text-xs text-[var(--c-muted)]">عرض {displayLots.length} من {filtered.length} موقف</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;
