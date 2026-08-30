import React, { useState } from 'react';
import { ALGERIAN_WILAYAS, AlgerianWilaya } from '../data/algeriaData';
import { FireAnomaly } from '../types';
import { 
  ShieldAlert, 
  Search, 
  TreePine, 
  Flame, 
  PhoneCall, 
  AlertTriangle, 
  CheckCircle,
  MapPin
} from 'lucide-react';

interface WilayaRiskTableProps {
  fires: FireAnomaly[];
  onSelectWilaya: (wilaya: AlgerianWilaya) => void;
}

export const WilayaRiskTable: React.FC<WilayaRiskTableProps> = ({ fires, onSelectWilaya }) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterRisk, setFilterRisk] = useState<string>('ALL');

  const filteredWilayas = ALGERIAN_WILAYAS.filter((w) => {
    const matchesSearch =
      w.nameAr.includes(searchTerm) ||
      w.nameFr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      w.code.toString() === searchTerm;

    if (filterRisk === 'ALL') return matchesSearch;
    return matchesSearch && w.riskCategory === filterRisk;
  });

  const getActiveFiresForWilaya = (wilayaCode: number) => {
    return fires.filter((f) => f.wilayaCode === wilayaCode && f.status === 'active').length;
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col font-['Cairo',sans-serif]">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-4 mb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2 font-['Tajawal',sans-serif]">
            <ShieldAlert className="w-5 h-5 text-amber-500" />
            <span>مؤشر خطر الحرائق حسب الولايات (FWI Danger Index)</span>
          </h3>
          <p className="text-xs text-slate-400">
            متابعة حالة الـ 58 ولاية جزائرية ومعدلات الجفاف ومساحات الغطاء الغابي
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-48">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="بحث عن ولاية..."
              className="w-full bg-slate-800 text-xs text-slate-100 border border-slate-700 rounded-xl pr-8 pl-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-amber-500 placeholder-slate-500"
            />
          </div>

          <select
            value={filterRisk}
            onChange={(e) => setFilterRisk(e.target.value)}
            className="bg-slate-800 text-xs font-bold text-slate-200 border border-slate-700 rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
          >
            <option value="ALL">جميع المستويات</option>
            <option value="VERY_HIGH">🔴 خطر شديد جداً</option>
            <option value="HIGH">🟠 خطر مرتفع</option>
            <option value="MEDIUM">🟡 خطر متوسط</option>
            <option value="LOW">🟢 خطر منخفض</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-right text-xs text-slate-300">
          <thead className="bg-slate-950/80 text-slate-400 font-bold border-b border-slate-800">
            <tr>
              <th className="py-2.5 px-3">الرمز</th>
              <th className="py-2.5 px-3">الولاية</th>
              <th className="py-2.5 px-3">الغطاء الغابي (هكتار)</th>
              <th className="py-2.5 px-3">مؤشر الخطر (FWI)</th>
              <th className="py-2.5 px-3">مستوى الجاهزية</th>
              <th className="py-2.5 px-3">البؤر النشطة</th>
              <th className="py-2.5 px-3">خلية الأزمة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filteredWilayas.map((w) => {
              const activeCount = getActiveFiresForWilaya(w.code);
              return (
                <tr
                  key={w.code}
                  onClick={() => onSelectWilaya(w)}
                  className="hover:bg-slate-800/60 transition cursor-pointer group"
                >
                  <td className="py-2.5 px-3 font-mono font-bold text-slate-400">{w.code.toString().padStart(2, '0')}</td>
                  <td className="py-2.5 px-3 font-bold text-slate-100 group-hover:text-amber-300 transition">
                    {w.nameAr} <span className="text-[11px] text-slate-400 font-normal">({w.nameFr})</span>
                  </td>
                  <td className="py-2.5 px-3 font-mono">
                    <span className="flex items-center gap-1 text-slate-300">
                      <TreePine className="w-3.5 h-3.5 text-emerald-400" />
                      {w.forestAreaHa.toLocaleString()} هكتار
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2">
                      <span className="font-bold font-mono text-amber-300">{w.fwiScore}</span>
                      <div className="w-16 h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${
                            w.riskCategory === 'VERY_HIGH'
                              ? 'bg-red-500'
                              : w.riskCategory === 'HIGH'
                              ? 'bg-amber-500'
                              : w.riskCategory === 'MEDIUM'
                              ? 'bg-yellow-400'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.min(100, (w.fwiScore / 50) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        w.riskCategory === 'VERY_HIGH'
                          ? 'bg-red-950/80 text-red-300 border-red-800'
                          : w.riskCategory === 'HIGH'
                          ? 'bg-amber-950/80 text-amber-300 border-amber-800'
                          : w.riskCategory === 'MEDIUM'
                          ? 'bg-yellow-950/80 text-yellow-300 border-yellow-800'
                          : 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
                      }`}
                    >
                      {w.riskCategory === 'VERY_HIGH'
                        ? 'إنذار أحمر قصوى'
                        : w.riskCategory === 'HIGH'
                        ? 'تأهب برتقالي'
                        : w.riskCategory === 'MEDIUM'
                        ? 'مراقبة صفراء'
                        : 'مستقر'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    {activeCount > 0 ? (
                      <span className="px-2 py-0.5 rounded-full bg-red-600 text-white font-mono font-black text-[11px] inline-flex items-center gap-1 shadow-sm shadow-red-600/50 animate-pulse">
                        <Flame className="w-3 h-3" />
                        {activeCount}
                      </span>
                    ) : (
                      <span className="text-slate-400 text-[11px]">لا توجد</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="inline-flex items-center gap-1 text-[11px] text-blue-300 bg-blue-950/40 px-2 py-0.5 rounded border border-blue-900/60 font-mono">
                      <PhoneCall className="w-3 h-3 text-blue-400" />
                      14 / 1021
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
