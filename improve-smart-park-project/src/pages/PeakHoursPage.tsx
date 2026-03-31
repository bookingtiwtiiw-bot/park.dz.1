import { useMemo } from 'react';
import { peakHoursData, WILAYAS } from '@/data/parkingData';
import { useApp } from '@/context/AppContext';
import { BarChart3, MapPin, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

const PeakHoursPage = () => {
  const { getLotsWithDistance } = useApp();
  const allLots = useMemo(() => getLotsWithDistance(), [getLotsWithDistance]);

  const totalSpots = allLots.reduce((s, l) => s + l.totalSpots, 0);
  const totalAvail = allLots.reduce((s, l) => s + l.availableSpots, 0);
  const avgPrice = Math.round(allLots.reduce((s, l) => s + l.pricePerHour, 0) / allLots.length);
  const avgRating = (allLots.reduce((s, l) => s + l.rating, 0) / allLots.length).toFixed(1);
  const maxOccupancy = Math.max(...peakHoursData.map(d => d.occupancy));

  // Top wilayas by parking count
  const wilayaStats = WILAYAS.map(w => ({
    ...w,
    lotCount: allLots.filter(l => l.wilayaCode === w.code).length,
    spotCount: allLots.filter(l => l.wilayaCode === w.code).reduce((s, l) => s + l.totalSpots, 0),
    availCount: allLots.filter(l => l.wilayaCode === w.code).reduce((s, l) => s + l.availableSpots, 0),
  })).sort((a, b) => b.lotCount - a.lotCount).slice(0, 10);

  return (
    <div className="min-h-[100dvh] pb-28 px-5 pt-6">
      <h1 className="text-xl font-bold mb-5 flex items-center gap-2">
        <span className="w-8 h-8 rounded-xl bg-[var(--c-info)]/10 flex items-center justify-center">
          <BarChart3 className="w-4 h-4 text-[var(--c-info)]" />
        </span>
        إحصائيات
      </h1>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-2.5 mb-5">
        {[
          { val: totalSpots.toLocaleString(), label: 'إجمالي الأماكن', icon: '🅿️', color: '#00e676' },
          { val: totalAvail.toLocaleString(), label: 'أماكن متاحة', icon: '✅', color: '#38bdf8' },
          { val: `${avgPrice} دج`, label: 'متوسط السعر', icon: '💰', color: '#fbbf24' },
          { val: avgRating, label: 'متوسط التقييم', icon: '⭐', color: '#f472b6' },
        ].map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass rounded-2xl p-4 text-center"
          >
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className="text-lg font-bold" style={{ color: s.color }}>{s.val}</div>
            <div className="text-[10px] text-[var(--c-muted)] mt-0.5">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Peak Hours Chart */}
      <div className="glass rounded-2xl p-4 mb-5">
        <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
          <Clock className="w-4 h-4 text-[var(--c-accent)]" />
          ساعات الذروة
        </h3>
        <div className="flex items-end gap-1 h-36">
          {peakHoursData.map((d, i) => {
            const h = (d.occupancy / maxOccupancy) * 100;
            const color = d.occupancy > 80 ? '#ef4444' : d.occupancy > 50 ? '#fbbf24' : '#00e676';
            return (
              <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                <span className="text-[7px] text-[var(--c-muted)] opacity-0 group-hover:opacity-100 transition-opacity">
                  {d.occupancy}%
                </span>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${h}%` }}
                  transition={{ delay: i * 0.03, duration: 0.5, ease: 'easeOut' }}
                  className="w-full rounded-t-md relative group-hover:opacity-80 transition-opacity"
                  style={{ background: `linear-gradient(to top, ${color}40, ${color})`, minHeight: 2 }}
                />
                <span className="text-[7px] text-[var(--c-muted)] leading-none">
                  {d.hour.split(':')[0]}
                </span>
              </div>
            );
          })}
        </div>
        <div className="flex items-center justify-center gap-4 mt-3 text-[9px] text-[var(--c-muted)]">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#00e676]" /> هادئ</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#fbbf24]" /> متوسط</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#ef4444]" /> ذروة</span>
        </div>
      </div>

      {/* Top Wilayas */}
      <div className="glass rounded-2xl p-4">
        <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[var(--c-primary)]" />
          أكثر الولايات مواقف
        </h3>
        <div className="space-y-2">
          {wilayaStats.map((w, i) => {
            const pct = (w.lotCount / wilayaStats[0].lotCount) * 100;
            return (
              <motion.div
                key={w.code}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center gap-3"
              >
                <span className="text-[10px] font-bold text-[var(--c-primary)] w-5 text-center">{i + 1}</span>
                <span className="text-xs font-medium w-24 truncate">{w.name}</span>
                <div className="flex-1 h-2 rounded-full bg-[var(--c-surface)] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ delay: i * 0.04 + 0.2, duration: 0.5 }}
                    className="h-full rounded-full grad-primary"
                  />
                </div>
                <span className="text-[10px] font-bold text-[var(--c-primary)] w-6 text-left">{w.lotCount}</span>
                <span className="text-[9px] text-[var(--c-muted)] w-14 text-left">{w.spotCount} مكان</span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PeakHoursPage;
