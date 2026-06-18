import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2, Edit3, Power, PowerOff, BookOpen, Clock, Tag, Sparkles } from 'lucide-react';
import type { BookPackage } from '../types';
import { PACKAGE_TYPE_META } from '../types';

interface PackageCardProps {
  pkg: BookPackage;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onToggleEnabled: () => void;
}

export function PackageCard({ pkg, isSelected, onSelect, onDelete, onToggleEnabled }: PackageCardProps) {
  const meta = PACKAGE_TYPE_META[pkg.type];
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: pkg.id, data: { type: 'package-card', packageId: pkg.id } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : 1
  };

  const discountPercent = Math.round(pkg.discount * 10);

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest('.action-btn') && !(e.target as HTMLElement).closest('.drag-handle')) {
          onSelect();
        }
      }}
      className={`relative rounded-2xl overflow-hidden transition-all duration-200 cursor-pointer ${
        isSelected
          ? 'ring-2 ring-indigo-500 ring-offset-2 shadow-xl scale-[1.01]'
          : 'shadow-md hover:shadow-lg hover:-translate-y-0.5'
      } ${pkg.enabled ? '' : 'opacity-60 grayscale'}`}
    >
      <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${meta.gradient}`}></div>

      <div className="bg-white p-5">
        <div className="flex items-start gap-3">
          <div
            className="drag-handle cursor-grab active:cursor-grabbing p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors mt-0.5"
            {...attributes}
            {...listeners}
          >
            <GripVertical size={18} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <div className={`px-2 py-0.5 rounded-md text-xs font-bold bg-gradient-to-r ${meta.gradient} text-white`}>
                {meta.label}
              </div>
              {pkg.promoText && (
                <div
                  className="px-2 py-0.5 rounded-md text-xs font-semibold"
                  style={{
                    color: pkg.promoStyle.color,
                    backgroundColor: pkg.promoStyle.bgColor,
                    fontSize: `${pkg.promoStyle.fontSize - 2}px`,
                    fontWeight: pkg.promoStyle.fontWeight
                  }}
                >
                  <Sparkles size={10} className="inline mr-0.5 -mt-0.5" />
                  {pkg.promoText}
                </div>
              )}
              <div className="flex-1"></div>
              <div className="flex items-center gap-1">
                <button
                  className="action-btn p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-indigo-600 transition-colors"
                  onClick={onSelect}
                  title="编辑配置"
                >
                  <Edit3 size={15} />
                </button>
                <button
                  className="action-btn p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                  onClick={onToggleEnabled}
                  title={pkg.enabled ? '禁用套餐' : '启用套餐'}
                >
                  {pkg.enabled ? (
                    <Power size={15} className="text-green-500" />
                  ) : (
                    <PowerOff size={15} className="text-gray-400" />
                  )}
                </button>
                <button
                  className="action-btn p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                  onClick={onDelete}
                  title="删除套餐"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>

            <h3 className="text-lg font-bold text-gray-800 truncate mb-3">{pkg.name}</h3>

            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="bg-blue-50 rounded-lg p-2.5 text-center">
                <div className="flex items-center justify-center gap-1 text-blue-500 mb-1">
                  <BookOpen size={14} />
                </div>
                <div className="text-lg font-bold text-blue-700">{pkg.borrowCount}</div>
                <div className="text-[11px] text-blue-500/80">可借绘本</div>
              </div>
              <div className="bg-green-50 rounded-lg p-2.5 text-center">
                <div className="flex items-center justify-center gap-1 text-green-500 mb-1">
                  <Clock size={14} />
                </div>
                <div className="text-lg font-bold text-green-700">{pkg.durationDays}</div>
                <div className="text-[11px] text-green-500/80">有效天数</div>
              </div>
              <div className="bg-orange-50 rounded-lg p-2.5 text-center">
                <div className="flex items-center justify-center gap-1 text-orange-500 mb-1">
                  <Tag size={14} />
                </div>
                <div className="text-lg font-bold text-orange-700">{discountPercent}折</div>
                <div className="text-[11px] text-orange-500/80">折扣力度</div>
              </div>
            </div>

            <div className="flex items-end justify-between pt-3 border-t border-gray-100">
              <div>
                <div className="text-xs text-gray-400 line-through mb-0.5">
                  ¥{pkg.originalPrice.toFixed(2)}
                </div>
                <div className="flex items-baseline gap-0.5">
                  <span className="text-sm text-red-500 font-semibold">¥</span>
                  <span className="text-2xl font-bold text-red-500">{pkg.price.toFixed(2)}</span>
                </div>
              </div>
              <div className="bg-red-50 text-red-600 text-xs font-semibold px-2.5 py-1 rounded-full">
                立省 ¥{(pkg.originalPrice - pkg.price * pkg.discount).toFixed(0)}
              </div>
            </div>

            {pkg.benefits && pkg.benefits.length > 0 && (
              <div className="mt-3 pt-3 border-t border-dashed border-gray-200">
                <div className="text-[11px] text-gray-400 mb-1.5 flex items-center gap-1">
                  <Sparkles size={10} />
                  套餐福利
                </div>
                <div className="space-y-1">
                  {pkg.benefits.slice(0, 2).map((b, i) => (
                    <div key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
                      <span className="text-green-500 mt-0.5">✓</span>
                      <span className="line-clamp-1">{b}</span>
                    </div>
                  ))}
                  {pkg.benefits.length > 2 && (
                    <div className="text-xs text-gray-400">+{pkg.benefits.length - 2} 项福利</div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
