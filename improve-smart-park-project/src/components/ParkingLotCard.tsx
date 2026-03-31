import { MapPin, Star, Clock, Car, ArrowUpRight, Heart } from 'lucide-react';
import { ParkingLot } from '@/data/parkingData';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';

const ParkingLotCard = ({ lot, index = 0 }: { lot: ParkingLot; index?: number }) => {
  const navigate = useNavigate();
  const { favorites, toggleFavorite } = useApp();
  const isFav = favorites.includes(lot.id);
  const availPercent = (lot.availableSpots / lot.totalSpots) * 100;
  const isLow = availPercent < 10;
  const isMedium = availPercent < 30;

  const statusColor = isLow ? 'text-danger' : isMedium ? 'text-accent' : 'text-primary';
  const statusBg = isLow ? 'bg-danger/15 border-danger/30' : isMedium ? 'bg-accent/15 border-accent/30' : 'bg-primary/15 border-primary/30';
  const barColor = isLow ? 'bg-danger' : isMedium ? 'bg-accent' : 'bg-primary';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, type: 'spring', stiffness: 300, damping: 30 }}
      className="glass rounded-2xl p-4 cursor-pointer hover:border-primary/30 transition-all group active:scale-[0.98] relative overflow-hidden"
    >
      {/* Subtle gradient decoration */}
      <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10 ${
        isLow ? 'bg-danger' : isMedium ? 'bg-accent' : 'bg-primary'
      }`} />

      <div className="relative" onClick={() => navigate(`/parking/${lot.id}`)}>
        {/* Top Row */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-start gap-3 flex-1">
            <div className="text-3xl mt-0.5 animate-float">{lot.image}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-dark-text text-sm group-hover:text-primary transition-colors truncate">
                  {lot.nameAr}
                </h3>
                <ArrowUpRight className="w-3.5 h-3.5 text-dark-muted opacity-0 group-hover:opacity-100 transition-all flex-shrink-0" />
              </div>
              <p className="text-[11px] text-dark-muted mt-0.5 line-clamp-1">{lot.address}</p>
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <div className="flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-primary" />
                  <span className="text-[11px] text-dark-muted font-medium">{lot.distance}</span>
                </div>
                <div className="flex items-center gap-0.5">
                  <Star className="w-3 h-3 text-accent" fill="#f59e0b" />
                  <span className="text-[11px] text-dark-muted font-medium">{lot.rating}</span>
                </div>
                <span className="text-[10px] text-dark-muted">• {lot.floors} طوابق</span>
                <span className="text-[9px] text-primary bg-primary/10 px-1.5 py-0.5 rounded-full">{lot.wilaya}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            <button
              onClick={e => { e.stopPropagation(); toggleFavorite(lot.id); }}
              className="p-1.5 rounded-lg hover:bg-dark-card transition-all"
            >
              <Heart className={`w-4 h-4 transition-all ${isFav ? 'text-danger fill-danger' : 'text-dark-muted'}`} />
            </button>
            <div className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${statusBg} ${statusColor}`}>
              {lot.availableSpots} حر
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="flex gap-1.5 mb-3 flex-wrap">
          {lot.features.slice(0, 3).map((f, i) => (
            <span key={i} className="px-2 py-0.5 rounded-lg bg-dark-card text-[9px] text-dark-muted border border-dark-border">
              {f}
            </span>
          ))}
          {lot.features.length > 3 && (
            <span className="px-2 py-0.5 rounded-lg bg-dark-card text-[9px] text-primary border border-dark-border">
              +{lot.features.length - 3}
            </span>
          )}
        </div>

        {/* Bottom Row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-dark-muted">
              <Car className="w-3.5 h-3.5" />
              <span className="text-[11px] font-medium">{lot.totalSpots} مكان</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-accent" />
              <span className="text-[11px] font-bold text-accent">{lot.pricePerHour} دج/سا</span>
            </div>
          </div>
          {isLow && (
            <span className="text-[10px] text-danger font-bold animate-pulse">⚡ ينفد قريباً</span>
          )}
        </div>

        {/* Availability bar */}
        <div className="mt-3 h-2 rounded-full bg-dark-card overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${availPercent}%` }}
            transition={{ delay: index * 0.06 + 0.3, duration: 0.8, ease: 'easeOut' }}
            className={`h-full rounded-full ${barColor}`}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default ParkingLotCard;
