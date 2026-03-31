import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Wallet, Plus, Clock, CreditCard } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const WalletPage = () => {
  const { walletBalance, addWalletBalance, bookingHistory, loyaltyPoints } = useApp();
  const [showRecharge, setShowRecharge] = useState(false);

  const rechargeAmounts = [500, 1000, 2000, 5000, 10000];

  const handleRecharge = (amount: number) => {
    addWalletBalance(amount);
    setShowRecharge(false);
    toast.success(`تم شحن ${amount} دج بنجاح! 💰`);
  };

  const totalSpent = bookingHistory.reduce((s, b) => s + b.totalCost, 0);

  return (
    <div className="min-h-[100dvh] pb-28 px-5 pt-6">
      <h1 className="text-xl font-bold mb-5 flex items-center gap-2">
        <span className="w-8 h-8 rounded-xl bg-[var(--c-accent)]/10 flex items-center justify-center">
          <Wallet className="w-4 h-4 text-[var(--c-accent)]" />
        </span>
        المحفظة
      </h1>

      {/* Balance Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl p-6 mb-5"
        style={{
          background: 'linear-gradient(135deg, #0f1729 0%, #1a2a40 50%, #0d1b2e 100%)',
          border: '1px solid rgba(251, 191, 36, 0.15)',
        }}
      >
        <div className="absolute top-0 left-0 w-32 h-32 rounded-full bg-[var(--c-accent)]/5 -translate-x-1/2 -translate-y-1/2 blur-2xl" />
        <div className="absolute bottom-0 right-0 w-40 h-40 rounded-full bg-[var(--c-primary)]/5 translate-x-1/3 translate-y-1/3 blur-3xl" />

        <div className="relative">
          <div className="text-xs text-[var(--c-muted)] mb-1 flex items-center gap-1">
            <CreditCard className="w-3.5 h-3.5" />
            الرصيد الحالي
          </div>
          <div className="text-4xl font-bold text-grad-gold mb-4">
            {walletBalance.toLocaleString()} <span className="text-lg">دج</span>
          </div>

          <div className="flex gap-3">
            <div className="flex-1">
              <div className="text-[10px] text-[var(--c-muted)]">المصروف</div>
              <div className="text-sm font-bold text-[var(--c-danger)]">{totalSpent.toLocaleString()} دج</div>
            </div>
            <div className="flex-1">
              <div className="text-[10px] text-[var(--c-muted)]">النقاط</div>
              <div className="text-sm font-bold text-[var(--c-accent)]">{loyaltyPoints} 🏆</div>
            </div>
            <div className="flex-1">
              <div className="text-[10px] text-[var(--c-muted)]">الحجوزات</div>
              <div className="text-sm font-bold text-[var(--c-info)]">{bookingHistory.length}</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Recharge */}
      <button
        onClick={() => setShowRecharge(v => !v)}
        className="w-full py-3 rounded-2xl grad-gold text-black font-bold text-sm shadow-lg shadow-[var(--c-accent)]/20 flex items-center justify-center gap-2 mb-5"
      >
        <Plus className="w-4 h-4" />
        شحن الرصيد
      </button>

      {showRecharge && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="glass rounded-2xl p-4 mb-5 overflow-hidden"
        >
          <div className="text-xs font-bold mb-3">اختر مبلغ الشحن</div>
          <div className="grid grid-cols-3 gap-2">
            {rechargeAmounts.map(amount => (
              <button
                key={amount}
                onClick={() => handleRecharge(amount)}
                className="py-3 rounded-xl bg-[var(--c-surface)] border border-[var(--c-border)] text-sm font-bold text-[var(--c-accent)] hover:border-[var(--c-accent)]/30 hover:bg-[var(--c-accent)]/5 transition-all"
              >
                {amount.toLocaleString()} دج
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Transaction History */}
      <div className="glass rounded-2xl p-4">
        <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
          <Clock className="w-4 h-4 text-[var(--c-muted)]" />
          سجل المعاملات
        </h3>
        {bookingHistory.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-3xl mb-2 anim-float">💰</div>
            <p className="text-xs text-[var(--c-muted)]">لا توجد معاملات بعد</p>
          </div>
        ) : (
          <div className="space-y-2">
            {bookingHistory.slice(0, 10).map((b, i) => (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className="flex items-center gap-3 py-2 border-b border-[var(--c-border)]/50 last:border-0"
              >
                <div className="w-9 h-9 rounded-lg bg-[var(--c-danger)]/10 flex items-center justify-center text-base">💸</div>
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-bold truncate">{b.lotName}</div>
                  <div className="text-[9px] text-[var(--c-muted)]">{b.spotNumber} • {b.tier === 'vip' ? '👑 VIP' : 'عادي'}</div>
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold text-[var(--c-danger)]">-{b.totalCost} دج</div>
                  <div className="text-[8px] text-[var(--c-muted)]">+{Math.floor(b.totalCost * 0.1)} نقطة</div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WalletPage;
