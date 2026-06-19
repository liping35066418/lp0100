import { useEffect } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { BookOpen, Library, Server, ServerCrash, RefreshCw } from 'lucide-react';
import { ComponentPalette } from './components/ComponentPalette';
import { PackageCanvas } from './components/PackageCanvas';
import { ConfigPanel } from './components/ConfigPanel';
import { CalculatorPanel } from './components/CalculatorPanel';
import { PackageCard } from './components/PackageCard';
import { usePackageStore } from './store/packageStore';
import type { PackageType } from './types';
import './App.css';

function App() {
  const {
    packages,
    fetchPackages,
    createPackage,
    reorderPackages,
    selectedId,
    selectPackage,
    togglePackageEnabled,
    deletePackage,
    error
  } = usePackageStore();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeType, setActiveType] = useState<PackageType | null>(null);

  useEffect(() => {
    fetchPackages();
  }, []);

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    setActiveId(String(active.id));
    const data = active.data.current;
    if (data?.type === 'palette-item') {
      setActiveType(data.packageType as PackageType);
    } else {
      setActiveType(null);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeData = active.data.current;

    if (activeData?.type === 'palette-item' && String(over.id) === 'package-canvas') {
      return;
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setActiveType(null);

    if (!over) return;

    const activeData = active.data.current;

    if (activeData?.type === 'palette-item') {
      if (String(over.id) === 'package-canvas') {
        try {
          await createPackage(activeData.packageType as PackageType);
        } catch (err) {
          console.error('创建套餐失败:', err);
        }
      }
      return;
    }

    if (activeData?.type === 'package-card') {
      const oldIndex = packages.findIndex(p => p.id === String(active.id));
      const newIndex = packages.findIndex(p => p.id === String(over.id));

      if (oldIndex !== newIndex && oldIndex !== -1 && newIndex !== -1) {
        const reordered = arrayMove(packages, oldIndex, newIndex);
        await reorderPackages(reordered.map(p => p.id));
      }
    }
  };

  const activePkg = activeId
    ? packages.find(p => p.id === activeId) || null
    : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/30">
      <header className="bg-white/80 backdrop-blur-xl border-b border-gray-200/80 sticky top-0 z-50">
        <div className="max-w-[1920px] mx-auto px-6 py-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <Library size={22} className="text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  绘本馆借阅套餐 · 可视化配置器
                </h1>
                <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-2">
                  <BookOpen size={11} />
                  拖拽组件 · 配置规则 · 实时演算 · 独立调试
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <StatusBadge
                  label="计费配置 (8860)"
                  port={8860}
                  color="indigo"
                />
                <StatusBadge
                  label="费用演算 (3860)"
                  port={3860}
                  color="rose"
                />
              </div>
              <button
                onClick={fetchPackages}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium transition-colors"
              >
                <RefreshCw size={13} />
                刷新配置
              </button>
            </div>
          </div>
        </div>
      </header>

      {error && (
        <div className="max-w-[1920px] mx-auto px-6 pt-4">
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-center gap-3 text-sm text-red-700">
            <ServerCrash size={18} />
            <span className="font-semibold">服务连接异常:</span>
            <span>{error}</span>
            <span className="text-xs text-red-500 ml-auto">
              请检查后端服务是否已启动 (npm run dev:config / dev:calc)
            </span>
          </div>
        </div>
      )}

      <main className="max-w-[1920px] mx-auto px-6 py-5">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-5 h-[calc(100vh-150px)] min-h-[780px]">
            <ComponentPalette />
            <PackageCanvas />
            <div className="flex flex-col gap-5 w-80 shrink-0">
              <div className="flex-1 min-h-0">
                <ConfigPanel />
              </div>
            </div>
            <div className="shrink-0">
              <CalculatorPanel />
            </div>
          </div>

          <DragOverlay>
            {activeType ? (
              <PaletteDragOverlay type={activeType} />
            ) : activePkg ? (
              <div className="w-[440px] opacity-90 shadow-2xl rounded-2xl overflow-hidden">
                <PackageCard
                  pkg={activePkg}
                  isSelected={selectedId === activePkg.id}
                  onSelect={() => selectPackage(activePkg.id)}
                  onDelete={() => deletePackage(activePkg.id)}
                  onToggleEnabled={() => togglePackageEnabled(activePkg.id)}
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </main>

      <footer className="max-w-[1920px] mx-auto px-6 pb-6">
        <div className="text-center text-[11px] text-gray-400 space-y-1">
          <div>© 绘本馆业务规则调试系统 · 本配置工具数据独立存储，与其他系统无互通</div>
          <div className="flex items-center justify-center gap-2">
            <Server size={10} />
            配置服务: localhost:8860 · 演算服务: localhost:3860
          </div>
        </div>
      </footer>
    </div>
  );
}

import { useState } from 'react';
import { Sun, CalendarDays, Calendar, Crown } from 'lucide-react';
import type { PackageType as PT } from './types';
import { PACKAGE_TYPE_META as PTM } from './types';

const ICON_MAP = {
  Sun,
  CalendarDays,
  Calendar,
  Crown
};

function PaletteDragOverlay({ type }: { type: PT }) {
  const meta = PTM[type];
  const Icon = ICON_MAP[meta.icon as keyof typeof ICON_MAP];
  return (
    <div
      className={`w-56 bg-gradient-to-br ${meta.gradient} rounded-2xl p-4 shadow-2xl text-white opacity-95`}
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-white/25 backdrop-blur flex items-center justify-center">
          <Icon size={22} />
        </div>
        <div>
          <div className="font-bold text-base">{meta.label}</div>
          <div className="text-xs text-white/80">点击画布完成添加</div>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ label, port, color }: {
  label: string;
  port: number;
  color: 'indigo' | 'rose';
}) {
  const [online, setOnline] = useState<boolean | null>(null);

  useEffect(() => {
    const check = async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);
        await fetch(`http://localhost:${port}${port === 3860 ? '/api/health' : '/api/packages'}`, {
          signal: controller.signal,
          mode: 'no-cors'
        });
        clearTimeout(timeoutId);
        setOnline(true);
      } catch {
        setOnline(false);
      }
    };
    check();
    const interval = setInterval(check, 15000);
    return () => clearInterval(interval);
  }, [port]);

  const colorMap = {
    indigo: {
      bg: 'bg-indigo-50',
      border: 'border-indigo-200',
      text: 'text-indigo-700',
      dot: 'bg-indigo-500'
    },
    rose: {
      bg: 'bg-rose-50',
      border: 'border-rose-200',
      text: 'text-rose-700',
      dot: 'bg-rose-500'
    }
  }[color];

  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border ${colorMap.border} ${colorMap.bg}`}>
      <div className="relative">
        <span className={`block w-2 h-2 rounded-full ${online === null ? 'bg-gray-300' : online ? colorMap.dot : 'bg-red-500'} ${online ? 'animate-pulse' : ''}`} />
        {online && (
          <span className={`absolute inset-0 w-2 h-2 rounded-full ${colorMap.dot} animate-ping opacity-40`} />
        )}
      </div>
      <span className={`text-[11px] font-semibold ${colorMap.text}`}>
        {label}
      </span>
      <span className="text-[10px] text-gray-400 font-mono">
        {online === null ? '检查中' : online ? '在线' : '离线'}
      </span>
    </div>
  );
}

export default App;
