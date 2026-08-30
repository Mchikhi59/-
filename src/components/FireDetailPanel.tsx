import React, { useState } from 'react';
import { FireAnomaly, FireStatus } from '../types';
import { 
  Flame, 
  Satellite, 
  Wind, 
  Thermometer, 
  Droplets, 
  ShieldAlert, 
  Plane, 
  Truck, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  Share2, 
  Copy, 
  Clock, 
  MapPin, 
  Radio, 
  PhoneCall, 
  Navigation,
  Compass
} from 'lucide-react';

interface FireDetailPanelProps {
  fire: FireAnomaly | null;
  onUpdateStatus: (id: string, newStatus: FireStatus, notes?: string) => void;
  onOpenAIAnalysis: (fire: FireAnomaly) => void;
  onClose: () => void;
}

export const FireDetailPanel: React.FC<FireDetailPanelProps> = ({
  fire,
  onUpdateStatus,
  onOpenAIAnalysis,
  onClose,
}) => {
  const [copySuccess, setCopySuccess] = useState<boolean>(false);
  const [selectedAssetToAdd, setSelectedAssetToAdd] = useState<string>('');

  if (!fire) {
    return (
      <div className="h-full bg-slate-900/90 border border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center text-center text-slate-400">
        <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-3">
          <MapPin className="w-8 h-8 text-amber-500 animate-bounce" />
        </div>
        <h3 className="text-base font-bold text-slate-200 mb-1">اختر بؤرة حريق من الخريطة</h3>
        <p className="text-xs text-slate-400 max-w-xs">
          انقر على أي مؤشر بؤرة حرارية أو قمر صناعي لاستعراض كافة بيانات الاستشعار عن بعد وتوجيه وسائل الإخماد.
        </p>
      </div>
    );
  }

  const isExtreme = fire.riskLevel === 'extreme' || fire.frp >= 100;
  const isHigh = fire.riskLevel === 'high' || (fire.frp >= 50 && fire.frp < 100);

  const handleCopyAlertText = () => {
    const alertMessage = `🚨 برقية إنذار عاجل - الحماية المدنية الجزائرية:
📍 الموقع: ${fire.wilaya} - ${fire.dairaOrLocation} (${fire.forestName})
🛰️ رصد القمر الصناعي: ${fire.sensor}
🔥 طاقة الإشعاع الحراري: ${fire.frp} MW (درجة السطوع: ${fire.brightnessTempKelvin} K)
💨 سرعة الرياح: ${fire.windSpeedKmh} كم/سا (${fire.windDirection})
🌡️ الحرارة: ${fire.temperatureC}°C | الرطوبة: ${fire.humidityPercent}%
⚠️ القرى المهددة: ${fire.nearbyVillages.join('، ')}
🛡️ محيط الإخلاء الوقائي المقترح: ${fire.evacuationRadiusKm} كم
🚒 الوحدة المتدخلة: ${fire.civilProtectionUnit}`;

    navigator.clipboard.writeText(alertMessage);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 3000);
  };

  return (
    <div className="h-full bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-2xl flex flex-col overflow-y-auto font-['Cairo',sans-serif]">
      {/* Top Header */}
      <div className="flex items-start justify-between border-b border-slate-800 pb-3 mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`px-2 py-0.5 rounded-md text-xs font-bold border ${
              isExtreme 
                ? 'bg-red-500/20 text-red-400 border-red-500/40' 
                : isHigh 
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' 
                : 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40'
            }`}>
              {fire.id}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              {new Date(fire.detectionTime).toLocaleTimeString('ar-DZ')}
            </span>
          </div>
          <h2 className="text-lg font-black text-white">{fire.wilaya}</h2>
          <p className="text-xs text-amber-300 font-semibold">{fire.forestName}</p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            id="btn-ai-analyze-panel"
            onClick={() => onOpenAIAnalysis(fire)}
            className="px-3 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-lg shadow-purple-900/40 cursor-pointer"
            title="تحليل شامل للموقف التكتيكي وتوصيات الانتشار عبر الذكاء الاصطناعي"
          >
            <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            <span>تحليل ذكي AI</span>
          </button>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Satellite Sensor & Telemetry Section */}
      <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 mb-3 space-y-2">
        <div className="flex items-center justify-between text-xs border-b border-slate-800/80 pb-1.5">
          <span className="text-slate-400 flex items-center gap-1">
            <Satellite className="w-3.5 h-3.5 text-cyan-400" />
            <span>المستشعر الفضائي:</span>
          </span>
          <span className="font-bold text-cyan-300">{fire.sensor}</span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
            <span className="text-slate-400 text-[11px] block">طاقة الإشعاع الحراري (FRP):</span>
            <span className="text-base font-black text-red-400 font-mono">{fire.frp} MW</span>
          </div>

          <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
            <span className="text-slate-400 text-[11px] block">درجة حرارة السطوع:</span>
            <span className="text-base font-black text-amber-300 font-mono">{fire.brightnessTempKelvin} K</span>
            <span className="text-[10px] text-slate-400 mr-1">({Math.round(fire.brightnessTempKelvin - 273.15)}°C)</span>
          </div>

          <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
            <span className="text-slate-400 text-[11px] block">دقة الثقة بالرصد:</span>
            <span className="text-base font-black text-emerald-400 font-mono">{fire.confidence}%</span>
          </div>

          <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
            <span className="text-slate-400 text-[11px] block">الإحداثيات الجغرافية:</span>
            <span className="text-[11px] font-mono text-slate-300 font-bold block">
              {fire.latitude.toFixed(4)}, {fire.longitude.toFixed(4)}
            </span>
          </div>
        </div>
      </div>

      {/* Weather & Terrain Behavior */}
      <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 mb-3 space-y-2 text-xs">
        <h4 className="font-bold text-slate-300 flex items-center gap-1.5 text-xs mb-1">
          <Wind className="w-3.5 h-3.5 text-indigo-400" />
          <span>الأرصاد الجوية وسلوك انتشار النيران:</span>
        </h4>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-slate-900/90 p-2 rounded-lg border border-slate-800">
            <span className="text-slate-400 text-[10px] block">الرياح</span>
            <span className="font-black text-indigo-300 font-mono">{fire.windSpeedKmh} كم/سا</span>
          </div>

          <div className="bg-slate-900/90 p-2 rounded-lg border border-slate-800">
            <span className="text-slate-400 text-[10px] block">الحرارة</span>
            <span className="font-black text-red-300 font-mono">{fire.temperatureC}°C</span>
          </div>

          <div className="bg-slate-900/90 p-2 rounded-lg border border-slate-800">
            <span className="text-slate-400 text-[10px] block">الرطوبة</span>
            <span className="font-black text-blue-300 font-mono">{fire.humidityPercent}%</span>
          </div>
        </div>

        <div className="text-[11px] text-slate-300 bg-slate-900/60 p-2 rounded-lg border border-slate-800/80">
          <span className="text-slate-400">اتجاه الرياح: </span>
          <span className="text-amber-300 font-bold">{fire.windDirection}</span>
        </div>

        <div className="text-[11px] text-slate-300 bg-slate-900/60 p-2 rounded-lg border border-slate-800/80">
          <span className="text-slate-400">نوع الوقود النباتي: </span>
          <span className="text-slate-200">{fire.fuelType}</span>
        </div>
      </div>

      {/* Affected Areas & Evacuation Radius */}
      <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 mb-3 text-xs space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-bold text-slate-300 flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
            <span>نطاق الأمان وحماية القرى:</span>
          </span>
          <span className="px-2 py-0.5 bg-red-950 text-red-300 border border-red-800/50 rounded text-[11px] font-bold">
            إخلاء وقائي {fire.evacuationRadiusKm} كم
          </span>
        </div>

        <div>
          <span className="text-[11px] text-slate-400 block mb-1">المداشر والقرى القريبة المهددة:</span>
          <div className="flex flex-wrap gap-1.5">
            {fire.nearbyVillages.map((village, idx) => (
              <span
                key={idx}
                className="px-2 py-1 bg-red-950/40 text-red-200 border border-red-900/60 rounded-md text-[11px] font-semibold flex items-center gap-1"
              >
                <span>⚠️</span> {village}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-1">
          <span className="text-[11px] text-slate-400 block mb-1">وحدة التدخل الميداني:</span>
          <div className="p-2 bg-slate-900 rounded-lg text-slate-200 font-semibold border border-slate-800 text-[11px] flex items-center gap-2">
            <Truck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{fire.civilProtectionUnit}</span>
          </div>
        </div>

        {/* Assigned Air Assets */}
        <div className="pt-1">
          <span className="text-[11px] text-slate-400 block mb-1">الوسائل الجوية المسخرة للبؤرة:</span>
          <div className="space-y-1">
            {fire.assignedAirAssets && fire.assignedAirAssets.length > 0 ? (
              fire.assignedAirAssets.map((asset, i) => (
                <div key={i} className="p-1.5 bg-blue-950/60 border border-blue-800/40 rounded-lg text-blue-200 text-[11px] flex items-center gap-1.5 font-bold">
                  <Plane className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  <span>{asset}</span>
                </div>
              ))
            ) : (
              <div className="p-2 bg-slate-900 rounded-lg text-slate-400 text-[11px] border border-slate-800">
                لم يتم تسخير وسائل جوية بعد (قيد التقييم)
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Operational Actions */}
      <div className="mt-auto space-y-2 pt-2 border-t border-slate-800">
        <span className="text-xs font-bold text-slate-300 block mb-1">تحديث الحالة الميدانية للبؤرة:</span>
        <div className="grid grid-cols-3 gap-1.5">
          <button
            onClick={() => onUpdateStatus(fire.id, 'active')}
            className={`py-2 px-2 rounded-xl text-xs font-bold transition border ${
              fire.status === 'active'
                ? 'bg-red-600 text-white border-red-400 shadow-md shadow-red-900/50'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            🔥 نشط
          </button>

          <button
            onClick={() => onUpdateStatus(fire.id, 'contained')}
            className={`py-2 px-2 rounded-xl text-xs font-bold transition border ${
              fire.status === 'contained'
                ? 'bg-blue-600 text-white border-blue-400 shadow-md shadow-blue-900/50'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            🛡️ تحت السيطرة
          </button>

          <button
            onClick={() => onUpdateStatus(fire.id, 'extinguished')}
            className={`py-2 px-2 rounded-xl text-xs font-bold transition border ${
              fire.status === 'extinguished'
                ? 'bg-emerald-600 text-white border-emerald-400 shadow-md shadow-emerald-900/50'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            ✅ تم الإخماد
          </button>
        </div>

        {/* Copy Alert Notification */}
        <button
          id="btn-copy-alert"
          onClick={handleCopyAlertText}
          className="w-full py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
        >
          {copySuccess ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span className="text-emerald-400 font-bold">تم نسخ برقية الإنذار إلى الحافظة!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-amber-400" />
              <span>نسخ برقية الإنذار الفوري للجهات المعنية</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
