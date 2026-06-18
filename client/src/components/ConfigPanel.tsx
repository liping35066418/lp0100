import { useState } from 'react';
import {
  Settings2,
  Save,
  X,
  PlusCircle,
  MinusCircle,
  Sparkles,
  Palette
} from 'lucide-react';
import { usePackageStore } from '../store/packageStore';
import { PACKAGE_TYPE_META } from '../types';
import type { PromoStyle } from '../types';

const PRESET_COLORS: { name: string; color: string; bgColor: string }[] = [
  { name: '活力橙', color: '#FF6B35', bgColor: '#FFF3EB' },
  { name: '浪漫粉', color: '#E91E63', bgColor: '#FCE4EC' },
  { name: '高贵紫', color: '#9C27B0', bgColor: '#F3E5F5' },
  { name: '优雅金', color: '#FFD700', bgColor: '#FFF8E1' },
  { name: '清新绿', color: '#10B981', bgColor: '#ECFDF5' },
  { name: '深邃蓝', color: '#3B82F6', bgColor: '#EFF6FF' }
];

type TabKey = 'basic' | 'pricing' | 'benefits' | 'style';

export function ConfigPanel() {
  const { packages, selectedId, updatePackage, selectPackage } = usePackageStore();
  const [activeTab, setActiveTab] = useState<TabKey>('basic');
  const [editingBenefit, setEditingBenefit] = useState<number | null>(null);
  const [benefitDraft, setBenefitDraft] = useState('');

  const selectedPackage = packages.find((p) => p.id === selectedId) || null;

  const tabs: { key: TabKey; label: string; icon: typeof Settings2 }[] = [
    { key: 'basic', label: '基础信息', icon: Settings2 },
    { key: 'pricing', label: '定价计费', icon: Sparkles },
    { key: 'benefits', label: '福利配置', icon: PlusCircle },
    { key: 'style', label: '宣传样式', icon: Palette }
  ];

  if (!selectedPackage) {
    return (
      <div className="w-80 rounded-2xl bg-white border border-gray-200 shadow-lg p-6 flex flex-col items-center justify-center min-h-[400px]">
        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
          <Settings2 className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-700 mb-2">请选择套餐</h3>
        <p className="text-sm text-gray-500 text-center">
          在左侧列表中选择一个套餐，即可在此处编辑详细配置
        </p>
      </div>
    );
  }

  const meta = PACKAGE_TYPE_META[selectedPackage.type];

  const handleUpdate = async (data: Partial<typeof selectedPackage>) => {
    await updatePackage(selectedPackage.id, data);
  };

  const handleAddBenefit = () => {
    const newBenefits = [...selectedPackage.benefits, '新福利项'];
    handleUpdate({ benefits: newBenefits });
  };

  const handleRemoveBenefit = (index: number) => {
    const newBenefits = selectedPackage.benefits.filter((_, i) => i !== index);
    handleUpdate({ benefits: newBenefits });
  };

  const handleEditBenefitStart = (index: number) => {
    setEditingBenefit(index);
    setBenefitDraft(selectedPackage.benefits[index]);
  };

  const handleEditBenefitSave = (index: number) => {
    if (benefitDraft.trim()) {
      const newBenefits = [...selectedPackage.benefits];
      newBenefits[index] = benefitDraft.trim();
      handleUpdate({ benefits: newBenefits });
    }
    setEditingBenefit(null);
    setBenefitDraft('');
  };

  const handleApplyPresetColor = (preset: { color: string; bgColor: string }) => {
    const newPromoStyle: PromoStyle = {
      ...selectedPackage.promoStyle,
      color: preset.color,
      bgColor: preset.bgColor
    };
    handleUpdate({ promoStyle: newPromoStyle });
  };

  const handleSaveAll = () => {
    selectPackage(null);
    setTimeout(() => selectPackage(selectedPackage.id), 0);
  };

  return (
    <div className="w-80 rounded-2xl bg-white border border-gray-200 shadow-lg flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className={`w-9 h-9 rounded-xl ${meta.iconBg} flex items-center justify-center`}>
            <Settings2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-semibold text-gray-800">{selectedPackage.name}</div>
            <div className="text-xs text-gray-500">{meta.label} · 配置面板</div>
          </div>
        </div>
        <button
          onClick={() => selectPackage(null)}
          className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex border-b border-gray-100 px-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 flex flex-col items-center gap-1 py-3 px-2 text-xs transition-all relative ${
                isActive
                  ? 'text-indigo-600 font-semibold'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {isActive && (
                <div className="absolute bottom-0 left-2 right-2 h-0.5 bg-indigo-500 rounded-full" />
              )}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {activeTab === 'basic' && (
          <>
            <div className="space-y-2">
              <label className="block text-xs font-medium text-gray-600">套餐名称</label>
              <input
                type="text"
                value={selectedPackage.name}
                onChange={(e) => handleUpdate({ name: e.target.value })}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-gray-600">可借数量（本）</label>
              <input
                type="number"
                min={1}
                value={selectedPackage.borrowCount}
                onChange={(e) => handleUpdate({ borrowCount: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-gray-600">
                有效时长（{meta.unit}）
              </label>
              <input
                type="number"
                min={1}
                value={selectedPackage.durationDays}
                onChange={(e) => handleUpdate({ durationDays: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
              />
            </div>

            <div className="flex items-center justify-between py-2">
              <div>
                <div className="text-sm font-medium text-gray-800">启用状态</div>
                <div className="text-xs text-gray-500 mt-0.5">
                  {selectedPackage.enabled ? '套餐已启用，可正常使用' : '套餐已禁用，暂不可用'}
                </div>
              </div>
              <button
                onClick={() => handleUpdate({ enabled: !selectedPackage.enabled })}
                className={`relative w-12 h-7 rounded-full transition-colors ${
                  selectedPackage.enabled ? 'bg-indigo-500' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                    selectedPackage.enabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </>
        )}

        {activeTab === 'pricing' && (
          <>
            <div className="space-y-2">
              <label className="block text-xs font-medium text-gray-600">原价（元）</label>
              <input
                type="number"
                step="0.01"
                min={0}
                value={selectedPackage.originalPrice}
                onChange={(e) => handleUpdate({ originalPrice: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-gray-600">售价（元）</label>
              <input
                type="number"
                step="0.01"
                min={0}
                value={selectedPackage.price}
                onChange={(e) => handleUpdate({ price: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-gray-600">折扣设置</label>
                <span className="text-sm font-bold text-indigo-600">
                  {(selectedPackage.discount * 10).toFixed(1)}折
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                step={0.1}
                value={selectedPackage.discount * 10}
                onChange={(e) =>
                  handleUpdate({
                    discount: parseFloat((parseFloat(e.target.value) / 10).toFixed(2)) || 0
                  })
                }
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
              <div className="flex justify-between text-xs text-gray-400">
                <span>0折</span>
                <span>5折</span>
                <span>10折</span>
              </div>
            </div>

            <div className="mt-4 p-4 rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100">
              <div className="text-xs font-medium text-indigo-700 mb-2">价格预览</div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-indigo-600">
                  ¥{selectedPackage.price.toFixed(2)}
                </span>
                <span className="text-sm text-gray-400 line-through">
                  ¥{selectedPackage.originalPrice.toFixed(2)}
                </span>
              </div>
              <div className="text-xs text-indigo-600 mt-1">
                立省 ¥{(selectedPackage.originalPrice - selectedPackage.price).toFixed(2)}
              </div>
            </div>
          </>
        )}

        {activeTab === 'benefits' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-600">
                福利列表（{selectedPackage.benefits.length}项）
              </span>
              <button
                onClick={handleAddBenefit}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-600 text-xs font-medium hover:bg-indigo-100 transition-colors"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                添加
              </button>
            </div>

            <div className="space-y-2">
              {selectedPackage.benefits.map((benefit, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-gray-50 border border-gray-100 group"
                >
                  <span className="w-6 h-6 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                    {idx + 1}
                  </span>
                  {editingBenefit === idx ? (
                    <input
                      type="text"
                      autoFocus
                      value={benefitDraft}
                      onChange={(e) => setBenefitDraft(e.target.value)}
                      onBlur={() => handleEditBenefitSave(idx)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleEditBenefitSave(idx);
                        if (e.key === 'Escape') {
                          setEditingBenefit(null);
                          setBenefitDraft('');
                        }
                      }}
                      className="flex-1 px-2 py-1 text-sm rounded-lg border border-indigo-300 focus:ring-2 focus:ring-indigo-100 outline-none"
                    />
                  ) : (
                    <span
                      onDoubleClick={() => handleEditBenefitStart(idx)}
                      className="flex-1 text-sm text-gray-700 cursor-pointer select-none"
                    >
                      {benefit}
                    </span>
                  )}
                  <button
                    onClick={() => handleRemoveBenefit(idx)}
                    className="opacity-0 group-hover:opacity-100 w-7 h-7 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 flex items-center justify-center transition-all"
                  >
                    <MinusCircle className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {selectedPackage.benefits.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                <PlusCircle className="w-10 h-10 mx-auto mb-2 opacity-40" />
                <p className="text-sm">暂无福利项，点击上方添加按钮创建</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'style' && (
          <div className="space-y-5">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-gray-600">宣传文案</label>
              <input
                type="text"
                value={selectedPackage.promoText}
                onChange={(e) => handleUpdate({ promoText: e.target.value })}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
                placeholder="例如：限时特惠"
              />
            </div>

            <div className="space-y-3">
              <div className="text-xs font-medium text-gray-600">预设配色</div>
              <div className="grid grid-cols-6 gap-2">
                {PRESET_COLORS.map((preset) => {
                  const isActive =
                    selectedPackage.promoStyle.color === preset.color &&
                    selectedPackage.promoStyle.bgColor === preset.bgColor;
                  return (
                    <button
                      key={preset.name}
                      onClick={() => handleApplyPresetColor(preset)}
                      className={`relative flex flex-col items-center gap-1 p-2 rounded-xl border-2 transition-all ${
                        isActive ? 'border-indigo-500 bg-indigo-50/50' : 'border-transparent hover:bg-gray-50'
                      }`}
                      title={preset.name}
                    >
                      <div className="flex gap-0.5">
                        <div
                          className="w-4 h-4 rounded-l-md"
                          style={{ backgroundColor: preset.bgColor }}
                        />
                        <div
                          className="w-4 h-4 rounded-r-md"
                          style={{ backgroundColor: preset.color }}
                        />
                      </div>
                      <span className="text-[10px] text-gray-500">{preset.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-gray-600">字号</label>
                <span className="text-xs text-gray-500">{selectedPackage.promoStyle.fontSize}px</span>
              </div>
              <input
                type="range"
                min={10}
                max={24}
                value={selectedPackage.promoStyle.fontSize}
                onChange={(e) =>
                  handleUpdate({
                    promoStyle: {
                      ...selectedPackage.promoStyle,
                      fontSize: parseInt(e.target.value)
                    }
                  })
                }
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-gray-600">字重</div>
              <div className="grid grid-cols-3 gap-2">
                {(['normal', 'bold', 'bolder'] as const).map((weight) => {
                  const isActive = selectedPackage.promoStyle.fontWeight === weight;
                  const labels = { normal: '常规', bold: '粗体', bolder: '特粗' };
                  return (
                    <button
                      key={weight}
                      onClick={() =>
                        handleUpdate({
                          promoStyle: {
                            ...selectedPackage.promoStyle,
                            fontWeight: weight
                          }
                        })
                      }
                      className={`py-2 rounded-xl text-xs font-medium transition-all ${
                        isActive
                          ? 'bg-indigo-500 text-white shadow-sm'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                      style={{ fontWeight: weight }}
                    >
                      {labels[weight]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-medium text-gray-600">样式预览</div>
              <div className="p-5 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
                <div
                  className="inline-flex items-center px-4 py-2 rounded-full"
                  style={{
                    backgroundColor: selectedPackage.promoStyle.bgColor,
                    color: selectedPackage.promoStyle.color,
                    fontSize: `${selectedPackage.promoStyle.fontSize}px`,
                    fontWeight: selectedPackage.promoStyle.fontWeight
                  }}
                >
                  <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                  {selectedPackage.promoText || '限时优惠'}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="px-5 py-4 border-t border-gray-100">
        <button
          onClick={handleSaveAll}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:brightness-105 active:scale-[0.98] transition-all"
        >
          <Save className="w-4 h-4" />
          保存配置
        </button>
      </div>
    </div>
  );
}
