import { create } from 'zustand';
import type { BookPackage, PackageType, CalculationResult, ValidationResult } from '../types';
import { PACKAGE_TYPE_META } from '../types';

const CONFIG_SERVER = 'http://localhost:8860';
const CALC_SERVER = 'http://localhost:3860';

interface PackageState {
  packages: BookPackage[];
  selectedId: string | null;
  isLoading: boolean;
  error: string | null;

  simBorrowDays: number;
  simBookCount: number;
  calculationResult: CalculationResult | null;
  validationResult: ValidationResult | null;
  isCalculating: boolean;

  fetchPackages: () => Promise<void>;
  createPackage: (type: PackageType) => Promise<BookPackage>;
  updatePackage: (id: string, data: Partial<BookPackage>) => Promise<void>;
  deletePackage: (id: string) => Promise<void>;
  reorderPackages: (reorderedIds: string[]) => Promise<void>;
  selectPackage: (id: string | null) => void;

  setSimBorrowDays: (days: number) => void;
  setSimBookCount: (count: number) => void;
  calculateFee: () => Promise<void>;
  validateParams: () => Promise<void>;

  togglePackageEnabled: (id: string) => Promise<void>;
}

export const usePackageStore = create<PackageState>((set, get) => ({
  packages: [],
  selectedId: null,
  isLoading: false,
  error: null,

  simBorrowDays: 7,
  simBookCount: 5,
  calculationResult: null,
  validationResult: null,
  isCalculating: false,

  fetchPackages: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(`${CONFIG_SERVER}/api/packages`);
      const json = await res.json();
      if (json.code === 0) {
        const sorted = [...json.data].sort((a: BookPackage, b: BookPackage) => a.order - b.order);
        set({ packages: sorted, selectedId: sorted[0]?.id || null });
        if (sorted.length > 0) {
          await get().calculateFee();
        }
      } else {
        set({ error: json.message });
      }
    } catch (err: any) {
      set({ error: `加载套餐失败: ${err.message}` });
    } finally {
      set({ isLoading: false });
    }
  },

  createPackage: async (type: PackageType) => {
    const meta = PACKAGE_TYPE_META[type];
    const newPkg: Partial<BookPackage> = {
      type,
      name: `${meta.label}${get().packages.filter(p => p.type === type).length + 1}号`,
      borrowCount: meta.defaultCount,
      durationDays: meta.defaultDuration,
      price: meta.defaultPrice,
      originalPrice: meta.defaultOriginalPrice,
      discount: meta.defaultDiscount,
      benefits: [`${meta.label}标准福利`],
      promoText: '限时优惠',
      promoStyle: {
        color: type === 'daily' ? '#FF6B35' : type === 'weekly' ? '#E91E63' : type === 'monthly' ? '#9C27B0' : '#FFD700',
        bgColor: type === 'daily' ? '#FFF3EB' : type === 'weekly' ? '#FCE4EC' : type === 'monthly' ? '#F3E5F5' : '#FFF8E1',
        fontSize: 14,
        fontWeight: 'bold'
      },
      enabled: true
    };

    const res = await fetch(`${CONFIG_SERVER}/api/packages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newPkg)
    });
    const json = await res.json();
    if (json.code === 0) {
      await get().fetchPackages();
      set({ selectedId: json.data.id });
      return json.data;
    }
    throw new Error(json.message);
  },

  updatePackage: async (id: string, data: Partial<BookPackage>) => {
    const res = await fetch(`${CONFIG_SERVER}/api/packages/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (json.code === 0) {
      await get().fetchPackages();
    } else {
      throw new Error(json.message);
    }
  },

  deletePackage: async (id: string) => {
    const res = await fetch(`${CONFIG_SERVER}/api/packages/${id}`, {
      method: 'DELETE'
    });
    const json = await res.json();
    if (json.code === 0) {
      const currentPackages = get().packages;
      const remaining = currentPackages.filter(p => p.id !== id);
      set({
        selectedId: remaining[0]?.id || null,
        packages: remaining
      });
      await get().fetchPackages();
    }
  },

  reorderPackages: async (reorderedIds: string[]) => {
    const res = await fetch(`${CONFIG_SERVER}/api/packages/order/reorder`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reorderedIds })
    });
    const json = await res.json();
    if (json.code === 0) {
      await get().fetchPackages();
    }
  },

  selectPackage: (id) => set({ selectedId: id }),

  setSimBorrowDays: (days) => set({ simBorrowDays: days }),
  setSimBookCount: (count) => set({ simBookCount: count }),

  calculateFee: async () => {
    const { packages, simBorrowDays, simBookCount } = get();
    if (packages.length === 0 || simBorrowDays <= 0 || simBookCount <= 0) {
      set({ calculationResult: null });
      return;
    }

    set({ isCalculating: true });
    try {
      const res = await fetch(`${CALC_SERVER}/api/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packages,
          borrowDays: simBorrowDays,
          bookCount: simBookCount
        })
      });
      const json = await res.json();
      if (json.code === 0) {
        set({ calculationResult: json.data });
      }
    } catch (err: any) {
      console.error('计算失败:', err);
    } finally {
      set({ isCalculating: false });
    }
  },

  validateParams: async () => {
    const { packages, simBorrowDays, simBookCount } = get();
    try {
      const res = await fetch(`${CALC_SERVER}/api/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packages,
          borrowDays: simBorrowDays,
          bookCount: simBookCount
        })
      });
      const json = await res.json();
      if (json.code === 0) {
        set({ validationResult: json.data });
        if (json.data.blocked) {
          set({ calculationResult: null });
        }
      }
    } catch (err: any) {
      console.error('校验失败:', err);
    }
  },

  togglePackageEnabled: async (id: string) => {
    const pkg = get().packages.find(p => p.id === id);
    if (pkg) {
      await get().updatePackage(id, { enabled: !pkg.enabled });
    }
  }
}));
