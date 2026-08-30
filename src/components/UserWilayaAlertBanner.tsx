import React, { useState, useEffect, useRef } from 'react';
import { UserSubscription, UserWilayaAlert, FireAnomaly } from '../types';
import { 
  BellRing, 
  Flame, 
  ShieldAlert, 
  MapPin, 
  Phone, 
  CheckCircle2, 
  X, 
  Wind, 
  Navigation, 
  Radio, 
  Volume2, 
  VolumeX, 
  ExternalLink,
  Sparkles,
  PhoneCall,
  UserCheck,
  AlertTriangle
} from 'lucide-react';

interface UserWilayaAlertBannerProps {
  user: UserSubscription | null;
  activeWilayaFires: FireAnomaly[];
  onOpenSubscribeModal: () => void;
  onSelectFire: (fire: FireAnomaly) => void;
  onOpenAIAnalysis: (fire: FireAnomaly) => void;
}

export const UserWilayaAlertBanner: React.FC<UserWilayaAlertBannerProps> = ({
  user,
  activeWilayaFires,
  onOpenSubscribeModal,
  onSelectFire,
  onOpenAIAnalysis,
}) => {
  const [showSmsModal, setShowSmsModal] = useState<boolean>(false);
  const [alarmPlaying, setAlarmPlaying] = useState<boolean>(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);

  // Trigger Sound Alarm if user opted in and there is an active fire in their wilaya
  useEffect(() => {
    if (user?.notificationChannels.soundAlarm && activeWilayaFires.length > 0) {
      // Trigger Web Notification API if permitted
      if ('Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification(`⚠️ إنذار حريق عاجل: ولاية ${user.wilayaName}`, {
            body: `رصدت الأقمار الصناعية بؤرة حريق غابي في ${activeWilayaFires[0].forestName} (${activeWilayaFires[0].dairaOrLocation}). يرجى أخذ الحيطة والحذر!`,
            icon: '/icon.png',
          });
        } catch (e) {
          console.log('Notification trigger');
        }
      }
    }
  }, [user, activeWilayaFires]);

  const toggleSoundAlarm = () => {
    if (alarmPlaying) {
      if (oscillatorRef.current) {
        try {
          oscillatorRef.current.stop();
          oscillatorRef.current.disconnect();
        } catch (e) {}
        oscillatorRef.current = null;
      }
      setAlarmPlaying(false);
    } else {
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        audioContextRef.current = audioCtx;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(1200, audioCtx.currentTime + 0.3);
        osc.frequency.linearRampToValueAtTime(800, audioCtx.currentTime + 0.6);

        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();

        oscillatorRef.current = osc;
        setAlarmPlaying(true);

        // Auto stop after 5 seconds
        setTimeout(() => {
          try {
            osc.stop();
            osc.disconnect();
          } catch (e) {}
          setAlarmPlaying(false);
        }, 5000);
      } catch (e) {
        console.log('Audio Context restricted until user gesture');
      }
    }
  };

  // If no user registered yet
  if (!user) {
    return (
      <div className="bg-gradient-to-r from-amber-950/70 via-slate-900 to-slate-900 border border-amber-500/40 rounded-2xl p-4 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 font-['Cairo',sans-serif]">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center shrink-0 shadow-lg shadow-amber-900/30">
            <BellRing className="w-6 h-6 text-amber-400 animate-bounce" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <span>تفعيل خدمة الإنذار المبكر لحرائق الغابات لولايتك ومحيطك السكني</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold">
                خدمة للمواطنين والمسؤولين
              </span>
            </h4>
            <p className="text-xs text-slate-300">
              سجل ولايتك ومنطقتك لتلقي إشعار وإنذار فوري بمجرد رصد الأقمار الصناعية (NASA / Copernicus) لأي بؤرة حريق قريبة منك.
            </p>
          </div>
        </div>

        <button
          id="btn-open-subscribe-banner"
          onClick={onOpenSubscribeModal}
          className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-xl text-xs shadow-lg shadow-amber-500/20 transition shrink-0 flex items-center gap-2 cursor-pointer"
        >
          <BellRing className="w-4 h-4 text-slate-950" />
          <span>تسجيل وتفعيل إنذارات ولايتي</span>
        </button>
      </div>
    );
  }

  // If user is registered and there ARE active fires in their wilaya
  if (activeWilayaFires.length > 0) {
    const primaryFire = activeWilayaFires[0];

    return (
      <>
        <div className="bg-gradient-to-r from-red-950 via-slate-900 to-red-950 border-2 border-red-500 rounded-2xl p-4 sm:p-5 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 font-['Cairo',sans-serif] relative overflow-hidden animate-in fade-in slide-in-from-top-4">
          <div className="absolute top-0 right-0 w-48 h-48 bg-red-600/20 rounded-full blur-3xl pointer-events-none" />

          {/* Alert Content */}
          <div className="flex items-start gap-3.5 z-10">
            <div className="w-12 h-12 rounded-2xl bg-red-600/30 border border-red-400 flex items-center justify-center shrink-0 shadow-lg shadow-red-900/60 animate-bounce">
              <Flame className="w-7 h-7 text-red-400" />
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md bg-red-600 text-white font-black text-xs font-mono shadow-md animate-pulse flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>إنذار حريق فضائي مباشر في ولايتك!</span>
                </span>
                <span className="text-xs font-bold text-amber-300">
                  المشترك: {user.fullName} ({user.wilayaName})
                </span>
                <span className="text-[11px] text-slate-400">
                  نطاق الإنذار: {user.alertRadiusKm} كم
                </span>
              </div>

              <h3 className="text-sm sm:text-base font-black text-white">
                رصدت الأقمار الصناعية بؤرة حريق نشطة في {primaryFire.wilaya} - {primaryFire.forestName} ({primaryFire.dairaOrLocation})
              </h3>

              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 pt-0.5">
                <span>طاقة الإشعاع الحراري: <b className="text-red-400 font-mono">{primaryFire.frp} MW</b></span>
                <span>•</span>
                <span>سرعة الرياح: <b className="text-amber-300 font-mono">{primaryFire.windSpeedKmh} كم/سا ({primaryFire.windDirection})</b></span>
                <span>•</span>
                <span>المستشعر: <b className="text-cyan-300">{primaryFire.sensor}</b></span>
                <span>•</span>
                <span>محيط الإخلاء الوقائي: <b className="text-red-300">{primaryFire.evacuationRadiusKm} كم</b></span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end z-10 shrink-0">
            {/* Sound alarm button */}
            <button
              onClick={toggleSoundAlarm}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border shadow-sm cursor-pointer ${
                alarmPlaying
                  ? 'bg-red-600 text-white border-red-400 animate-pulse'
                  : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
              }`}
              title="تشغيل أو إيقاف صافرة الإنذار الصوتية"
            >
              {alarmPlaying ? <Volume2 className="w-4 h-4 text-white" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
              <span>{alarmPlaying ? 'صافرة الإنذار ترن' : 'اختبار الصافرة'}</span>
            </button>

            <button
              onClick={() => onSelectFire(primaryFire)}
              className="px-3.5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-red-900/50 cursor-pointer"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>تحديد البؤرة بالخريطة</span>
            </button>

            <button
              onClick={() => setShowSmsModal(true)}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
            >
              <Radio className="w-3.5 h-3.5 text-cyan-400" />
              <span>معاينة برقية الـ SMS</span>
            </button>

            <button
              onClick={() => onOpenAIAnalysis(primaryFire)}
              className="px-3.5 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-purple-900/40 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
              <span>إرشادات السلامة AI</span>
            </button>

            <button
              onClick={onOpenSubscribeModal}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
              title="تعديل بيانات ولايتك"
            >
              <UserCheck className="w-4 h-4 text-amber-400" />
            </button>
          </div>
        </div>

        {/* SMS Dispatch Simulation Modal */}
        {showSmsModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm font-['Cairo',sans-serif]">
            <div className="bg-slate-900 border border-cyan-500/40 rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-3 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
                  <Radio className="w-4 h-4 animate-pulse" />
                  <span>محاكاة إرسال برقية SMS إلى هاتفك ({user.phone})</span>
                </div>
                <button
                  onClick={() => setShowSmsModal(false)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-200 leading-relaxed space-y-2.5">
                <div className="flex justify-between text-[11px] text-amber-400 font-bold border-b border-slate-800 pb-1.5">
                  <span>من: DzFireAlert / مركز العمليات الوطني</span>
                  <span>الآن (فوري)</span>
                </div>
                <p className="text-red-400 font-bold">
                  🚨 إنذار عاجل للمواطن {user.fullName}: رصدت الأقمار الصناعية بؤرة حريق غابي نشطة في ولايتك ({user.wilayaName} - {primaryFire.forestName}).
                </p>
                <p>
                  🔥 طاقة الإشعاع الحراري: {primaryFire.frp} MW | سرعة الرياح: {primaryFire.windSpeedKmh} كم/سا ({primaryFire.windDirection}).
                </p>
                <p className="text-slate-300">
                  🛡️ يرجى تجنب المسالك الغابية، وتسهيل حركة أرتال الحماية المدنية، والاتصال فوراً بالرقم الأخضر 14 أو 1021 عند الحاجة.
                </p>
              </div>

              <div className="flex justify-between items-center pt-2">
                <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  تم الإرسال بنجاح عبر بوابة SMS الجزائرية
                </span>
                <button
                  onClick={() => setShowSmsModal(false)}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold rounded-xl text-xs cursor-pointer"
                >
                  إغلاق
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // If user is registered and NO active fires in their wilaya
  return (
    <div className="bg-slate-900/90 border border-emerald-900/50 rounded-2xl p-3.5 sm:p-4 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-['Cairo',sans-serif]">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-emerald-950 text-emerald-400 border border-emerald-800/60 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-white">
              خدمة المراقبة الفضائية مفعّلة لـ {user.fullName}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
              الوضع مستقر بجهتكم 🟢
            </span>
          </div>
          <p className="text-slate-400 text-[11px]">
            الولاية المراقبة: <b className="text-slate-200">{user.wilayaName}</b> ({user.dairaOrVillage}) | نطاق التحذير: <b className="text-slate-200">{user.alertRadiusKm} كم</b> | لا توجد بؤر حرائق نشطة مسجلة حالياً في جهتكم.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onOpenSubscribeModal}
          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl font-bold transition text-[11px] cursor-pointer flex items-center gap-1.5"
        >
          <UserCheck className="w-3.5 h-3.5 text-amber-400" />
          <span>تعديل بيانات المشترك والولاية</span>
        </button>
      </div>
    </div>
  );
};
