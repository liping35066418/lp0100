import { useDraggable } from '@dnd-kit/core';
import { Sun, CalendarDays, Calendar, Crown } from 'lucide-react';
import type { PackageType } from '../types';
import { PACKAGE_TYPE_META } from '../types';

const ICON_MAP = {
  Sun,
  CalendarDays,
  Calendar,
  Crown
};

interface PaletteItemProps {
  type: PackageType;
}

function PaletteItem({ type }: PaletteItemProps) {
  const meta = PACKAGE_TYPE_META[type];
  const Icon = ICON_MAP[meta.icon as keyof typeof ICON_MAP];
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `palette-${type}`,
    data: { type: 'palette-item', packageType: type }
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${isDragging ? 1.05 : 1})`,
    zIndex: isDragging ? 999 : 1,
    opacity: isDragging ? 0.9 : 1
  } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`bg-gradient-to-br ${meta.gradient} rounded-xl p-4 cursor-grab active:cursor-grabbing shadow-lg hover:shadow-xl transition-all duration-200 text-white select-none group`}
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-white/20 backdrop-blur flex items-center justify-center group-hover:scale-110 transition-transform">
          <Icon size={22} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-bold text-base truncate">{meta.label}</div>
          <div className="text-xs text-white/80 truncate">拖拽添加套餐</div>
        </div>
      </div>
      <div className="mt-3 pt-3 border-t border-white/20 text-xs text-white/90 space-y-1">
        <div className="flex justify-between">
          <span>默认时长</span>
          <span className="font-semibold">{meta.defaultDuration}{meta.unit === '天' ? '天' : meta.unit === '周' ? '天' : meta.unit === '月' ? '天' : '天'}</span>
        </div>
        <div className="flex justify-between">
          <span>可借数量</span>
          <span className="font-semibold">{meta.defaultCount}本</span>
        </div>
        <div className="flex justify-between">
          <span>参考价格</span>
          <span className="font-semibold">¥{meta.defaultPrice}</span>
        </div>
      </div>
    </div>
  );
}

export function ComponentPalette() {
  const types: PackageType[] = ['daily', 'weekly', 'monthly', 'yearly'];

  return (
    <div className="w-64 bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col h-full">
      <div className="mb-4">
        <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
          <span className="w-1 h-6 bg-gradient-to-b from-indigo-500 to-purple-500 rounded-full"></span>
          套餐组件库
        </h2>
        <p className="text-xs text-gray-500 mt-1">拖拽组件到右侧画布</p>
      </div>

      <div className="space-y-3 flex-1 overflow-y-auto pr-1">
        {types.map(type => (
          <PaletteItem key={type} type={type} />
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100">
        <div className="bg-amber-50 rounded-lg p-3 border border-amber-100">
          <div className="text-xs font-semibold text-amber-700 flex items-center gap-1.5 mb-1">
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            使用提示
          </div>
          <ul className="text-[11px] text-amber-600 space-y-0.5">
            <li>• 拖拽添加日/周/月/年卡</li>
            <li>• 支持自由调整排序</li>
            <li>• 实时演算借阅费用</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
