import React, { useState, useEffect } from 'react';
import { ALGERIAN_WILAYAS, AlgerianWilaya } from '../data/algeriaData';
import { UserSubscription, FireAnomaly } from '../types';
import { 
  Bell, 
  UserCheck, 
  ShieldAlert, 
  MapPin, 
  Phone, 
  Mail, 
  Volume2, 
  Smartphone, 
  CheckCircle2, 
  AlertTriangle, 
  Compass, 
  Radio, 
  User, 
  Flame,
  X
} from 'lucide-react';

interface UserAlertSubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserSubscription | null;
  onSaveUser: (user: UserSubscription) => void;
  fires: FireAnomaly[];
}

export const UserAlertSubscriptionModal: React.FC<UserAlertSubscriptionModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onSaveUser,
  fires,
}) => {
  const [fullName, setFullName] = useState<string>(currentUser?.fullName || '');
  const [phone, setPhone] = useState<string>(currentUser?.phone || '');
  const [email, setEmail] = useState<string>(currentUser?.email || '');
  const [wilayaCode, setWilayaCode] = useState<number>(currentUser?.wilayaCode || 15);
  const [dairaOrVillage, setDairaOrVillage] = useState<string>(currentUser?.dairaOrVillage || '');
  const [alertRadiusKm, setAlertRadiusKm] = useState<number>(currentUser?.alertRadiusKm || 30);
  
  // Notification channels
  const [browserPush, setBrowserPush] = useState<boolean>(currentUser?.notificationChannels?.browserPush ?? true);
  const [smsSimulated, setSmsSimulated] = useState<boolean>(currentUser?.notificationChannels?.smsSimulated ?? true);
  const [soundAlarm, setSoundAlarm] = useState<boolean>(currentUser?.notificationChannels?.soundAlarm ?? true);

  const [loading, setLoading] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'warning'; text: string } | null>(null);

  // Sync state when currentUser prop updates
  useEffect(() => {
    if (currentUser) {
      setFullName(currentUser.fullName);
      setPhone(currentUser.phone);
      setEmail(currentUser.email || '');
      setWilayaCode(currentUser.wilayaCode);
      setDairaOrVillage(currentUser.dairaOrVillage);
      setAlertRadiusKm(currentUser.alertRadiusKm || 30);
      setBrowserPush(currentUser.notificationChannels.browserPush);
      setSmsSimulated(currentUser.notificationChannels.smsSimulated);
      setSoundAlarm(currentUser.notificationChannels.soundAlarm);
    }
  }, [currentUser]);

  if (!isOpen) return null;

  const selectedWilayaObj = ALGERIAN_WILAYAS.find((w) => w.code === wilayaCode) || ALGERIAN_WILAYAS[14];
  const activeFiresInWilaya = fires.filter(
    (f) => f.wilayaCode === wilayaCode && (f.status === 'active' || f.status === 'monitoring')
  );

  const handleWilayaChange = (code: number) => {
    setWilayaCode(code);
  };

  const handleUseCurrentLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          
          // Find closest wilaya
          let closest = ALGERIAN_WILAYAS[0];
          let minDist = 999999;
          ALGERIAN_WILAYAS.forEach((w) => {
            const dist = Math.hypot(w.lat - lat, w.lng - lng);
            if (dist < minDist) {
              minDist = dist;
              closest = w;
            }
          });

          setWilayaCode(closest.code);
          setStatusMessage({
            type: 'success',
            text: `📍 تم تحديد موقعك الجغرافي بالقرب من ولاية ${closest.nameAr} (${closest.nameFr})`,
          });
        },
        () => {
          setStatusMessage({
            type: 'warning',
            text: 'تعذر الوصول للموقع التلقائي، يمكنك اختيار الولاية يدوياً من القائمة.',
          });
        }
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) {
      setStatusMessage({ type: 'error', text: 'يرجى كتابة الاسم ورقم الهاتف للتسجيل' });
      return;
    }

    setLoading(true);
    setStatusMessage(null);

    const wilayaName = `${selectedWilayaObj.nameAr} (${selectedWilayaObj.nameFr})`;

    try {
      const payload = {
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        wilayaCode,
        wilayaName,
        dairaOrVillage: dairaOrVillage.trim() || 'المركز البلدي والقرى المجاورة',
        lat: selectedWilayaObj.lat,
        lng: selectedWilayaObj.lng,
        alertRadiusKm,
        notificationChannels: {
          browserPush,
          smsSimulated,
          soundAlarm,
        },
      };

      const res = await fetch('/api/users/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success && data.user) {
        onSaveUser(data.user);
        
        // Save in localStorage for persistence across reloads
        localStorage.setItem('dz_fire_registered_user', JSON.stringify(data.user));

        // Request native notification permission if selected
        if (browserPush && 'Notification' in window && Notification.permission !== 'granted') {
          Notification.requestPermission();
        }

        setStatusMessage({
          type: activeFiresInWilaya.length > 0 ? 'warning' : 'success',
          text: data.message,
        });

        setTimeout(() => {
          onClose();
        }, 1800);
      } else {
        setStatusMessage({ type: 'error', text: data.error || 'تعذر تسجيل البيانات' });
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: 'خطأ في الاتصال بالخادم: ' + err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md font-['Cairo',sans-serif]">
      <div className="bg-slate-900 border border-amber-500/40 rounded-2xl w-full max-w-xl max-h-[92vh] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-950 via-slate-900 to-red-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center shadow-lg shadow-amber-900/30">
              <Bell className="w-5 h-5 text-amber-400 animate-bounce" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white font-['Tajawal',sans-serif] flex items-center gap-2">
                <span>تسجيل وتفعيل إنذارات الحرائق للمواطنين والمسؤولين</span>
              </h2>
              <p className="text-xs text-amber-300/80">
                استقبال إشعارات فورية عبر الأقمار الصناعية عند رصد أي حريق في ولايتك أو منطقتك
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Active Wilaya Notice Banner */}
        {activeFiresInWilaya.length > 0 && (
          <div className="bg-red-950/70 border-b border-red-800/60 p-3 px-5 flex items-center gap-2.5 text-xs text-red-200 animate-pulse">
            <Flame className="w-4 h-4 text-red-400 shrink-0" />
            <span>
              <b>تنبيه فوري لولاية {selectedWilayaObj.nameAr}:</b> يوجد حالياً <b>{activeFiresInWilaya.length}</b> بؤرة حريق نشطة مسجلة عبر الأقمار الصناعية!
            </span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-xs">
          {statusMessage && (
            <div
              className={`p-3 rounded-xl border flex items-center gap-2 font-bold ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60'
                  : statusMessage.type === 'warning'
                  ? 'bg-amber-950/80 text-amber-200 border-amber-700/60'
                  : 'bg-red-950/80 text-red-300 border-red-700/60'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {/* User Personal Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-bold mb-1">
                الاسم واللقب / الصفة: <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                <input
                  id="user-reg-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="مثال: يوسف لعريبي (مواطن / فلاح)"
                  className="w-full bg-slate-800 text-slate-100 border border-slate-700 rounded-xl pr-9 pl-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500 font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1">
                رقم الهاتف (لتلقي تنبيهات SMS): <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                <input
                  id="user-reg-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="مثال: 0550123456"
                  className="w-full bg-slate-800 text-slate-100 font-mono border border-slate-700 rounded-xl pr-9 pl-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-bold mb-1">البريد الإلكتروني (اختياري للتقارير الفنية):</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                id="user-reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@algeria.dz"
                className="w-full bg-slate-800 text-slate-100 font-mono border border-slate-700 rounded-xl pr-9 pl-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          {/* Wilaya & Location Selection */}
          <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-amber-400 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-amber-400" />
                <span>الولاية والجهة الجغرافية المراد مراقبتها:</span>
              </span>

              <button
                type="button"
                onClick={handleUseCurrentLocation}
                className="text-[11px] text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1 bg-cyan-950/50 border border-cyan-800/40 px-2 py-1 rounded-lg transition"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>تحديد موقعي التلقائي (GPS)</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">اختر الولاية:</label>
                <select
                  id="user-reg-wilaya"
                  value={wilayaCode}
                  onChange={(e) => handleWilayaChange(Number(e.target.value))}
                  className="w-full bg-slate-800 text-amber-300 font-bold border border-slate-700 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
                >
                  {ALGERIAN_WILAYAS.map((w) => (
                    <option key={w.code} value={w.code}>
                      {w.code.toString().padStart(2, '0')} - {w.nameAr} ({w.nameFr}) [FWI: {w.fwiScore}]
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">الدائرة / القرية / المشتة السكنية:</label>
                <input
                  id="user-reg-village"
                  type="text"
                  value={dairaOrVillage}
                  onChange={(e) => setDairaOrVillage(e.target.value)}
                  placeholder="مثال: بلدية الأربعاء نايث إيراثن / قرية تاوريرت"
                  className="w-full bg-slate-800 text-slate-100 border border-slate-700 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            {/* Notification Radius Slider */}
            <div>
              <div className="flex items-center justify-between text-slate-300 mb-1">
                <span>نطاق دائرة الإنذار حول موقعك:</span>
                <span className="font-mono font-bold text-amber-400">{alertRadiusKm} كم</span>
              </div>
              <input
                type="range"
                min="5"
                max="80"
                step="5"
                value={alertRadiusKm}
                onChange={(e) => setAlertRadiusKm(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>5 كم (محيط مباشر)</span>
                <span>30 كم (الدائرة والبلديات المجاورة)</span>
                <span>80 كم (كامل الولاية والكتل الغابية)</span>
              </div>
            </div>
          </div>

          {/* Alert Channels Configuration */}
          <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 space-y-2">
            <span className="font-bold text-slate-300 block mb-2">قنوات استلام الإنذارات:</span>
            
            <div className="space-y-2">
              <label className="flex items-center justify-between p-2.5 bg-slate-900 rounded-xl border border-slate-800 hover:border-slate-700 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <Smartphone className="w-4 h-4 text-emerald-400" />
                  <div>
                    <span className="font-bold text-slate-200 block">إشعارات المتصفح الفورية (Push Notifications)</span>
                    <span className="text-[10px] text-slate-400">تنبيه فوري يظهر على الشاشة عند رصد القمر الصناعي لأي بؤرة</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={browserPush}
                  onChange={(e) => setBrowserPush(e.target.checked)}
                  className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 bg-slate-900 rounded-xl border border-slate-800 hover:border-slate-700 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <Radio className="w-4 h-4 text-cyan-400" />
                  <div>
                    <span className="font-bold text-slate-200 block">رسائل البرقية التلقائية SMS الفورية</span>
                    <span className="text-[10px] text-slate-400">محاكاة إرسال برقية إنذار عاجلة إلى هاتفك باللغة العربية</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={smsSimulated}
                  onChange={(e) => setSmsSimulated(e.target.checked)}
                  className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 bg-slate-900 rounded-xl border border-slate-800 hover:border-slate-700 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <Volume2 className="w-4 h-4 text-red-400" />
                  <div>
                    <span className="font-bold text-slate-200 block">صافرة الإنذار الصوتية التلقائية</span>
                    <span className="text-[10px] text-slate-400">إطلاق تنبيه صوتي ترددّي فوري عند وجود حريق نشط في ولايتك</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={soundAlarm}
                  onChange={(e) => setSoundAlarm(e.target.checked)}
                  className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold transition cursor-pointer"
            >
              إلغاء
            </button>

            <button
              id="btn-save-user-subscription"
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-gradient-to-r from-amber-600 to-red-600 hover:from-amber-500 hover:to-red-500 text-white font-bold rounded-xl shadow-lg shadow-amber-900/40 flex items-center gap-2 transition disabled:opacity-50 cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              <span>{loading ? 'جاري الحفظ...' : currentUser ? 'تحديث بيانات الاشتراك والولاية' : 'تأكيد التسجيل وتفعيل الإنذار'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
