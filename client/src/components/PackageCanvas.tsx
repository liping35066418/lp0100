import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Plus, Library } from 'lucide-react';
import { PackageCard } from './PackageCard';
import { usePackageStore } from '../store/packageStore';
import type { BookPackage } from '../types';

export function PackageCanvas() {
  const {
    packages,
    selectedId,
    selectPackage,
    deletePackage,
    togglePackageEnabled,
    isLoading
  } = usePackageStore();

  const { setNodeRef, isOver } = useDroppable({
    id: 'package-canvas'
  });

  if (isLoading) {
    return (
      <div className="flex-1 bg-white/60 backdrop-blur rounded-2xl shadow-sm border border-gray-100 p-8 flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin"></div>
          <div className="text-sm text-gray-500">加载套餐配置...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <span className="w-1 h-6 bg-gradient-to-b from-emerald-500 to-teal-500 rounded-full"></span>
            套餐配置画布
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            共 {packages.length} 个套餐 · 已启用 {packages.filter(p => p.enabled).length} 个
          </p>
        </div>
      </div>

      <div
        ref={setNodeRef}
        className={`flex-1 bg-white rounded-2xl shadow-sm border-2 transition-all duration-200 p-6 overflow-y-auto ${
          isOver
            ? 'border-indigo-400 border-dashed bg-indigo-50/50'
            : 'border-gray-100'
        }`}
      >
        {packages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-20">
            <div className={`w-24 h-24 rounded-2xl flex items-center justify-center mb-5 ${
              isOver ? 'bg-indigo-100' : 'bg-gray-100'
            }`}>
              {isOver ? (
                <Plus size={40} className="text-indigo-500 animate-pulse" />
              ) : (
                <Library size={40} className="text-gray-400" />
              )}
            </div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">
              {isOver ? '释放即可添加套餐' : '画布空空如也'}
            </h3>
            <p className="text-sm text-gray-500 max-w-xs">
              从左侧组件库拖拽日卡、周卡、月卡或年卡到此处，开始配置绘本馆借阅方案
            </p>
          </div>
        ) : (
          <SortableContext
            items={packages.map(p => p.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {packages.map((pkg: BookPackage) => (
                <PackageCard
                  key={pkg.id}
                  pkg={pkg}
                  isSelected={selectedId === pkg.id}
                  onSelect={() => selectPackage(pkg.id)}
                  onDelete={() => deletePackage(pkg.id)}
                  onToggleEnabled={() => togglePackageEnabled(pkg.id)}
                />
              ))}
            </div>
          </SortableContext>
        )}
      </div>
    </div>
  );
}
