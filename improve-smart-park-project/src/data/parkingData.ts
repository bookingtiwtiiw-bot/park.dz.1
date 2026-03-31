export type VehicleType = 'car' | 'truck' | 'motorcycle';
export type BookingTier = 'normal' | 'vip';

export interface ParkingSpot {
  id: string;
  number: string;
  floor: number;
  section: string;
  status: 'available' | 'occupied' | 'reserved' | 'disabled' | 'ev_charging';
  vehicleType: VehicleType;
  x: number;
  y: number;
  angle: number;
  isHandicap?: boolean;
  isEV?: boolean;
}

export interface ParkingLot {
  id: string;
  name: string;
  nameAr: string;
  address: string;
  wilaya: string;
  wilayaCode: number;
  distance: string;
  distanceValue: number;
  totalSpots: number;
  availableSpots: number;
  pricePerHour: number;
  vipPricePerDay: number;
  nightPriceMultiplier: number;
  peakHours: string;
  rating: number;
  reviewCount: number;
  lat: number;
  lng: number;
  floors: number;
  spots: ParkingSpot[];
  features: string[];
  image: string;
  category: 'mall' | 'hospital' | 'airport' | 'stadium' | 'university' | 'downtown' | 'hotel' | 'station' | 'mosque' | 'market';
  hasEVCharging: boolean;
  has24hSecurity: boolean;
  hasDisabledAccess: boolean;
  operatingHours: string;
  contactPhone: string;
}

export const VEHICLE_LABELS: Record<VehicleType, string> = {
  car: 'سيارة',
  truck: 'شاحنة',
  motorcycle: 'دراجة نارية',
};

export const VEHICLE_ICONS: Record<VehicleType, string> = {
  car: '🚗',
  truck: '🚛',
  motorcycle: '🏍️',
};

export const CATEGORY_LABELS: Record<string, string> = {
  mall: '🛒 مركز تسوق',
  hospital: '🏥 مستشفى',
  airport: '✈️ مطار',
  stadium: '🏟️ ملعب',
  university: '🎓 جامعة',
  downtown: '🏢 وسط المدينة',
  hotel: '🏨 فندق',
  station: '🚉 محطة',
  mosque: '🕌 مسجد',
  market: '🏪 سوق',
};

export const NIGHT_START = 22;
export const NIGHT_END = 6;

export const isNightMode = (): boolean => {
  const hour = new Date().getHours();
  return hour >= NIGHT_START || hour < NIGHT_END;
};

// Night mode codes
export const EMERGENCY_CODES = ['911', '112', '1021', '1055'];
export const WITHDRAWAL_CODE_PREFIX = 'WD-';

export function generateWithdrawalCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = WITHDRAWAL_CODE_PREFIX;
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function validateNightCode(code: string, withdrawalCode?: string): { valid: boolean; type: 'emergency' | 'withdrawal' | 'invalid' } {
  if (EMERGENCY_CODES.includes(code)) {
    return { valid: true, type: 'emergency' };
  }
  if (withdrawalCode && code.toUpperCase() === withdrawalCode.toUpperCase()) {
    return { valid: true, type: 'withdrawal' };
  }
  return { valid: false, type: 'invalid' };
}

const generateSpots = (lotId: string, total: number, floors: number): ParkingSpot[] => {
  const sections = ['A', 'B', 'C', 'D'];
  const spots: ParkingSpot[] = [];
  const spotsPerFloor = Math.ceil(total / floors);
  const cols = 8;

  for (let i = 0; i < total; i++) {
    const floor = Math.floor(i / spotsPerFloor) + 1;
    const indexInFloor = i % spotsPerFloor;
    const sectionIndex = Math.floor(indexInFloor / Math.ceil(spotsPerFloor / 4)) % 4;
    const spotNum = (indexInFloor % Math.ceil(spotsPerFloor / 4)) + 1;

    const rand = seededRandom(i * 7 + parseInt(lotId.replace(/\D/g, ''), 10));
    let status: ParkingSpot['status'];
    if (rand > 0.55) status = 'available';
    else if (rand > 0.15) status = 'occupied';
    else if (rand > 0.08) status = 'reserved';
    else if (rand > 0.04) status = 'ev_charging';
    else status = 'disabled';

    const vehicleTypes: VehicleType[] = ['car', 'car', 'car', 'car', 'motorcycle', 'truck'];
    const vehicleType = vehicleTypes[i % vehicleTypes.length];

    const row = Math.floor(indexInFloor / cols);
    const col = indexInFloor % cols;

    const isHandicap = rand < 0.04;
    const isEV = rand >= 0.04 && rand < 0.08;

    spots.push({
      id: `${lotId}-${i}`,
      number: `${sections[sectionIndex]}${spotNum.toString().padStart(2, '0')}`,
      floor,
      section: sections[sectionIndex],
      status,
      vehicleType,
      x: col,
      y: row,
      angle: col < 4 ? 90 : -90,
      isHandicap,
      isEV,
    });
  }

  return spots;
};

// Calculate real distance between two coordinates (Haversine formula)
export function calcDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3;
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} م`;
  return `${(meters / 1000).toFixed(1)} كم`;
}

// All 58 Wilayas of Algeria (including 10 new wilayas added in 2019)
export const WILAYAS = [
  { code: 1, name: 'أدرار', lat: 27.8742, lng: -0.2939 },
  { code: 2, name: 'الشلف', lat: 36.1654, lng: 1.3346 },
  { code: 3, name: 'الأغواط', lat: 33.8, lng: 2.865 },
  { code: 4, name: 'أم البواقي', lat: 35.8822, lng: 7.1133 },
  { code: 5, name: 'باتنة', lat: 35.555, lng: 6.1742 },
  { code: 6, name: 'بجاية', lat: 36.755, lng: 5.084 },
  { code: 7, name: 'بسكرة', lat: 34.848, lng: 5.728 },
  { code: 8, name: 'بشار', lat: 31.617, lng: -2.217 },
  { code: 9, name: 'البليدة', lat: 36.470, lng: 2.828 },
  { code: 10, name: 'البويرة', lat: 36.379, lng: 3.9 },
  { code: 11, name: 'تمنراست', lat: 22.785, lng: 5.523 },
  { code: 12, name: 'تبسة', lat: 35.404, lng: 8.124 },
  { code: 13, name: 'تلمسان', lat: 34.878, lng: -1.315 },
  { code: 14, name: 'تيارت', lat: 35.371, lng: 1.317 },
  { code: 15, name: 'تيزي وزو', lat: 36.712, lng: 4.045 },
  { code: 16, name: 'الجزائر', lat: 36.752, lng: 3.042 },
  { code: 17, name: 'الجلفة', lat: 34.670, lng: 3.250 },
  { code: 18, name: 'جيجل', lat: 36.822, lng: 5.766 },
  { code: 19, name: 'سطيف', lat: 36.190, lng: 5.408 },
  { code: 20, name: 'سعيدة', lat: 34.841, lng: 0.151 },
  { code: 21, name: 'سكيكدة', lat: 36.876, lng: 6.909 },
  { code: 22, name: 'سيدي بلعباس', lat: 35.194, lng: -0.630 },
  { code: 23, name: 'عنابة', lat: 36.897, lng: 7.755 },
  { code: 24, name: 'قالمة', lat: 36.462, lng: 7.426 },
  { code: 25, name: 'قسنطينة', lat: 36.365, lng: 6.615 },
  { code: 26, name: 'المدية', lat: 36.264, lng: 2.764 },
  { code: 27, name: 'مستغانم', lat: 35.930, lng: 0.089 },
  { code: 28, name: 'المسيلة', lat: 35.705, lng: 4.545 },
  { code: 29, name: 'معسكر', lat: 35.398, lng: 0.140 },
  { code: 30, name: 'ورقلة', lat: 31.950, lng: 5.325 },
  { code: 31, name: 'وهران', lat: 35.697, lng: -0.633 },
  { code: 32, name: 'البيض', lat: 33.683, lng: 1.015 },
  { code: 33, name: 'إليزي', lat: 26.509, lng: 8.476 },
  { code: 34, name: 'برج بوعريريج', lat: 36.059, lng: 4.763 },
  { code: 35, name: 'بومرداس', lat: 36.760, lng: 3.472 },
  { code: 36, name: 'الطارف', lat: 36.767, lng: 8.314 },
  { code: 37, name: 'تندوف', lat: 27.800, lng: -8.133 },
  { code: 38, name: 'تيسمسيلت', lat: 35.607, lng: 1.812 },
  { code: 39, name: 'الوادي', lat: 33.356, lng: 6.854 },
  { code: 40, name: 'خنشلة', lat: 35.436, lng: 7.143 },
  { code: 41, name: 'سوق أهراس', lat: 36.286, lng: 7.951 },
  { code: 42, name: 'تيبازة', lat: 36.589, lng: 2.447 },
  { code: 43, name: 'ميلة', lat: 36.450, lng: 6.264 },
  { code: 44, name: 'عين الدفلى', lat: 36.264, lng: 1.968 },
  { code: 45, name: 'النعامة', lat: 33.267, lng: -0.310 },
  { code: 46, name: 'عين تموشنت', lat: 35.297, lng: -1.140 },
  { code: 47, name: 'غرداية', lat: 32.490, lng: 3.674 },
  { code: 48, name: 'غليزان', lat: 35.724, lng: 0.556 },
  // 10 New Wilayas added in 2019
  { code: 49, name: 'تيميمون', lat: 29.263, lng: 0.230 },
  { code: 50, name: 'برج باجي مختار', lat: 21.326, lng: 0.957 },
  { code: 51, name: 'أولاد جلال', lat: 34.433, lng: 5.067 },
  { code: 52, name: 'بني عباس', lat: 30.133, lng: -2.167 },
  { code: 53, name: 'عين صالح', lat: 27.196, lng: 2.473 },
  { code: 54, name: 'عين قزام', lat: 19.568, lng: 5.769 },
  { code: 55, name: 'تقرت', lat: 33.100, lng: 6.067 },
  { code: 56, name: 'جانت', lat: 24.555, lng: 9.485 },
  { code: 57, name: 'المغير', lat: 33.950, lng: 5.917 },
  { code: 58, name: 'المنيعة', lat: 30.583, lng: 2.883 },
];

const categories: ParkingLot['category'][] = ['mall', 'hospital', 'airport', 'stadium', 'university', 'downtown', 'hotel', 'station', 'mosque', 'market'];
const categoryIcons: Record<string, string> = {
  mall: '🛒', hospital: '🏥', airport: '✈️', stadium: '🏟️',
  university: '🎓', downtown: '🏢', hotel: '🏨', station: '🚉', mosque: '🕌', market: '🏪',
};

const featureSets = [
  ['حراسة 24/7', 'كاميرات مراقبة', 'دفع إلكتروني', 'شحن كهربائي', 'مصعد', 'ذوي الاحتياجات'],
  ['حراسة 24/7', 'كاميرات مراقبة', 'دفع إلكتروني', 'واي فاي'],
  ['حراسة 24/7', 'كاميرات مراقبة', 'مصعد', 'غسيل سيارات', 'كافيتريا'],
  ['حراسة 24/7', 'كاميرات مراقبة', 'دفع إلكتروني', 'مصعد', 'مطعم', 'شحن كهربائي'],
  ['حراسة 24/7', 'كاميرات مراقبة', 'دفع إلكتروني', 'مصعد', 'شحن كهربائي', 'منطقة أطفال', 'ذوي الاحتياجات'],
  ['حراسة 24/7', 'كاميرات مراقبة', 'واي فاي', 'صراف آلي'],
  ['حراسة ليلية', 'كاميرات مراقبة', 'إضاءة ذكية', 'إنذار حريق'],
  ['حراسة 24/7', 'كاميرات مراقبة', 'دفع إلكتروني', 'مصعد', 'صيدلية', 'ذوي الاحتياجات'],
];

function seededRandom(seed: number) {
  let x = Math.sin(seed * 9301 + 49297) * 49297;
  return x - Math.floor(x);
}

const phones = ['0550-123-456', '0661-234-567', '0770-345-678', '0540-456-789', '0560-567-890', '0670-678-901'];

function generateAllParkingLots(): ParkingLot[] {
  const lots: ParkingLot[] = [];
  let lotIndex = 0;

  // Major cities get 4-7 lots, medium cities get 2-3, small get 1-2
  const majorCities = [16, 31, 25, 19, 23, 6, 9, 5, 15, 13, 7, 42];
  const mediumCities = [2, 3, 4, 12, 14, 17, 18, 20, 21, 22, 24, 26, 27, 28, 29, 30, 34, 35, 36, 38, 39, 40, 41, 43, 44, 46, 47, 48, 55, 57];

  WILAYAS.forEach((w) => {
    const isMajor = majorCities.includes(w.code);
    const isMedium = mediumCities.includes(w.code);
    const numLots = isMajor
      ? 4 + Math.floor(seededRandom(w.code) * 4)
      : isMedium
        ? 2 + Math.floor(seededRandom(w.code * 7) * 2)
        : 1 + Math.floor(seededRandom(w.code * 11) * 2);

    for (let i = 0; i < numLots; i++) {
      lotIndex++;
      const cat = categories[(lotIndex + i) % categories.length];
      const totalSpots = 30 + Math.floor(seededRandom(lotIndex * 13 + i) * 270);
      const floors = 1 + Math.floor(seededRandom(lotIndex * 17 + i) * 5);
      const price = 50 + Math.floor(seededRandom(lotIndex * 23 + i) * 200);
      const available = Math.floor(seededRandom(lotIndex * 37 + i) * totalSpots * 0.6);
      const rating = 3.2 + seededRandom(lotIndex * 47 + i) * 1.8;
      const reviews = 20 + Math.floor(seededRandom(lotIndex * 53 + i) * 580);

      const latOffset = (seededRandom(lotIndex * 61 + i) - 0.5) * 0.04;
      const lngOffset = (seededRandom(lotIndex * 67 + i) - 0.5) * 0.04;

      const lotNames: Record<string, string[]> = {
        mall: ['موقف مركز التسوق', 'موقف المول الكبير', 'موقف هيبرماركت', 'موقف السوبر ماركت'],
        hospital: ['موقف المستشفى الجامعي', 'موقف المستشفى المركزي', 'موقف العيادة الطبية', 'موقف مركز الصحة'],
        airport: ['موقف المطار الدولي', 'موقف المطار'],
        stadium: ['موقف الملعب الأولمبي', 'موقف المركب الرياضي', 'موقف القاعة متعددة الرياضات'],
        university: ['موقف الجامعة', 'موقف الحرم الجامعي', 'موقف المعهد', 'موقف كلية العلوم'],
        downtown: ['موقف وسط المدينة', 'موقف الساحة المركزية', 'موقف شارع الأمير', 'موقف البلدية'],
        hotel: ['موقف الفندق الكبير', 'موقف النزل', 'موقف القصر', 'موقف الشيراتون'],
        station: ['موقف المحطة البرية', 'موقف محطة القطار', 'موقف المحطة المركزية'],
        mosque: ['موقف المسجد الكبير', 'موقف الجامع الأعظم', 'موقف مسجد الرحمة'],
        market: ['موقف السوق المغطى', 'موقف السوق الشعبي', 'موقف سوق الجملة'],
      };

      const nameList = lotNames[cat] || ['موقف'];
      const nameAr = `${nameList[i % nameList.length]} - ${w.name}`;
      const name = `Smart Park ${w.name} ${i + 1}`;

      const hasEV = seededRandom(lotIndex * 71 + i) > 0.6;
      const hasDisabled = seededRandom(lotIndex * 73 + i) > 0.3;

      lots.push({
        id: `lot-${lotIndex}`,
        name,
        nameAr,
        address: `${w.name}، الجزائر`,
        wilaya: w.name,
        wilayaCode: w.code,
        distance: '-- كم',
        distanceValue: 999999,
        totalSpots,
        availableSpots: available,
        pricePerHour: price,
        vipPricePerDay: price * 10,
        nightPriceMultiplier: 1.5,
        peakHours: `${8 + (i % 3)}:00 - ${10 + (i % 3)}:00, ${16 + (i % 2)}:00 - ${18 + (i % 2)}:00`,
        rating: parseFloat(rating.toFixed(1)),
        reviewCount: reviews,
        lat: w.lat + latOffset,
        lng: w.lng + lngOffset,
        floors,
        spots: generateSpots(`lot-${lotIndex}`, totalSpots, floors),
        features: featureSets[lotIndex % featureSets.length],
        image: categoryIcons[cat] || '🏢',
        category: cat,
        hasEVCharging: hasEV,
        has24hSecurity: true,
        hasDisabledAccess: hasDisabled,
        operatingHours: '24/7',
        contactPhone: phones[lotIndex % phones.length],
      });
    }
  });

  return lots;
}

export const parkingLots: ParkingLot[] = generateAllParkingLots();

export const peakHoursData = [
  { hour: '06:00', occupancy: 15 },
  { hour: '07:00', occupancy: 30 },
  { hour: '08:00', occupancy: 75 },
  { hour: '09:00', occupancy: 90 },
  { hour: '10:00', occupancy: 85 },
  { hour: '11:00', occupancy: 70 },
  { hour: '12:00', occupancy: 60 },
  { hour: '13:00', occupancy: 55 },
  { hour: '14:00', occupancy: 50 },
  { hour: '15:00', occupancy: 55 },
  { hour: '16:00', occupancy: 65 },
  { hour: '17:00', occupancy: 88 },
  { hour: '18:00', occupancy: 95 },
  { hour: '19:00', occupancy: 80 },
  { hour: '20:00', occupancy: 50 },
  { hour: '21:00', occupancy: 30 },
  { hour: '22:00', occupancy: 15 },
  { hour: '23:00', occupancy: 8 },
  { hour: '00:00', occupancy: 5 },
];
