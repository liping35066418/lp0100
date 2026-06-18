import { useEffect, useState, useRef } from 'react';
import {
  Calculator,
  BookOpen,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sparkles,
  Crown,
  ArrowRight,
  RefreshCw,
  ShieldAlert
} from 'lucide-react';
import { usePackageStore } from '../store/packageStore';
import { PACKAGE_TYPE_META } from '../types';
import type { CalculationFee } from '../types';

interface FeeCardProps {
  fee: CalculationFee;
  isBestMatch?: boolean;
}

function FeeCard({ fee, isBestMatch = false }: FeeCardProps) {
  const meta = PACKAGE_TYPE_META[fee.packageType];

  if (!fee.eligible) {
    return (
      <div className="relative rounded-xl border border-gray-200 bg-gray-50 p-4 opacity-70">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gray-200 flex items-center justify-center">
            <XCircle size={18} className="text-gray-400" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-xs font-semibold bg-gray-200 text-gray-500">
                {meta.label}
              </span>
              <h4 className="text-sm font-semibold text-gray-500 truncate">{fee.packageName}</h4>
            </div>
            {fee.reason && (
              <p className="text-xs text-gray-400 flex items-center gap-1">
                <AlertTriangle size={12} />
                {fee.reason}
              </p>
            )}
            {fee.durationDays !== undefined && fee.borrowCount !== undefined && (
              <div className="mt-2 flex items-center gap-3 text-xs text-gray-400">
                <span className="flex items-center gap-1">
                  <Clock size={12} />
                  {fee.durationDays}天
                </span>
                <span className="flex items-center gap-1">
                  <BookOpen size={12} />
                  {fee.borrowCount}本
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative rounded-xl p-4 transition-all ${
        isBestMatch
          ? 'border-2 bg-gradient-to-br from-yellow-50 to-amber-50 shadow-lg border-transparent'
          : 'border border-gray-200 bg-white hover:border-indigo-200 hover:shadow-md'
      }`}
    >
      {isBestMatch && (
        <>
          <div className="absolute inset-0 rounded-xl p-[2px] bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-400 pointer-events-none">
            <div className="w-full h-full rounded-[10px] bg-gradient-to-br from-yellow-50 to-amber-50"></div>
          </div>
          <div className="absolute -top-2.5 -right-2.5 w-8 h-8 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center shadow-md z-10">
            <Crown size={16} className="text-white" />
          </div>
        </>
      )}

      <div className="relative flex items-start gap-3">
        <div className={`flex-shrink-0 w-10 h-10 rounded-lg ${meta.iconBg} flex items-center justify-center`}>
          <CheckCircle2 size={18} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`px-2 py-0.5 rounded text-xs font-semibold bg-gradient-to-r ${meta.gradient} text-white`}>
              {meta.label}
            </span>
            <h4 className="text-sm font-bold text-gray-800 truncate">{fee.packageName}</h4>
          </div>

          <div className="flex items-end justify-between mb-2">
            <div>
              {fee.originalPrice !== undefined && (
                <div className="text-xs text-gray-400 line-through">¥{fee.originalPrice.toFixed(2)}</div>
              )}
              <div className="flex items-baseline gap-0.5">
                <span className="text-xs text-red-500 font-semibold">¥</span>
                <span className="text-xl font-bold text-red-500">{fee.finalPrice?.toFixed(2)}</span>
              </div>
            </div>
            {fee.savedAmount !== undefined && fee.savedAmount > 0 && (
              <div className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full">
                省¥{fee.savedAmount.toFixed(0)}
              </div>
            )}
          </div>

          {fee.discountLabel && (
            <div className="mb-2">
              <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                {fee.discountLabel}
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
            {fee.durationDays !== undefined && (
              <span className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded">
                <Clock size={12} className="text-green-500" />
                {fee.durationDays}天
              </span>
            )}
            {fee.borrowCount !== undefined && (
              <span className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded">
                <BookOpen size={12} className="text-blue-500" />
                {fee.borrowCount}本
              </span>
            )}
            {fee.perDayCost !== undefined && (
              <span className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded">
                <Sparkles size={12} className="text-orange-500" />
                日均¥{fee.perDayCost.toFixed(2)}
              </span>
            )}
            {fee.perBookCost !== undefined && (
              <span className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded">
                <Sparkles size={12} className="text-purple-500" />
                均本¥{fee.perBookCost.toFixed(2)}
              </span>
            )}
          </div>

          {fee.benefits && fee.benefits.length > 0 && (
            <div className="mt-2 pt-2 border-t border-dashed border-gray-200">
              <div className="space-y-1">
                {fee.benefits.slice(0, 2).map((b, i) => (
                  <div key={i} className="text-xs text-gray-500 flex items-start gap-1.5">
                    <span className="text-green-500 mt-0.5">✓</span>
                    <span className="line-clamp-1">{b}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const PRESETS = [
  { label: '周末带娃', days: 2, count: 4 },
  { label: '一周精读', days: 7, count: 8 },
  { label: '月度深耕', days: 30, count: 20 },
  { label: '全年畅读', days: 365, count: 100 }
];

export function CalculatorPanel() {
  const {
    simBorrowDays,
    simBookCount,
    setSimBorrowDays,
    setSimBookCount,
    calculateFee,
    validateParams,
    calculationResult,
    validationResult,
    isCalculating,
    packages
  } = usePackageStore();

  const [localDays, setLocalDays] = useState(simBorrowDays.toString());
  const [localCount, setLocalCount] = useState(simBookCount.toString());
  const debounceRef = useRef<number | null>(null);

  useEffect(() => {
    setLocalDays(simBorrowDays.toString());
  }, [simBorrowDays]);

  useEffect(() => {
    setLocalCount(simBookCount.toString());
  }, [simBookCount]);

  useEffect(() => {
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
    }
    debounceRef.current = window.setTimeout(async () => {
      const days = parseInt(localDays);
      const count = parseInt(localCount);
      if (!isNaN(days) && days > 0 && !isNaN(count) && count > 0) {
        setSimBorrowDays(days);
        setSimBookCount(count);
        await validateParams();
        await calculateFee();
      }
    }, 300);
    return () => {
      if (debounceRef.current) {
        window.clearTimeout(debounceRef.current);
      }
    };
  }, [localDays, localCount, packages.length, setSimBorrowDays, setSimBookCount, validateParams, calculateFee]);

  const handlePreset = (days: number, count: number) => {
    setLocalDays(days.toString());
    setLocalCount(count.toString());
  };

  const handleCalculate = async () => {
    const days = parseInt(localDays);
    const count = parseInt(localCount);
    if (!isNaN(days) && days > 0) setSimBorrowDays(days);
    if (!isNaN(count) && count > 0) setSimBookCount(count);
    await validateParams();
    await calculateFee();
  };

  const otherEligible = calculationResult?.eligibleFees.filter(
    (f) => f.packageId !== calculationResult.bestMatch?.packageId
  ) || [];

  const getValidationStatus = () => {
    if (!validationResult) return 'idle';
    if (validationResult.blocked) return 'blocked';
    if (validationResult.issues && validationResult.issues.length > 0) return 'warning';
    if (validationResult.valid) return 'success';
    return 'idle';
  };

  const validationStatus = getValidationStatus();

  return (
    <div className="w-96 rounded-2xl bg-white shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
      <div className="relative bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-5 text-white">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
            <Calculator size={22} />
          </div>
          <div>
            <h2 className="text-lg font-bold">费用演算台</h2>
            <p className="text-xs text-white/80">实时匹配最优借阅方案</p>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-20 h-20 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2"></div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1">
              <Clock size={13} className="text-green-500" />
              借阅时长
            </label>
            <div className="relative">
              <input
                type="number"
                min="1"
                value={localDays}
                onChange={(e) => setLocalDays(e.target.value)}
                className="w-full h-11 pl-3 pr-10 rounded-lg border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-all text-sm font-semibold text-gray-800"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-medium">天</span>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1">
              <BookOpen size={13} className="text-blue-500" />
              借阅数量
            </label>
            <div className="relative">
              <input
                type="number"
                min="1"
                value={localCount}
                onChange={(e) => setLocalCount(e.target.value)}
                className="w-full h-11 pl-3 pr-10 rounded-lg border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-all text-sm font-semibold text-gray-800"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-medium">本</span>
            </div>
          </div>
        </div>

        {validationResult && validationStatus !== 'idle' && (
          <div
            className={`rounded-lg p-3 text-xs space-y-1.5 ${
              validationStatus === 'blocked'
                ? 'bg-red-50 border border-red-200'
                : validationStatus === 'warning'
                ? 'bg-amber-50 border border-amber-200'
                : 'bg-green-50 border border-green-200'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold">
              {validationStatus === 'blocked' ? (
                <>
                  <ShieldAlert size={14} className="text-red-500" />
                  <span className="text-red-700">参数超限</span>
                </>
              ) : validationStatus === 'warning' ? (
                <>
                  <AlertTriangle size={14} className="text-amber-500" />
                  <span className="text-amber-700">温馨提示</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={14} className="text-green-500" />
                  <span className="text-green-700">参数校验通过</span>
                </>
              )}
            </div>
            {validationStatus === 'blocked' && validationResult.blockReason && (
              <p className="text-red-600 ml-6">{validationResult.blockReason}</p>
            )}
            {validationStatus === 'warning' && validationResult.issues && validationResult.issues.length > 0 && (
              <div className="ml-6 space-y-1">
                {validationResult.issues.map((issue, i) => (
                  <p key={i} className="text-amber-600">• {issue.message}</p>
                ))}
              </div>
            )}
            {validationStatus === 'success' && (
              <p className="text-green-600 ml-6">
                最大支持 {validationResult.maxDuration}天 / {validationResult.maxCount}本
              </p>
            )}
          </div>
        )}

        <div className="space-y-2">
          <div className="text-xs font-medium text-gray-500 flex items-center gap-1">
            <Sparkles size={12} className="text-indigo-400" />
            快捷预设
          </div>
          <div className="grid grid-cols-2 gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                onClick={() => handlePreset(preset.days, preset.count)}
                className="group px-3 py-2.5 rounded-lg border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-all text-left"
              >
                <div className="text-xs font-semibold text-gray-700 group-hover:text-indigo-600 flex items-center justify-between">
                  {preset.label}
                  <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="text-[11px] text-gray-400 mt-0.5">
                  {preset.days}天 · {preset.count}本
                </div>
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleCalculate}
          disabled={isCalculating}
          className="w-full h-11 rounded-lg bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
        >
          {isCalculating ? (
            <>
              <RefreshCw size={16} className="animate-spin" />
              演算中...
            </>
          ) : (
            <>
              <Sparkles size={16} />
              立即演算
            </>
          )}
        </button>

        <div className="space-y-4">
          {validationResult?.blocked ? (
            <div className="rounded-xl border-2 border-dashed border-red-200 bg-red-50 p-6 text-center">
              <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-red-100 flex items-center justify-center">
                <ShieldAlert size={28} className="text-red-500" />
              </div>
              <h4 className="text-sm font-bold text-red-700 mb-1">需求超出服务范围</h4>
              <p className="text-xs text-red-500">{validationResult.blockReason}</p>
              <p className="text-xs text-red-400 mt-2">
                当前最大支持 {validationResult.maxDuration}天 / {validationResult.maxCount}本
              </p>
            </div>
          ) : !calculationResult ? (
            <div className="rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 p-6 text-center">
              <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-gray-100 flex items-center justify-center">
                <Calculator size={28} className="text-gray-400" />
              </div>
              <h4 className="text-sm font-semibold text-gray-600 mb-1">等待演算</h4>
              <p className="text-xs text-gray-400">调整借阅参数后自动匹配最优方案</p>
            </div>
          ) : (
            <>
              {calculationResult.bestMatch && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-amber-600 flex items-center gap-1.5">
                    <Crown size={13} />
                    最佳匹配方案
                    <span className="ml-auto text-xs font-normal text-amber-500">
                      已为您节省 ¥{calculationResult.bestMatch.savedAmount?.toFixed(0) || '0'}
                    </span>
                  </div>
                  <FeeCard fee={calculationResult.bestMatch} isBestMatch />
                </div>
              )}

              {otherEligible.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-gray-600 flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-green-500" />
                    其他可用套餐
                    <span className="ml-auto text-xs font-normal text-gray-400">{otherEligible.length}个</span>
                  </div>
                  <div className="space-y-2">
                    {otherEligible.map((fee) => (
                      <FeeCard key={fee.packageId} fee={fee} />
                    ))}
                  </div>
                </div>
              )}

              {calculationResult.ineligibleFees.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-gray-400 flex items-center gap-1.5">
                    <XCircle size={13} />
                    不可用套餐
                    <span className="ml-auto text-xs font-normal text-gray-400">
                      {calculationResult.ineligibleFees.length}个
                    </span>
                  </div>
                  <div className="space-y-2">
                    {calculationResult.ineligibleFees.map((fee) => (
                      <FeeCard key={fee.packageId} fee={fee} />
                    ))}
                  </div>
                </div>
              )}

              {calculationResult.suggestions && calculationResult.suggestions.length > 0 && (
                <div className="rounded-xl bg-indigo-50 border border-indigo-100 p-4 space-y-2">
                  <div className="text-xs font-bold text-indigo-700 flex items-center gap-1.5">
                    <Sparkles size={13} />
                    优化建议
                  </div>
                  <div className="space-y-1.5">
                    {calculationResult.suggestions.map((s, i) => (
                      <div key={i} className="text-xs text-indigo-600 flex items-start gap-2">
                        <span className="mt-0.5">💡</span>
                        <span>{s.message}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!calculationResult.hasEligible && !calculationResult.bestMatch && (
                <div className="rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 p-6 text-center">
                  <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-gray-100 flex items-center justify-center">
                    <AlertTriangle size={28} className="text-gray-400" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-600 mb-1">暂无匹配套餐</h4>
                  <p className="text-xs text-gray-400">请尝试调整借阅参数，或查看优化建议</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
