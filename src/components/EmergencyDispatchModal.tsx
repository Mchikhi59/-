import React, { useState } from 'react';
import { ALGERIAN_WILAYAS } from '../data/algeriaData';
import { 
  Flame, 
  MapPin, 
  Wind, 
  Thermometer, 
  Satellite, 
  Send, 
  ShieldAlert, 
  CheckCircle2 
} from 'lucide-react';

interface EmergencyDispatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (formData: any) => void;
}

export const EmergencyDispatchModal: React.FC<EmergencyDispatchModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [wilayaCode, setWilayaCode] = useState<number>(15); // Default Tizi Ouzou
  const [daira, setDaira] = useState<string>('');
  const [forestName, setForestName] = useState<string>('');
  const [latitude, setLatitude] = useState<string>('36.72');
  const [longitude, setLongitude] = useState<string>('4.15');
  const [satelliteSource, setSatelliteSource] = useState<string>('VIIRS_NOAA20');
  const [frp, setFrp] = useState<string>('65.0');
  const [windSpeed, setWindSpeed] = useState<string>('35');
  const [windDir, setWindDir] = useState<string>('جنوبية شرقية (سيروكو حار)');
  const [temp, setTemp] = useState<string>('39');
  const [humidity, setHumidity] = useState<string>('18');
  const [riskLevel, setRiskLevel] = useState<string>('high');
  const [villages, setVillages] = useState<string>('قرى ومداشر غابية مجاورة');
  const [unit, setUnit] = useState<string>('الوحدة الرئيسية للحماية المدنية والرتل المتنقل');

  if (!isOpen) return null;

  const handleWilayaChange = (code: number) => {
    setWilayaCode(code);
    const found = ALGERIAN_WILAYAS.find((w) => w.code === code);
    if (found) {
      setLatitude(found.lat.toFixed(4));
      setLongitude(found.lng.toFixed(4));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedWilaya = ALGERIAN_WILAYAS.find((w) => w.code === wilayaCode);
    const wilayaName = selectedWilaya ? `${selectedWilaya.nameAr} (${selectedWilaya.nameFr})` : 'الجزائر';

    const payload = {
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      wilaya: wilayaName,
      wilayaCode,
      dairaOrLocation: daira || 'موقع غابي محدد عبر الإحداثيات',
      forestName: forestName || 'غطاء غابي كثيف',
      satellite: satelliteSource,
      sensor: satelliteSource === 'SENTINEL_3_SLSTR' ? 'Copernicus Sentinel-3 SLSTR' : 'NASA FIRMS VIIRS 375m',
      confidence: 90,
      frp: parseFloat(frp) || 50,
      brightnessTempKelvin: 345 + (parseFloat(frp) || 50) * 0.4,
      riskLevel,
      windSpeedKmh: parseFloat(windSpeed) || 30,
      windDirection: windDir,
      temperatureC: parseFloat(temp) || 35,
      humidityPercent: parseFloat(humidity) || 20,
      fuelType: 'أشجار الصنوبر الحلبي وبلوط الفلين وأحراش جبلية',
      evacuationRadiusKm: riskLevel === 'extreme' ? 3.5 : 2.0,
      nearbyVillages: villages.split('،').map((s) => s.trim()),
      civilProtectionUnit: unit,
      reportedBy: 'إبلاغ عملياتي مباشر من مركز القيادة والتحكم',
    };

    onSubmit(payload);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md font-['Cairo',sans-serif]">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[90vh] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-red-950 via-slate-900 to-amber-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/30 border border-red-500/50 flex items-center justify-center shadow-lg shadow-red-900/40">
              <Flame className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white font-['Tajawal',sans-serif]">
                تسجيل بؤرة حريق / استشعار فضائي جديد
              </h2>
              <p className="text-xs text-slate-400">
                إدخال إحداثيات استشعار عن بعد أو بلاغ دوريات الحماية المدنية ومحافظة الغابات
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-xs">
          {/* Wilaya Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-bold mb-1">الولاية المعنية:</label>
              <select
                id="form-wilaya-select"
                value={wilayaCode}
                onChange={(e) => handleWilayaChange(Number(e.target.value))}
                className="w-full bg-slate-800 text-slate-100 border border-slate-700 rounded-xl p-2.5 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                {ALGERIAN_WILAYAS.map((w) => (
                  <option key={w.code} value={w.code}>
                    {w.code} - {w.nameAr} ({w.nameFr})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1">الدائرة / المنطقة الميدانية:</label>
              <input
                type="text"
                value={daira}
                onChange={(e) => setDaira(e.target.value)}
                placeholder="مثال: دائرة عين الحمام / مرتفعات إعكوران"
                className="w-full bg-slate-800 text-slate-100 border border-slate-700 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          {/* Forest Name & Satellite Source */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-bold mb-1">اسم الكتلة الغابية أو الموقع:</label>
              <input
                type="text"
                value={forestName}
                onChange={(e) => setForestName(e.target.value)}
                placeholder="مثال: غابة تالة قيلف / الحظيرة الوطنية جرجرة"
                className="w-full bg-slate-800 text-slate-100 border border-slate-700 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1">مصدر الرصد الفضائي:</label>
              <select
                value={satelliteSource}
                onChange={(e) => setSatelliteSource(e.target.value)}
                className="w-full bg-slate-800 text-cyan-300 font-bold border border-slate-700 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="VIIRS_NOAA20">NASA VIIRS (NOAA-20 375m)</option>
                <option value="VIIRS_NPP">NASA Suomi-NPP (VIIRS)</option>
                <option value="MODIS_AQUA">NASA MODIS Aqua (1km)</option>
                <option value="MODIS_TERRA">NASA MODIS Terra (1km)</option>
                <option value="SENTINEL_3_SLSTR">Copernicus Sentinel-3 (Europlant)</option>
                <option value="METEOSAT_SEVIRI">EUMETSAT Meteosat Rapid Scan</option>
              </select>
            </div>
          </div>

          {/* Coordinates & FRP */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-300 font-bold mb-1">خط العرض (Lat):</label>
              <input
                type="number"
                step="0.0001"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                className="w-full bg-slate-800 text-slate-100 font-mono border border-slate-700 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1">خط الطول (Lng):</label>
              <input
                type="number"
                step="0.0001"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                className="w-full bg-slate-800 text-slate-100 font-mono border border-slate-700 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1">طاقة الإشعاع (FRP MW):</label>
              <input
                type="number"
                step="0.1"
                value={frp}
                onChange={(e) => setFrp(e.target.value)}
                className="w-full bg-slate-800 text-red-400 font-mono font-bold border border-slate-700 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          {/* Weather Conditions */}
          <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800 space-y-3">
            <span className="font-bold text-slate-300 flex items-center gap-1.5">
              <Wind className="w-4 h-4 text-indigo-400" />
              <span>الظروف الجوية المصاحبة للبؤرة:</span>
            </span>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-400 text-[11px] mb-1">سرعة الرياح (كم/سا):</label>
                <input
                  type="number"
                  value={windSpeed}
                  onChange={(e) => setWindSpeed(e.target.value)}
                  className="w-full bg-slate-900 text-slate-100 border border-slate-700 rounded-lg p-2"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-[11px] mb-1">الحرارة (°C):</label>
                <input
                  type="number"
                  value={temp}
                  onChange={(e) => setTemp(e.target.value)}
                  className="w-full bg-slate-900 text-red-300 border border-slate-700 rounded-lg p-2"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-[11px] mb-1">الرطوبة (%):</label>
                <input
                  type="number"
                  value={humidity}
                  onChange={(e) => setHumidity(e.target.value)}
                  className="w-full bg-slate-900 text-blue-300 border border-slate-700 rounded-lg p-2"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 text-[11px] mb-1">اتجاه وطبيعة الرياح:</label>
              <input
                type="text"
                value={windDir}
                onChange={(e) => setWindDir(e.target.value)}
                placeholder="مثال: جنوبية حارة (رياح الشهيلي الصحراوي)"
                className="w-full bg-slate-900 text-amber-300 border border-slate-700 rounded-lg p-2"
              />
            </div>
          </div>

          {/* Villages & Protection Unit */}
          <div>
            <label className="block text-slate-300 font-bold mb-1">المداشر والقرى المهددة (مفصولة بفاصلة):</label>
            <input
              type="text"
              value={villages}
              onChange={(e) => setVillages(e.target.value)}
              placeholder="قرية آيث بوخالفة، مشتة زمالة، حي الغابات..."
              className="w-full bg-slate-800 text-slate-100 border border-slate-700 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-bold mb-1">وحدة التدخل المكلفة:</label>
            <input
              type="text"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="w-full bg-slate-800 text-slate-100 border border-slate-700 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold transition"
            >
              إلغاء
            </button>

            <button
              id="btn-submit-emergency-fire"
              type="submit"
              className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-bold rounded-xl shadow-lg shadow-red-900/40 flex items-center gap-2 transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>إدراج البؤرة وتعميم الإنذار الفوري</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
