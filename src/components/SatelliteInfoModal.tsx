import React from 'react';
import { SATELLITE_PROVIDERS, AIR_ASSETS } from '../data/algeriaData';
import { 
  Satellite, 
  Layers, 
  Radio, 
  Info, 
  Plane, 
  CheckCircle2, 
  Cpu, 
  Eye, 
  Sparkles, 
  ShieldCheck 
} from 'lucide-react';

interface SatelliteInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SatelliteInfoModal: React.FC<SatelliteInfoModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md font-['Cairo',sans-serif]">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[90vh] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-cyan-950 via-slate-900 to-blue-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-600/30 border border-cyan-500/50 flex items-center justify-center shadow-lg shadow-cyan-900/40">
              <Satellite className="w-5 h-5 text-cyan-300" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white font-['Tajawal',sans-serif]">
                منظومة الأقمار الصناعية والاستشعار عن بعد المعتمدة
              </h2>
              <p className="text-xs text-cyan-300/80">
                بوابات الرصد الحراري الفضائي: NASA FIRMS و وكالة الفضاء الأوروبية كوبرنيكوس و ASAL
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            ✕
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-6 text-xs text-slate-300">
          {/* Satellite Cards */}
          <div>
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>الأقمار الصناعية والمستشعرات الفضائية العاملة في المنصة:</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {SATELLITE_PROVIDERS.map((sat, idx) => (
                <div
                  key={idx}
                  className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl space-y-2 hover:border-cyan-500/50 transition"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-slate-100 text-sm text-cyan-200">{sat.name}</h4>
                      <p className="text-[11px] text-slate-400 font-semibold">{sat.agency}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                      نشط
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-300 leading-relaxed">{sat.description}</p>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-[11px]">
                    <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">الدقة المكانية:</span>
                      <span className="font-bold text-amber-300 font-mono">{sat.resolution}</span>
                    </div>
                    <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">دورة المرور والتغطية:</span>
                      <span className="font-bold text-slate-200">{sat.revisitTime}</span>
                    </div>
                  </div>

                  <div className="text-[10px] text-cyan-400 flex items-center gap-1.5 pt-1">
                    <Radio className="w-3 h-3 text-cyan-400 animate-pulse" />
                    <span>{sat.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Aerial Firefighting Fleet in Algeria */}
          <div>
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <Plane className="w-4 h-4 text-blue-400" />
              <span>الأسطول الجوي الجزائري لمكافحة الحرائق (Air Assets):</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {AIR_ASSETS.map((asset) => (
                <div key={asset.id} className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-100 text-xs text-blue-200">{asset.name}</h4>
                    <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800 text-[10px] font-mono font-bold">
                      {asset.code}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-400 block text-[10px]">سعة الحمولة:</span>
                      <span className="font-black text-amber-400 font-mono">{asset.capacityLiters}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">القاعدة والتمركز:</span>
                      <span className="font-semibold text-slate-200 truncate block">{asset.base}</span>
                    </div>
                  </div>
                  <div className="text-[10px] text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    <span>{asset.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Remote Sensing Principles */}
          <div className="bg-slate-950/90 border border-slate-800 p-4 rounded-xl space-y-2">
            <h4 className="font-bold text-slate-200 text-xs flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-amber-400" />
              <span>كيف تعمل خوارزميات الاستشعار عن بعد لكشف بؤر الحرائق؟</span>
            </h4>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              تعتمد المنصة على قياس طاقة الإشعاع الحراري <b>FRP (Fire Radiative Power)</b> المنبعثة من النيران في نطاقات الأشعة تحت الحمراء المتوسطة (نطاق 4 ميكرومتر) ومقارنتها بدرجة حرارة السطح الخلفية (نطاق 11 ميكرومتر). يتيح ذلك رصد أصغر بؤر النيران حتى قبل تصاعد أعمدة الدخان الكثيفة، وتوجيه فرق الإطفاء الجوية والبرية في أولى لحظات اندلاع الحريق.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold transition"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
