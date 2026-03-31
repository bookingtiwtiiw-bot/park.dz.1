import { useApp } from '@/context/AppContext';
import { Clock, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const BookingTimer = () => {
  const { activeBooking, timeRemaining } = useApp();
  const navigate = useNavigate();

  if (!activeBooking) return null;

  const hours = Math.floor(timeRemaining / 3600);
  const mins = Math.floor((timeRemaining % 3600) / 60);
  const secs = timeRemaining % 60;
  const isUrgent = timeRemaining < 300 && timeRemaining > 0;
  const isExpired = timeRemaining <= 0;

  return (
    <div
      onClick={() => navigate('/my-car')}
      className={`rounded-2xl p-3.5 cursor-pointer transition-all relative overflow-hidden ${
        isExpired
          ? 'bg-[var(--c-danger)]/10 border border-[var(--c-danger)]/20'
          : isUrgent
          ? 'bg-[var(--c-accent)]/10 border border-[var(--c-accent)]/20'
          : 'bg-[var(--c-primary)]/8 border border-[var(--c-primary)]/15'
      }`}
    >
      {!isExpired && (
        <div className="absolute inset-0 anim-shimmer pointer-events-none" />
      )}
      <div className="relative flex items-center gap-3">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-lg ${
          isExpired ? 'bg-[var(--c-danger)]/20' : isUrgent ? 'bg-[var(--c-accent)]/20' : 'bg-[var(--c-primary)]/15'
        }`}>
          {isExpired ? '⏰' : '🚗'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-xs font-bold truncate">{activeBooking.lotName}</span>
            <span className="text-[9px] bg-white/5 px-1.5 py-0.5 rounded-full text-[var(--c-muted)]">
              {activeBooking.spotNumber}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-[var(--c-muted)]">
            <MapPin className="w-3 h-3" />
            <span>الطابق {activeBooking.spotFloor} • القسم {activeBooking.spotSection}</span>
          </div>
        </div>
        <div className="text-left">
          <div className={`text-lg font-bold font-mono tabular-nums ${
            isExpired ? 'text-[var(--c-danger)]' : isUrgent ? 'text-[var(--c-accent)]' : 'text-[var(--c-primary)]'
          }`}>
            {isExpired ? 'منتهي' : `${hours > 0 ? `${hours}:` : ''}${mins.toString().padStart(2,'0')}:${secs.toString().padStart(2,'0')}`}
          </div>
          <div className="text-[9px] text-[var(--c-muted)] flex items-center gap-0.5 justify-end">
            <Clock className="w-3 h-3" />
            متبقي
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingTimer;
