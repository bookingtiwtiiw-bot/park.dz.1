import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ParkingSpot, VehicleType, BookingTier, calcDistance, formatDistance, parkingLots, isNightMode, validateNightCode, generateWithdrawalCode } from '@/data/parkingData';

interface UserVehicle {
  id: string;
  name: string;
  plate: string;
  type: VehicleType;
  color: string;
}

interface UserProfile {
  name: string;
  email: string;
  phone: string;
  licensePlate: string;
  vehicleType: VehicleType;
  vehicles: UserVehicle[];
  loyaltyPoints: number;
  totalBookings: number;
  memberSince: string;
}

export interface Booking {
  id: string;
  lotId: string;
  lotName: string;
  spotId: string;
  spotNumber: string;
  spotFloor: number;
  spotSection: string;
  spotX: number;
  spotY: number;
  startTime: Date;
  duration: number;
  endTime: Date;
  status: 'active' | 'completed' | 'expired';
  tier: BookingTier;
  vehicleType: VehicleType;
  totalCost: number;
  withdrawalCode: string;
  isNightBooking: boolean;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'warning' | 'info' | 'success' | 'error';
  timestamp: Date;
  read: boolean;
}

interface AppContextType {
  user: UserProfile | null;
  isLoggedIn: boolean;
  activeBooking: Booking | null;
  bookingHistory: Booking[];
  timeRemaining: number;
  notifications: Notification[];
  unreadCount: number;
  nightMode: boolean;
  nightModeUnlocked: boolean;
  nightUnlockType: 'emergency' | 'withdrawal' | null;
  favorites: string[];
  userLocation: { lat: number; lng: number } | null;
  selectedWilaya: number | null;
  loyaltyPoints: number;
  walletBalance: number;
  login: (profile: UserProfile) => void;
  logout: () => void;
  createBooking: (lotId: string, lotName: string, spot: ParkingSpot, duration: number, tier: BookingTier, vehicleType: VehicleType, totalCost: number) => void;
  cancelBooking: () => void;
  extendBooking: (minutes: number) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  unlockNightMode: (code: string) => { success: boolean; type: string };
  lockNightMode: () => void;
  toggleFavorite: (lotId: string) => void;
  setSelectedWilaya: (code: number | null) => void;
  getLotsWithDistance: () => typeof parkingLots;
  addLoyaltyPoints: (points: number) => void;
  addWalletBalance: (amount: number) => void;
  addVehicle: (vehicle: UserVehicle) => void;
  removeVehicle: (vehicleId: string) => void;
  rateParking: (lotId: string, rating: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('smartpark_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [activeBooking, setActiveBooking] = useState<Booking | null>(() => {
    const saved = localStorage.getItem('smartpark_booking');
    if (saved) {
      const booking = JSON.parse(saved);
      booking.startTime = new Date(booking.startTime);
      booking.endTime = new Date(booking.endTime);
      return booking;
    }
    return null;
  });

  const [bookingHistory, setBookingHistory] = useState<Booking[]>(() => {
    const saved = localStorage.getItem('smartpark_history');
    if (saved) {
      return JSON.parse(saved).map((b: Booking) => ({
        ...b,
        startTime: new Date(b.startTime),
        endTime: new Date(b.endTime),
      }));
    }
    return [];
  });

  const [timeRemaining, setTimeRemaining] = useState(0);
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem('smartpark_notifications');
    if (saved) {
      return JSON.parse(saved).map((n: Notification) => ({
        ...n,
        timestamp: new Date(n.timestamp),
      }));
    }
    return [];
  });

  const [warningShown, setWarningShown] = useState(false);
  const [nightMode, setNightMode] = useState(isNightMode());
  const [nightModeUnlocked, setNightModeUnlocked] = useState(false);
  const [nightUnlockType, setNightUnlockType] = useState<'emergency' | 'withdrawal' | null>(null);
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('smartpark_favorites');
    return saved ? JSON.parse(saved) : [];
  });
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedWilaya, setSelectedWilaya] = useState<number | null>(null);
  const [walletBalance, setWalletBalance] = useState(() => {
    const saved = localStorage.getItem('smartpark_wallet');
    return saved ? parseFloat(saved) : 5000;
  });

  const isLoggedIn = !!user;
  const unreadCount = notifications.filter(n => !n.read).length;
  const loyaltyPoints = user?.loyaltyPoints || 0;

  // Check night mode every minute
  useEffect(() => {
    const check = () => {
      const isNight = isNightMode();
      setNightMode(isNight);
      if (!isNight) {
        setNightModeUnlocked(false);
        setNightUnlockType(null);
      }
    };
    check();
    const interval = setInterval(check, 30000);
    return () => clearInterval(interval);
  }, []);

  // Get user geolocation
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        () => {
          setUserLocation({ lat: 36.752, lng: 3.042 });
        }
      );
    } else {
      setUserLocation({ lat: 36.752, lng: 3.042 });
    }
  }, []);

  const getLotsWithDistance = useCallback(() => {
    if (!userLocation) return parkingLots;
    return parkingLots.map(lot => {
      const dist = calcDistance(userLocation.lat, userLocation.lng, lot.lat, lot.lng);
      return {
        ...lot,
        distance: formatDistance(dist),
        distanceValue: dist,
      };
    }).sort((a, b) => a.distanceValue - b.distanceValue);
  }, [userLocation]);

  const addNotification = useCallback((title: string, message: string, type: Notification['type']) => {
    const notif: Notification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      title,
      message,
      type,
      timestamp: new Date(),
      read: false,
    };
    setNotifications(prev => {
      const updated = [notif, ...prev].slice(0, 50);
      localStorage.setItem('smartpark_notifications', JSON.stringify(updated));
      return updated;
    });
  }, []);

  useEffect(() => {
    if (!activeBooking) {
      setTimeRemaining(0);
      setWarningShown(false);
      return;
    }
    const tick = () => {
      const remaining = Math.max(0, Math.floor((activeBooking.endTime.getTime() - Date.now()) / 1000));
      setTimeRemaining(remaining);
      if (remaining <= 300 && remaining > 0 && !warningShown) {
        setWarningShown(true);
        addNotification(
          '⚠️ الوقت يقارب الانتهاء!',
          `متبقي ${Math.ceil(remaining / 60)} دقيقة على انتهاء حجزك للمكان ${activeBooking.spotNumber}`,
          'warning'
        );
      }
      if (remaining <= 0) {
        setActiveBooking(prev => prev ? { ...prev, status: 'expired' } : null);
      }
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [activeBooking, warningShown, addNotification]);

  const login = useCallback((profile: UserProfile) => {
    const fullProfile = {
      ...profile,
      vehicles: profile.vehicles || [],
      loyaltyPoints: profile.loyaltyPoints || 0,
      totalBookings: profile.totalBookings || 0,
      memberSince: profile.memberSince || new Date().toISOString(),
    };
    setUser(fullProfile);
    localStorage.setItem('smartpark_user', JSON.stringify(fullProfile));
    addNotification('مرحباً!', `أهلاً بك ${profile.name} في Smart Park DZ 🇩🇿`, 'success');
  }, [addNotification]);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('smartpark_user');
  }, []);

  const createBooking = useCallback((lotId: string, lotName: string, spot: ParkingSpot, duration: number, tier: BookingTier, vehicleType: VehicleType, totalCost: number) => {
    const now = new Date();
    const wdCode = generateWithdrawalCode();
    const booking: Booking = {
      id: `booking-${Date.now()}`,
      lotId,
      lotName,
      spotId: spot.id,
      spotNumber: spot.number,
      spotFloor: spot.floor,
      spotSection: spot.section,
      spotX: spot.x,
      spotY: spot.y,
      startTime: now,
      duration,
      endTime: new Date(now.getTime() + duration * 60 * 1000),
      status: 'active',
      tier,
      vehicleType,
      totalCost,
      withdrawalCode: wdCode,
      isNightBooking: isNightMode(),
    };
    setActiveBooking(booking);
    setWarningShown(false);
    localStorage.setItem('smartpark_booking', JSON.stringify(booking));

    // Deduct from wallet
    setWalletBalance(prev => {
      const newBal = Math.max(0, prev - totalCost);
      localStorage.setItem('smartpark_wallet', newBal.toString());
      return newBal;
    });

    // Add loyalty points (10% of cost)
    const points = Math.floor(totalCost * 0.1);
    if (user) {
      setUser(prev => {
        if (!prev) return prev;
        const updated = {
          ...prev,
          loyaltyPoints: prev.loyaltyPoints + points,
          totalBookings: prev.totalBookings + 1,
        };
        localStorage.setItem('smartpark_user', JSON.stringify(updated));
        return updated;
      });
    }

    const tierLabel = tier === 'vip' ? '👑 VIP' : '';
    addNotification(
      '✅ تم الحجز بنجاح!',
      `${tierLabel} المكان ${spot.number} في ${lotName} لمدة ${duration >= 60 ? `${Math.floor(duration / 60)} ساعة` : `${duration} دقيقة`} | كود السحب: ${wdCode} | +${points} نقطة`,
      'success'
    );
  }, [addNotification, user]);

  const cancelBooking = useCallback(() => {
    if (activeBooking) {
      const completed = { ...activeBooking, status: 'completed' as const };
      setBookingHistory(prev => {
        const updated = [completed, ...prev];
        localStorage.setItem('smartpark_history', JSON.stringify(updated));
        return updated;
      });
      addNotification('🏁 تم إنهاء الحجز', `حجزك للمكان ${activeBooking.spotNumber} تم إنهاؤه`, 'info');
    }
    setActiveBooking(null);
    setWarningShown(false);
    localStorage.removeItem('smartpark_booking');
  }, [activeBooking, addNotification]);

  const extendBooking = useCallback((minutes: number) => {
    setActiveBooking(prev => {
      if (!prev) return null;
      const newEnd = new Date(prev.endTime.getTime() + minutes * 60 * 1000);
      const updated = { ...prev, endTime: newEnd, duration: prev.duration + minutes, status: 'active' as const };
      localStorage.setItem('smartpark_booking', JSON.stringify(updated));
      return updated;
    });
    setWarningShown(false);
    addNotification('⏰ تم التمديد', `تم تمديد الحجز ${minutes} دقيقة إضافية`, 'success');
  }, [addNotification]);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications(prev => {
      const updated = prev.map(n => n.id === id ? { ...n, read: true } : n);
      localStorage.setItem('smartpark_notifications', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
    localStorage.removeItem('smartpark_notifications');
  }, []);

  const unlockNightMode = useCallback((code: string): { success: boolean; type: string } => {
    const result = validateNightCode(code, activeBooking?.withdrawalCode);
    if (result.valid) {
      setNightModeUnlocked(true);
      setNightUnlockType(result.type as 'emergency' | 'withdrawal');
      if (result.type === 'emergency') {
        addNotification('🚨 وضع الطوارئ', 'تم فتح التطبيق بكود طوارئ - تم تسجيل الحدث', 'warning');
      } else {
        addNotification('🔓 سحب السيارة', 'تم التحقق من كود السحب بنجاح', 'success');
      }
      return { success: true, type: result.type };
    }
    addNotification('❌ كود خاطئ', 'الكود المدخل غير صحيح. استخدم كود الطوارئ أو كود سحب السيارة', 'error');
    return { success: false, type: 'invalid' };
  }, [addNotification, activeBooking]);

  const lockNightMode = useCallback(() => {
    setNightModeUnlocked(false);
    setNightUnlockType(null);
  }, []);

  const toggleFavorite = useCallback((lotId: string) => {
    setFavorites(prev => {
      const updated = prev.includes(lotId) ? prev.filter(id => id !== lotId) : [...prev, lotId];
      localStorage.setItem('smartpark_favorites', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const addLoyaltyPoints = useCallback((points: number) => {
    setUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev, loyaltyPoints: prev.loyaltyPoints + points };
      localStorage.setItem('smartpark_user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const addWalletBalance = useCallback((amount: number) => {
    setWalletBalance(prev => {
      const updated = prev + amount;
      localStorage.setItem('smartpark_wallet', updated.toString());
      return updated;
    });
  }, []);

  const addVehicle = useCallback((vehicle: UserVehicle) => {
    setUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev, vehicles: [...prev.vehicles, vehicle] };
      localStorage.setItem('smartpark_user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const removeVehicle = useCallback((vehicleId: string) => {
    setUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev, vehicles: prev.vehicles.filter(v => v.id !== vehicleId) };
      localStorage.setItem('smartpark_user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const rateParking = useCallback((_lotId: string, _rating: number) => {
    addNotification('⭐ شكراً لتقييمك!', 'تم حفظ تقييمك بنجاح', 'success');
  }, [addNotification]);

  return (
    <AppContext.Provider value={{
      user, isLoggedIn, activeBooking, bookingHistory, timeRemaining,
      notifications, unreadCount, nightMode, nightModeUnlocked, nightUnlockType, favorites,
      userLocation, selectedWilaya, loyaltyPoints, walletBalance,
      login, logout, createBooking, cancelBooking, extendBooking,
      markNotificationRead, clearNotifications, unlockNightMode, lockNightMode, toggleFavorite,
      setSelectedWilaya, getLotsWithDistance, addLoyaltyPoints, addWalletBalance,
      addVehicle, removeVehicle, rateParking,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
