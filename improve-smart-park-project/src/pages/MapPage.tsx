import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import LeafletMap from '@/components/LeafletMap';
import { WILAYAS } from '@/data/parkingData';
import { motion } from 'framer-motion';
import { MapPin, Navigation, Search } from 'lucide-react';

const MapPage = () => {
  const navigate = useNavigate();
  const { getLotsWithDistance, userLocation, selectedWilaya, setSelectedWilaya } = useApp();
  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const allLots = useMemo(() => getLotsWithDistance(), [getLotsWithDistance]);

  const filteredLots = useMemo(() => {
    let lots = allLots;
    if (selectedWilaya) lots = lots.filter(l => l.wilayaCode === selectedWilaya);
    if (search) lots = lots.filter(l =>
      l.nameAr.includes(search) || l.wilaya.includes(search) || l.address.includes(search)
    );
    return lots.slice(0, 100);
  }, [allLots, selectedWilaya, search]);

  const mapCenter = useMemo((): [number, number] => {
    if (selectedWilaya) {
      const w = WILAYAS.find(w => w.code === selectedWilaya);
      if (w) return [w.lat, w.lng];
    }
    if (userLocation) return [userLocation.lat, userLocation.lng];
    return [28.0, 3.0]; // Center of Algeria
  }, [selectedWilaya, userLocation]);

  const mapZoom = selectedWilaya ? 12 : 5;

  return (
    <div className="min-h-screen pb-24 relative">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-20 p-4 flex items-center gap-2">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-1 glass-strong rounded-2xl p-3 flex items-center gap-3"
        >
          <MapPin className="w-5 h-5 text-primary" />
          <div className="flex-1">
            <h1 className="text-sm font-bold text-dark-text">🗺️ خريطة الجزائر</h1>
            <p className="text-[10px] text-dark-muted">{filteredLots.length} موقف • {selectedWilaya ? WILAYAS.find(w => w.code === selectedWilaya)?.name : '48 ولاية'}</p>
          </div>
          <button
            onClick={() => setShowSearch(!showSearch)}
            className="p-2 rounded-xl glass hover:bg-primary/10 transition-all"
          >
            <Search className="w-4 h-4 text-dark-muted" />
          </button>
          {userLocation && (
            <button
              onClick={() => { setSelectedWilaya(null); }}
              className="p-2 rounded-xl glass hover:bg-primary/10 transition-all"
            >
              <Navigation className="w-4 h-4 text-primary" />
            </button>
          )}
        </motion.div>
      </div>

      {/* Search overlay */}
      {showSearch && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-20 left-4 right-4 z-20 glass-strong rounded-2xl p-3 space-y-2"
        >
          <input
            type="text"
            placeholder="ابحث عن ولاية أو موقف..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-3 text-sm text-dark-text placeholder:text-dark-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/40"
            dir="rtl"
            autoFocus
          />
          <div className="flex flex-wrap gap-1 max-h-40 overflow-y-auto scrollbar-hide">
            <button
              onClick={() => { setSelectedWilaya(null); setShowSearch(false); }}
              className={`px-2 py-1 rounded-lg text-[10px] transition-all ${!selectedWilaya ? 'bg-primary text-white' : 'text-dark-muted hover:bg-dark-bg'}`}
            >
              🇩🇿 الكل
            </button>
            {WILAYAS.map(w => (
              <button
                key={w.code}
                onClick={() => { setSelectedWilaya(w.code); setShowSearch(false); setSearch(''); }}
                className={`px-2 py-1 rounded-lg text-[10px] transition-all ${selectedWilaya === w.code ? 'bg-primary text-white' : 'text-dark-muted hover:bg-dark-bg hover:text-dark-text'}`}
              >
                {w.name}
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Full Screen Map */}
      <div className="absolute inset-0 pb-20">
        <LeafletMap
          lots={filteredLots}
          onSelectLot={(lot) => navigate(`/parking/${lot.id}`)}
          center={mapCenter}
          zoom={mapZoom}
          height="100%"
        />
      </div>

      {/* Bottom Stats Bar */}
      <div className="absolute bottom-20 left-4 right-4 z-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-strong rounded-2xl p-3 flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="text-sm font-bold text-primary">{filteredLots.reduce((s, l) => s + l.availableSpots, 0)}</div>
              <div className="text-[9px] text-dark-muted">مكان حر</div>
            </div>
            <div className="w-px h-8 bg-dark-border" />
            <div className="text-center">
              <div className="text-sm font-bold text-dark-text">{filteredLots.length}</div>
              <div className="text-[9px] text-dark-muted">موقف</div>
            </div>
            <div className="w-px h-8 bg-dark-border" />
            <div className="text-center">
              <div className="text-sm font-bold text-accent">{Math.min(...filteredLots.map(l => l.pricePerHour))} دج</div>
              <div className="text-[9px] text-dark-muted">أقل سعر</div>
            </div>
          </div>
          {selectedWilaya && (
            <button
              onClick={() => setSelectedWilaya(null)}
              className="px-3 py-1.5 rounded-lg bg-primary/20 text-primary text-[11px] font-bold"
            >
              🇩🇿 كل الولايات
            </button>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default MapPage;
