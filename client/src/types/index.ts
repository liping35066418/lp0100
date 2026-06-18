export type PackageType = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface PromoStyle {
  color: string;
  bgColor: string;
  fontSize: number;
  fontWeight: 'normal' | 'bold' | 'bolder';
}

export interface BookPackage {
  id: string;
  type: PackageType;
  name: string;
  order: number;
  borrowCount: number;
  durationDays: number;
  price: number;
  originalPrice: number;
  discount: number;
  benefits: string[];
  promoText: string;
  promoStyle: PromoStyle;
  enabled: boolean;
}

export const PACKAGE_TYPE_META: Record<PackageType, {
  label: string;
  unit: string;
  defaultDuration: number;
  defaultCount: number;
  defaultPrice: number;
  defaultOriginalPrice: number;
  defaultDiscount: number;
  gradient: string;
  iconBg: string;
  icon: string;
}> = {
  daily: {
    label: '日卡',
    unit: '天',
    defaultDuration: 1,
    defaultCount: 3,
    defaultPrice: 29.9,
    defaultOriginalPrice: 49.9,
    defaultDiscount: 0.6,
    gradient: 'from-orange-400 to-amber-500',
    iconBg: 'bg-orange-100 text-orange-600',
    icon: 'Sun'
  },
  weekly: {
    label: '周卡',
    unit: '周',
    defaultDuration: 7,
    defaultCount: 10,
    defaultPrice: 99,
    defaultOriginalPrice: 149,
    defaultDiscount: 0.66,
    gradient: 'from-pink-400 to-rose-500',
    iconBg: 'bg-pink-100 text-pink-600',
    icon: 'CalendarDays'
  },
  monthly: {
    label: '月卡',
    unit: '月',
    defaultDuration: 30,
    defaultCount: 30,
    defaultPrice: 299,
    defaultOriginalPrice: 450,
    defaultDiscount: 0.66,
    gradient: 'from-purple-400 to-violet-500',
    iconBg: 'bg-purple-100 text-purple-600',
    icon: 'Calendar'
  },
  yearly: {
    label: '年卡',
    unit: '年',
    defaultDuration: 365,
    defaultCount: 365,
    defaultPrice: 2999,
    defaultOriginalPrice: 5400,
    defaultDiscount: 0.55,
    gradient: 'from-yellow-400 to-orange-500',
    iconBg: 'bg-yellow-100 text-yellow-600',
    icon: 'Crown'
  }
};

export interface CalculationFee {
  packageId: string;
  packageName: string;
  packageType: PackageType;
  eligible: boolean;
  reason?: string;
  originalPrice?: number;
  basePrice?: number;
  discountRate?: number;
  discountLabel?: string;
  finalPrice?: number;
  savedAmount?: number;
  perBookCost?: number;
  perDayCost?: number;
  benefits?: string[];
  durationDays?: number;
  borrowCount?: number;
}

export interface CalculationResult {
  borrowDays: number;
  bookCount: number;
  eligibleFees: CalculationFee[];
  ineligibleFees: CalculationFee[];
  bestMatch: CalculationFee | null;
  suggestions: { type: string; message: string }[];
  hasEligible: boolean;
  matchCount: number;
}

export interface ValidationResult {
  borrowDays: number;
  bookCount: number;
  maxDuration: number;
  maxCount: number;
  blocked: boolean;
  blockReason: string | null;
  issues: { type: string; message: string }[];
  valid: boolean;
}
