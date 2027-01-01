export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function getDiscountPercent(original: number, current: number): number {
  if (!original || original <= current) return 0;
  return Math.round(((original - current) / original) * 100);
}

export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function validateIndianMobile(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  const normalized = digits.startsWith('91') && digits.length === 12 ? digits.slice(2) : digits;
  return /^[6-9]\d{9}$/.test(normalized);
}

export function normalizeIndianMobile(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (digits.startsWith('91') && digits.length === 12) return digits.slice(2);
  return digits.slice(0, 10);
}

export function estimateDeliveryByPin(pinCode: string): {
  serviceable: boolean;
  cityHint: string;
  estimatedDate: string;
  shippingFee: number;
  whiteGlove: boolean;
} | null {
  const clean = pinCode.trim();
  if (!/^[1-9]\d{5}$/.test(clean)) return null;

  const prefix = clean.slice(0, 2);
  const metroMap: Record<string, { city: string; days: number; fee: number }> = {
    '56': { city: 'Bengaluru Metro', days: 6, fee: 0 },
    '40': { city: 'Mumbai Metropolitan Region', days: 8, fee: 0 },
    '11': { city: 'New Delhi NCR', days: 9, fee: 0 },
    '50': { city: 'Hyderabad', days: 7, fee: 0 },
    '60': { city: 'Chennai', days: 7, fee: 0 },
    '41': { city: 'Pune', days: 8, fee: 0 },
    '70': { city: 'Kolkata', days: 11, fee: 0 },
    '38': { city: 'Ahmedabad', days: 10, fee: 0 },
    '30': { city: 'Jaipur', days: 11, fee: 1800 },
    '68': { city: 'Kochi', days: 9, fee: 0 },
    '403': { city: 'Goa', days: 10, fee: 1500 },
  };

  const match = metroMap[clean.slice(0, 3)] || metroMap[prefix];
  const days = match ? match.days : 14;
  const target = new Date();
  target.setDate(target.getDate() + days);

  return {
    serviceable: true,
    cityHint: match ? match.city : 'Pan-India White-Glove Zone',
    estimatedDate: target.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }),
    shippingFee: match ? match.fee : 2400,
    whiteGlove: true,
  };
}
