import React from 'react';
import { AlertLogItem } from '../types';
import { AlertTriangle, Bell, Clock, ShieldAlert, Radio, Flame } from 'lucide-react';

interface AlertsTickerProps {
  alerts: AlertLogItem[];
  onSelectAlertFire: (fireId: string) => void;
}

export const AlertsTicker: React.FC<AlertsTickerProps> = ({ alerts, onSelectAlertFire }) => {
  if (!alerts || alerts.length === 0) return null;

  return (
    <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-3 shadow-lg font-['Cairo',sans-serif]">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4 text-red-500 animate-pulse" />
          <span className="text-xs font-bold text-slate-200">سجل التنبيهات الفضائية والعملياتية المباشرة</span>
        </div>
        <span className="text-[10px] text-slate-400 font-mono">
          {alerts.length} تنبيه مسجل
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-2 overflow-x-auto">
        {alerts.slice(0, 4).map((alt) => (
          <div
            key={alt.id}
            onClick={() => onSelectAlertFire(alt.fireId)}
            className={`p-2.5 rounded-xl border transition cursor-pointer flex-1 min-w-[240px] text-right group ${
              alt.severity === 'CRITICAL'
                ? 'bg-red-950/40 border-red-900/70 hover:border-red-600'
                : alt.severity === 'WARNING'
                ? 'bg-amber-950/40 border-amber-900/70 hover:border-amber-600'
                : 'bg-slate-800/60 border-slate-700/80 hover:border-slate-600'
            }`}
          >
            <div className="flex items-center justify-between text-[10px] mb-1">
              <span
                className={`px-1.5 py-0.5 rounded font-bold ${
                  alt.severity === 'CRITICAL'
                    ? 'bg-red-900 text-red-200'
                    : alt.severity === 'WARNING'
                    ? 'bg-amber-900 text-amber-200'
                    : 'bg-slate-700 text-slate-200'
                }`}
              >
                {alt.severity === 'CRITICAL' ? 'إنذار أحمر' : alt.severity === 'WARNING' ? 'تحذير' : 'إشعار'}
              </span>
              <span className="text-slate-400 font-mono">
                {new Date(alt.timestamp).toLocaleTimeString('ar-DZ')}
              </span>
            </div>

            <h5 className="text-xs font-bold text-slate-100 group-hover:text-amber-300 transition line-clamp-1 mb-1">
              {alt.title}
            </h5>

            <p className="text-[11px] text-slate-400 line-clamp-1">
              الإجراء: {alt.actionTaken}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
