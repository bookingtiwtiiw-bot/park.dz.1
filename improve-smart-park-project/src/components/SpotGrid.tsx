import { ParkingSpot } from '@/data/parkingData';
import { motion } from 'framer-motion';
import { Car } from 'lucide-react';

interface SpotGridProps {
  spots: ParkingSpot[];
  onSelect: (spot: ParkingSpot) => void;
  selectedSpotId?: string;
}

const SpotGrid = ({ spots, onSelect, selectedSpotId }: SpotGridProps) => {
  const half = Math.ceil(spots.length / 2);
  const leftSpots = spots.slice(0, half);
  const rightSpots = spots.slice(half);

  const getSpotClass = (spot: ParkingSpot) => {
    if (spot.id === selectedSpotId) return 'spot-selected';
    if (spot.status === 'available') return 'spot-available cursor-pointer hover:scale-105';
    if (spot.status === 'reserved') return 'spot-reserved opacity-60';
    return 'spot-occupied opacity-40';
  };

  const SpotCell = ({ spot, i }: { spot: ParkingSpot; i: number }) => (
    <motion.button
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: i * 0.015 }}
      disabled={spot.status !== 'available'}
      onClick={() => spot.status === 'available' && onSelect(spot)}
      className={`relative w-full aspect-[1.6] rounded-lg flex flex-col items-center justify-center text-[9px] font-bold transition-all ${getSpotClass(spot)}`}
    >
      {spot.status === 'occupied' && <Car className="w-3.5 h-3.5 mb-0.5 opacity-60" />}
      {spot.status === 'reserved' && <span className="text-xs mb-0.5">🔒</span>}
      {spot.status === 'available' && <span className="text-xs mb-0.5">🅿️</span>}
      <span>{spot.number}</span>
    </motion.button>
  );

  return (
    <div className="relative">
      <div className="flex gap-2">
        {/* Left row */}
        <div className="flex-1 grid grid-cols-3 gap-1.5">
          {leftSpots.map((spot, i) => (
            <SpotCell key={spot.id} spot={spot} i={i} />
          ))}
        </div>

        {/* Road / aisle */}
        <div className="w-8 flex flex-col items-center justify-center relative">
          <div className="absolute inset-0 bg-dark-card/50 rounded-lg" />
          <div className="relative z-10 flex flex-col items-center gap-3 py-4">
            {Array.from({ length: Math.max(3, Math.ceil(leftSpots.length / 4)) }).map((_, i) => (
              <div key={i} className="w-1 h-4 bg-accent/40 rounded-full" />
            ))}
          </div>
          <div className="absolute bottom-2 text-[8px] text-dark-muted font-medium z-10">↕️</div>
        </div>

        {/* Right row */}
        <div className="flex-1 grid grid-cols-3 gap-1.5">
          {rightSpots.map((spot, i) => (
            <SpotCell key={spot.id} spot={spot} i={i + half} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default SpotGrid;
