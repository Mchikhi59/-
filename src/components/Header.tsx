import React, { useState, useEffect } from 'react';
import { 
  Flame, 
  Satellite, 
  Bell, 
  Volume2, 
  VolumeX, 
  RefreshCw, 
  ShieldAlert, 
  Info, 
  PlusCircle, 
  Radio, 
  FileText,
  Activity,
  Layers,
  UserCheck
} from 'lucide-react';
import { UserSubscription } from '../types';

interface HeaderProps {
  onSyncSatellites: () => void;
  isSyncing: boolean;
  onOpenReportModal: () => void;
  onOpenSatelliteInfo: () => void;
  onOpenNationalReport: () => void;
  onOpenUserSubscription: () => void;
  currentUser: UserSubscription | null;
  criticalAlertCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  onSyncSatellites,
  isSyncing,
  onOpenReportModal,
  onOpenSatelliteInfo,
  onOpenNationalReport,
  onOpenUserSubscription,
  currentUser,
  criticalAlertCount,
}) => {

  const [currentTime, setCurrentTime] = useState<string>('');
  const [sirenEnabled, setSirenEnabled] = useState<boolean>(true);

  // Update Algerian Clock (GMT+1)
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        timeZone: 'Africa/Algiers',
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      };
      setCurrentTime(new Intl.DateTimeFormat('ar-DZ', options).format(now));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Audio tone siren simulation on critical alert
  const playSirenBeep = () => {
    if (!sirenEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.4);

      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + 0.4);
    } catch (e) {
      console.log('Audio Context restricted until user gesture');
    }
  };

  return (
    <header className="w-full bg-slate-900 border-b border-slate-800 shadow-xl sticky top-0 z-30">
      {/* Top National Ribbon */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-red-950 px-4 py-1 border-b border-slate-800 flex items-center justify-between text-[11px] text-slate-300">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-emerald-900/60 text-emerald-300 font-bold border border-emerald-700/50">
            🇩🇿 الجمهورية الجزائرية الديمقراطية الشعبية
          </span>
          <span className="hidden md:inline text-slate-400">
            وزارة الداخلية والجماعات المحلية | المديرية العامة للحماية المدنية والمديرية العامة للغابات
          </span>
        </div>
        <div className="flex items-center gap-3 font-mono">
          <span className="text-amber-300 font-bold flex items-center gap-1">
            <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span className="hidden sm:inline">توقيت الجزائر:</span> {currentTime}
          </span>
        </div>
      </div>

      {/* Main Bar */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Logo & Platform Title */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="relative flex items-center justify-center">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-red-600 via-amber-600 to-orange-700 p-0.5 shadow-lg shadow-red-900/40 flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Flame className="w-6 h-6 text-amber-500 animate-pulse" />
              </div>
            </div>
            <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-red-500 border-2 border-slate-900"></span>
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg md:text-xl font-extrabold text-white tracking-tight flex items-center gap-1.5 font-['Tajawal',sans-serif]">
                <span>نظام الرصد والإنذار المبكر للحرائق في الجزائر</span>
                <span className="text-xs px-2 py-0.5 rounded-md bg-red-500/20 text-red-400 border border-red-500/30 font-mono font-bold">
                  DzFireAlert
                </span>
              </h1>
            </div>
            <p className="text-xs text-slate-400 flex items-center gap-2">
              <span>استشعار فضائي مباشر:</span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <Satellite className="w-3 h-3" /> NASA FIRMS + Copernicus Europlant
              </span>
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
          {/* Siren Alert Toggle */}
          <button
            id="btn-toggle-siren"
            onClick={() => {
              setSirenEnabled(!sirenEnabled);
              if (!sirenEnabled) playSirenBeep();
            }}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border ${
              sirenEnabled
                ? 'bg-red-950/60 text-red-300 border-red-800/80 shadow-md shadow-red-950'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
            title="تفعيل أو كتم صافرات الإنذار الفورية"
          >
            {sirenEnabled ? <Volume2 className="w-4 h-4 text-red-400 animate-pulse" /> : <VolumeX className="w-4 h-4" />}
            <span>{sirenEnabled ? 'الإنذار الصوتي مفعّل' : 'الإنذار مكتوم'}</span>
            {criticalAlertCount > 0 && sirenEnabled && (
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
            )}
          </button>

          {/* Sync Satellites Button */}
          <button
            id="btn-sync-satellites"
            onClick={() => {
              onSyncSatellites();
              playSirenBeep();
            }}
            disabled={isSyncing}
            className="px-3.5 py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-amber-900/30 transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            title="مزامنة فورية مع منصات الأقمار الصناعية NASA FIRMS و EUMETSAT"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'جاري الاستقبال...' : 'تحديث الأقمار الصناعية'}</span>
          </button>

          {/* User Registration & Wilaya Alerts */}
          <button
            id="btn-user-wilaya-alerts"
            onClick={onOpenUserSubscription}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border shadow-sm ${
              currentUser
                ? 'bg-amber-950/70 text-amber-300 border-amber-700/60 hover:bg-amber-900/80'
                : 'bg-emerald-950/70 text-emerald-300 border-emerald-700/60 hover:bg-emerald-900/80'
            }`}
            title="تسجيل وتفعيل إنذارات الحرائق الفورية لولايتك"
          >
            {currentUser ? <UserCheck className="w-4 h-4 text-amber-400" /> : <Bell className="w-4 h-4 text-emerald-400 animate-bounce" />}
            <span className="hidden sm:inline">
              {currentUser ? `إنذارات ولايتي (${currentUser.wilayaName.split(' ')[0]})` : 'تسجيل إنذارات ولايتي'}
            </span>
          </button>

          {/* New Incident Report Button */}
          <button
            id="btn-new-incident"
            onClick={onOpenReportModal}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
            title="تسجيل إبلاغ ميداني أو بؤرة حرارية جديدة"
          >
            <PlusCircle className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">إبلاغ ميداني</span>
          </button>

          {/* Satellite Providers Info */}
          <button
            id="btn-satellite-info"
            onClick={onOpenSatelliteInfo}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl text-xs font-bold transition"
            title="دليل الأقمار الصناعية والمستشعرات الفضائية (NASA/ESA)"
          >
            <Satellite className="w-4 h-4 text-cyan-400" />
          </button>

          {/* SitRep Crisis Report */}
          <button
            id="btn-sitrep-report"
            onClick={onOpenNationalReport}
            className="px-3 py-2 bg-purple-950/70 hover:bg-purple-900/80 text-purple-200 border border-purple-800/60 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md"
            title="توليد التقرير الوطني الموحد لخلية الأزمة بالذكاء الاصطناعي"
          >
            <FileText className="w-3.5 h-3.5 text-purple-400" />
            <span>تقرير خلية الأزمة</span>
          </button>
        </div>
      </div>
    </header>
  );
};
