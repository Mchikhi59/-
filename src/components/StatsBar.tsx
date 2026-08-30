import React from 'react';
import { DashboardStats } from '../types';
import { 
  Flame, 
  Zap, 
  TreePine, 
  Plane, 
  Truck, 
  Satellite, 
  Clock,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';

interface StatsBarProps {
  stats: DashboardStats | null;
  activeWilayasCount: number;
}

export const StatsBar: React.FC<StatsBarProps> = ({ stats, activeWilayasCount }) => {
  if (!stats) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 animate-pulse">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-20 bg-slate-900/80 rounded-xl border border-slate-800" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {/* 1. Active Wildfires */}
      <div className="bg-slate-900/90 border border-red-900/50 p-3.5 rounded-xl shadow-lg relative overflow-hidden group hover:border-red-600/60 transition">
        <div className="absolute top-0 right-0 w-16 h-16 bg-red-600/10 rounded-full blur-xl group-hover:bg-red-600/20 transition" />
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] font-bold text-slate-400">بؤر الحرائق النشطة</span>
          <span className="p-1 rounded-md bg-red-950/80 text-red-400 border border-red-800/50">
            <Flame className="w-4 h-4 animate-pulse" />
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-black text-red-400 font-mono">{stats.totalActive}</span>
          <span className="text-[10px] text-red-400/80 font-semibold">بؤرة مراقبة فورية</span>
        </div>
        <div className="text-[10px] text-slate-400 mt-1 flex items-center justify-between">
          <span>تحت السيطرة: <b className="text-blue-400 font-mono">{stats.totalContained}</b></span>
          <span>المخمدة: <b className="text-emerald-400 font-mono">{stats.totalExtinguished}</b></span>
        </div>
      </div>

      {/* 2. Total Thermal Radiative Power FRP */}
      <div className="bg-slate-900/90 border border-amber-900/50 p-3.5 rounded-xl shadow-lg relative overflow-hidden group hover:border-amber-600/60 transition">
        <div className="absolute top-0 right-0 w-16 h-16 bg-amber-600/10 rounded-full blur-xl group-hover:bg-amber-600/20 transition" />
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] font-bold text-slate-400">طاقة الإشعاع (FRP)</span>
          <span className="p-1 rounded-md bg-amber-950/80 text-amber-400 border border-amber-800/50">
            <Zap className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-black text-amber-300 font-mono">{stats.totalThermalPowerMW}</span>
          <span className="text-[10px] text-amber-400/80 font-semibold">MegaWatt</span>
        </div>
        <div className="text-[10px] text-slate-400 mt-1">
          <span>معدل الشدة الحرارية للحرائق</span>
        </div>
      </div>

      {/* 3. Estimated Burned Area */}
      <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl shadow-lg relative overflow-hidden group hover:border-slate-700 transition">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] font-bold text-slate-400">المساحة المقدرة</span>
          <span className="p-1 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
            <TreePine className="w-4 h-4 text-emerald-400" />
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-black text-slate-100 font-mono">{stats.estimatedBurnedAreaHa.toLocaleString()}</span>
          <span className="text-[10px] text-slate-400 font-semibold">هكتار (Ha)</span>
        </div>
        <div className="text-[10px] text-slate-400 mt-1">
          <span>تقدير عبر كوبرنيكوس و ASAL</span>
        </div>
      </div>

      {/* 4. Air Assets Deployed */}
      <div className="bg-slate-900/90 border border-blue-900/50 p-3.5 rounded-xl shadow-lg relative overflow-hidden group hover:border-blue-600/60 transition">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] font-bold text-slate-400">الوسائل الجوية المسخرة</span>
          <span className="p-1 rounded-md bg-blue-950/80 text-blue-400 border border-blue-800/50">
            <Plane className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-black text-blue-300 font-mono">{stats.airAssetsDeployed}</span>
          <span className="text-[10px] text-blue-400/80 font-semibold">طائرة مروحية وقاذفة</span>
        </div>
        <div className="text-[10px] text-blue-300/80 mt-1">
          <span>بيريف Be-200 + Air Tractor</span>
        </div>
      </div>

      {/* 5. Ground Units Mobilized */}
      <div className="bg-slate-900/90 border border-emerald-900/50 p-3.5 rounded-xl shadow-lg relative overflow-hidden group hover:border-emerald-600/60 transition">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] font-bold text-slate-400">الأرتال المتنقلة للحماية</span>
          <span className="p-1 rounded-md bg-emerald-950/80 text-emerald-400 border border-emerald-800/50">
            <Truck className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-black text-emerald-300 font-mono">{stats.groundUnitsMobilized}</span>
          <span className="text-[10px] text-emerald-400/80 font-semibold">رتل ووحدة تدخل</span>
        </div>
        <div className="text-[10px] text-emerald-400/80 mt-1">
          <span>جاهزية قصوى 100%</span>
        </div>
      </div>

      {/* 6. Satellite Latency & Coverage */}
      <div className="bg-slate-900/90 border border-purple-900/50 p-3.5 rounded-xl shadow-lg relative overflow-hidden group hover:border-purple-600/60 transition">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] font-bold text-slate-400">زمن تأخر البيانات (Latency)</span>
          <span className="p-1 rounded-md bg-purple-950/80 text-purple-400 border border-purple-800/50">
            <Satellite className="w-4 h-4 text-purple-400" />
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-black text-purple-300 font-mono">{stats.satelliteDataLatencyMinutes}</span>
          <span className="text-[10px] text-purple-400/80 font-semibold">دقيقة (Near Real-Time)</span>
        </div>
        <div className="text-[10px] text-purple-300/80 mt-1 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>FIRMS Direct Ingest</span>
        </div>
      </div>
    </div>
  );
};
