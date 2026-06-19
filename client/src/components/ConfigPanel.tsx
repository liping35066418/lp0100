import { useState, useEffect } from 'react';
import {
  Settings,
  Tag,
  Sparkles,
  Palette,
  Save,
  BookOpen,
  Clock,
  Power,
  PowerOff,
  Plus,
  X,
  Type,
  AlignLeft
} from 'lucide-react';
import { usePackageStore } from '../store/packageStore';
import { PACKAGE_TYPE_META } from '../types';
import type { BookPackage, PromoStyle } from '../types';

type TabKey = 'basic' | 'pricing' | 'benefits' | 'promo';

const TABS: { key: TabKey; label: string; icon: typeof Settings }[] = [
  { key: 'basic', label: '基础信息', icon: Settings },
  { key: 'pricing', label: '定价计费', icon: Tag },
  { key: 'benefits', label: '福利配置', icon: Sparkles },
  { key: 'promo', label: '宣传样式', icon: Palette }
];

export function ConfigPanel() {
  const { packages, selectedId, updatePackage } = usePackageStore();
  const [activeTab, setActiveTab] = useState<TabKey>('basic');
  const [formData, setFormData] = useState<Partial<BookPackage> | null>(null);
  const [promoStyle, setPromoStyle] = useState<PromoStyle | null>(null);
  const [benefitInput, setBenefitInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const selectedPkg = selectedId
    ? packages.find((p) => p.id === selectedId) || null
    : null;

  useEffect(() => {
    if (selectedPkg) {
      setFormData({
        name: selectedPkg.name,
        borrowCount: selectedPkg.borrowCount,
        durationDays: selectedPkg.durationDays,
        price: selectedPkg.price,
        originalPrice: selectedPkg.originalPrice,
        discount: selectedPkg.discount,
        promoText: selectedPkg.promoText,
        enabled: selectedPkg.enabled
      });
      setPromoStyle({ ...selectedPkg.promoStyle });
    } else {
      setFormData(null);
      setPromoStyle(null);
    }
  }, [selectedPkg]);

  const handleInputChange = (field: keyof BookPackage, value: string | number | boolean) => {
    setFormData((prev) => (prev ? { ...prev, [field]: value } : prev));
    setSaveSuccess(false);
  };

  const handlePromoStyleChange = (field: keyof PromoStyle, value: string | number) => {
    setPromoStyle((prev) => (prev ? { ...prev, [field]: value } : prev));
    setSaveSuccess(false);
  };

  const handleAddBenefit = () => {
    if (!benefitInput.trim() || !formData) return;
    const benefits = formData.benefits ? [...formData.benefits] : [];
    benefits.push(benefitInput.trim());
    setFormData((prev) => (prev ? { ...prev, benefits } : prev));
    setBenefitInput('');
    setSaveSuccess(false);
  };

  const handleRemoveBenefit = (index: number) => {
    if (!formData?.benefits) return;
    const benefits = formData.benefits.filter((_, i) => i !== index);
    setFormData((prev) => (prev ? { ...prev, benefits } : prev));
    setSaveSuccess(false);
  };

  const handleSave = async () => {
    if (!selectedId || !formData) return;
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      const updateData: Partial<BookPackage> = {
        ...formData,
        promoStyle: promoStyle || undefined
      };
      await updatePackage(selectedId, updateData);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    } catch (err) {
      console.error('保存失败:', err);
    } finally {
      setIsSaving(false);
    }
  };

  if (!selectedPkg || !formData) {
    return (
      <div className="w-full h-full rounded-2xl bg-white shadow-xl overflow-hidden flex flex-col">
        <div className="relative bg-gradient-to-br from-slate-500 via-gray-500 to-slate-600 p-5 text-white">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
              <Settings size={22} />
            </div>
            <div>
              <h2 className="text-lg font-bold">套餐配置</h2>
              <p className="text-xs text-white/80">选中套餐后可编辑参数</p>
            </div>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
              <Settings size={28} className="text-gray-400" />
            </div>
            <h4 className="text-sm font-semibold text-gray-600 mb-1">暂无选中套餐</h4>
            <p className="text-xs text-gray-400">点击画布中的套餐卡片开始配置</p>
          </div>
        </div>
      </div>
    );
  }

  const meta = PACKAGE_TYPE_META[selectedPkg.type];

  return (
    <div className="w-full h-full rounded-2xl bg-white shadow-xl overflow-hidden flex flex-col">
      <div className={`relative bg-gradient-to-br ${meta.gradient} p-5 text-white`}>
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
            <Settings size={22} />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold truncate">{formData.name || '套餐配置'}</h2>
            <p className="text-xs text-white/80 flex items-center gap-1">
              <span className="px-1.5 py-0.5 rounded bg-white/20 text-[10px] font-semibold">
                {meta.label}
              </span>
              <span>编辑套餐参数</span>
            </p>
          </div>
        </div>
      </div>

      <div className="flex border-b border-gray-100 px-1 pt-1 bg-gray-50/50">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 flex items-center justify-center gap-1 px-2 py-2.5 text-xs font-medium transition-all rounded-t-lg ${
                activeTab === tab.key
                  ? 'bg-white text-indigo-600 border-b-2 border-indigo-500 -mb-px shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'
              }`}
            >
              <Icon size={13} />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {activeTab === 'basic' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1">
                <AlignLeft size={12} className="text-indigo-500" />
                套餐名称
              </label>
              <input
                type="text"
                value={formData.name || ''}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-all text-sm font-medium text-gray-800"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1">
                <BookOpen size={12} className="text-blue-500" />
                可借绘本数量
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  value={formData.borrowCount ?? ''}
                  onChange={(e) => handleInputChange('borrowCount', parseInt(e.target.value) || 0)}
                  className="w-full h-10 pl-3 pr-10 rounded-lg border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-all text-sm font-semibold text-gray-800"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-medium">
                  本
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1">
                <Clock size={12} className="text-green-500" />
                有效天数
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  value={formData.durationDays ?? ''}
                  onChange={(e) => handleInputChange('durationDays', parseInt(e.target.value) || 0)}
                  className="w-full h-10 pl-3 pr-10 rounded-lg border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-all text-sm font-semibold text-gray-800"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-medium">
                  天
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-gray-100">
              <label className="flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-2">
                  {formData.enabled ? (
                    <Power size={16} className="text-green-500" />
                  ) : (
                    <PowerOff size={16} className="text-gray-400" />
                  )}
                  <span className="text-xs font-medium text-gray-600">启用状态</span>
                </div>
                <div
                  className={`relative w-11 h-6 rounded-full transition-colors ${
                    formData.enabled ? 'bg-green-500' : 'bg-gray-300'
                  }`}
                  onClick={() => handleInputChange('enabled', !formData.enabled)}
                >
                  <div
                    className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                      formData.enabled ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </div>
              </label>
            </div>
          </div>
        )}

        {activeTab === 'pricing' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1">
                <Tag size={12} className="text-gray-400" />
                原价
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-semibold">
                  ¥
                </span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.originalPrice ?? ''}
                  onChange={(e) => handleInputChange('originalPrice', parseFloat(e.target.value) || 0)}
                  className="w-full h-10 pl-7 pr-3 rounded-lg border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-all text-sm font-semibold text-gray-500 line-through"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1">
                <Tag size={12} className="text-red-500" />
                售价
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-red-500 font-semibold">
                  ¥
                </span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.price ?? ''}
                  onChange={(e) => handleInputChange('price', parseFloat(e.target.value) || 0)}
                  className="w-full h-10 pl-7 pr-3 rounded-lg border border-gray-200 focus:border-red-400 focus:ring-2 focus:ring-red-100 outline-none transition-all text-sm font-bold text-red-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1">
                <Sparkles size={12} className="text-amber-500" />
                折扣力度
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="0.1"
                  max="1"
                  step="0.05"
                  value={formData.discount ?? 1}
                  onChange={(e) => handleInputChange('discount', parseFloat(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
                <span className="text-sm font-bold text-amber-600 w-12 text-right">
                  {Math.round((formData.discount ?? 1) * 10)}折
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100">
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg p-3 border border-amber-100">
                <div className="text-xs font-semibold text-amber-700 mb-2 flex items-center gap-1">
                  <Sparkles size={12} />
                  价格预览
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-xs text-gray-400 line-through">
                    ¥{(formData.originalPrice ?? 0).toFixed(2)}
                  </span>
                  <span className="text-2xl font-bold text-red-500">
                    ¥{((formData.price ?? 0) * (formData.discount ?? 1)).toFixed(2)}
                  </span>
                  <span className="text-xs font-semibold text-green-600 bg-green-100 px-1.5 py-0.5 rounded">
                    省¥{((formData.originalPrice ?? 0) - (formData.price ?? 0) * (formData.discount ?? 1)).toFixed(0)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'benefits' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1">
                <Sparkles size={12} className="text-green-500" />
                添加福利
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={benefitInput}
                  onChange={(e) => setBenefitInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddBenefit()}
                  placeholder="输入福利内容后回车添加"
                  className="flex-1 h-10 px-3 rounded-lg border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-all text-sm text-gray-800"
                />
                <button
                  onClick={handleAddBenefit}
                  className="h-10 px-3 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-medium transition-colors flex items-center gap-1"
                >
                  <Plus size={16} />
                  添加
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-gray-500 flex items-center justify-between">
                <span>福利列表</span>
                <span className="text-gray-400">{formData.benefits?.length || 0} 项</span>
              </div>
              {!formData.benefits || formData.benefits.length === 0 ? (
                <div className="rounded-lg border-2 border-dashed border-gray-200 bg-gray-50 p-6 text-center">
                  <div className="text-xs text-gray-400">暂无福利项，添加一些福利吧</div>
                </div>
              ) : (
                <div className="space-y-2">
                  {formData.benefits.map((benefit, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-green-50 border border-green-100 group"
                    >
                      <span className="text-green-500 text-sm">✓</span>
                      <span className="flex-1 text-sm text-gray-700 truncate">{benefit}</span>
                      <button
                        onClick={() => handleRemoveBenefit(index)}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-100 text-gray-400 hover:text-red-500 transition-all"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'promo' && promoStyle && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1">
                <Type size={12} className="text-purple-500" />
                宣传文案
              </label>
              <input
                type="text"
                value={formData.promoText || ''}
                onChange={(e) => handleInputChange('promoText', e.target.value)}
                placeholder="例如：限时优惠、新用户专享"
                className="w-full h-10 px-3 rounded-lg border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-all text-sm font-medium text-gray-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  文字颜色
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={promoStyle.color}
                    onChange={(e) => handlePromoStyleChange('color', e.target.value)}
                    className="w-8 h-10 rounded-lg border border-gray-200 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={promoStyle.color}
                    onChange={(e) => handlePromoStyleChange('color', e.target.value)}
                    className="flex-1 h-10 px-2 rounded-lg border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none text-xs font-mono text-gray-700"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  背景颜色
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={promoStyle.bgColor}
                    onChange={(e) => handlePromoStyleChange('bgColor', e.target.value)}
                    className="w-8 h-10 rounded-lg border border-gray-200 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={promoStyle.bgColor}
                    onChange={(e) => handlePromoStyleChange('bgColor', e.target.value)}
                    className="flex-1 h-10 px-2 rounded-lg border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none text-xs font-mono text-gray-700"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">
                字体大小: {promoStyle.fontSize}px
              </label>
              <input
                type="range"
                min="10"
                max="24"
                step="1"
                value={promoStyle.fontSize}
                onChange={(e) => handlePromoStyleChange('fontSize', parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">
                字体粗细
              </label>
              <div className="flex gap-2">
                {(['normal', 'bold', 'bolder'] as const).map((weight) => (
                  <button
                    key={weight}
                    onClick={() => handlePromoStyleChange('fontWeight', weight)}
                    className={`flex-1 h-9 rounded-lg text-xs font-medium transition-all ${
                      promoStyle.fontWeight === weight
                        ? 'bg-indigo-500 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                    style={{ fontWeight: weight }}
                  >
                    {weight === 'normal' ? '常规' : weight === 'bold' ? '加粗' : '特粗'}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100">
              <div className="text-xs font-medium text-gray-600 mb-2">实时预览</div>
              <div className="rounded-lg bg-gray-50 p-4 flex items-center justify-center">
                {formData.promoText ? (
                  <span
                    className="px-3 py-1.5 rounded-md font-semibold"
                    style={{
                      color: promoStyle.color,
                      backgroundColor: promoStyle.bgColor,
                      fontSize: `${promoStyle.fontSize}px`,
                      fontWeight: promoStyle.fontWeight
                    }}
                  >
                    {formData.promoText}
                  </span>
                ) : (
                  <span className="text-xs text-gray-400">请输入宣传文案</span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-gray-100 p-4 bg-gray-50/50">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className={`w-full h-11 rounded-lg font-semibold text-sm transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 ${
            saveSuccess
              ? 'bg-green-500 hover:bg-green-600 text-white'
              : 'bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white'
          } disabled:opacity-60 disabled:cursor-not-allowed`}
        >
          {isSaving ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              保存中...
            </>
          ) : saveSuccess ? (
            <>
              <Save size={16} />
              保存成功
            </>
          ) : (
            <>
              <Save size={16} />
              保存配置
            </>
          )}
        </button>
      </div>
    </div>
  );
}
