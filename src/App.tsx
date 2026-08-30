import React, { useState, useEffect } from 'react';
import { FireAnomaly, AlertLogItem, DashboardStats, FireStatus, UserSubscription } from './types';
import { Header } from './components/Header';
import { StatsBar } from './components/StatsBar';
import { WildfireMap } from './components/WildfireMap';
import { FireDetailPanel } from './components/FireDetailPanel';
import { AIAdvisorModal } from './components/AIAdvisorModal';
import { EmergencyDispatchModal } from './components/EmergencyDispatchModal';
import { SatelliteInfoModal } from './components/SatelliteInfoModal';
import { WilayaRiskTable } from './components/WilayaRiskTable';
import { AlertsTicker } from './components/AlertsTicker';
import { UserAlertSubscriptionModal } from './components/UserAlertSubscriptionModal';
import { UserWilayaAlertBanner } from './components/UserWilayaAlertBanner';
import { AlgerianWilaya } from './data/algeriaData';
import { 
  Flame, 
  Satellite, 
  Filter, 
  ShieldAlert, 
  MapPin, 
  Sparkles, 
  Layers, 
  FileText,
  RefreshCw,
  Info,
  Bell
} from 'lucide-react';

export default function App() {
  const [fires, setFires] = useState<FireAnomaly[]>([]);
  const [alerts, setAlerts] = useState<AlertLogItem[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [selectedFire, setSelectedFire] = useState<FireAnomaly | null>(null);

  // User Registration / Wilaya Subscription State
  const [currentUser, setCurrentUser] = useState<UserSubscription | null>(null);
  const [showUserModal, setShowUserModal] = useState<boolean>(false);

  // Filters
  const [filterSatellite, setFilterSatellite] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // Modals
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [showAIModal, setShowAIModal] = useState<boolean>(false);
  const [showDispatchModal, setShowDispatchModal] = useState<boolean>(false);
  const [showSatelliteModal, setShowSatelliteModal] = useState<boolean>(false);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Load saved user from localStorage or backend
  useEffect(() => {
    try {
      const savedUserStr = localStorage.getItem('dz_fire_registered_user');
      if (savedUserStr) {
        const parsed = JSON.parse(savedUserStr);
        setCurrentUser(parsed);
      }
    } catch (e) {
      console.error('Error reading saved user:', e);
    }
  }, []);


  // Fetch initial data
  const loadFires = async () => {
    try {
      const res = await fetch('/api/fires');
      const data = await res.json();
      if (data.success && data.fires) {
        setFires(data.fires);
        if (!selectedFire && data.fires.length > 0) {
          setSelectedFire(data.fires[0]);
        }
      }
    } catch (e) {
      console.error('Error loading fires:', e);
    }
  };

  const loadAlerts = async () => {
    try {
      const res = await fetch('/api/alerts');
      const data = await res.json();
      if (data.success && data.alerts) {
        setAlerts(data.alerts);
      }
    } catch (e) {
      console.error('Error loading alerts:', e);
    }
  };

  const loadStats = async () => {
    try {
      const res = await fetch('/api/national-summary');
      const data = await res.json();
      if (data.success && data.stats) {
        setStats(data.stats);
      }
    } catch (e) {
      console.error('Error loading stats:', e);
    }
  };

  useEffect(() => {
    loadFires();
    loadAlerts();
    loadStats();

    // Periodic auto-poll every 60s
    const timer = setInterval(() => {
      loadFires();
      loadAlerts();
      loadStats();
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  // Sync Satellites Manually
  const handleSyncSatellites = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch('/api/sync-satellites', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        await Promise.all([loadFires(), loadAlerts(), loadStats()]);
        showToast('🛰️ تم استقبال حزم بيانات الأقمار الصناعية بنجاح (NASA FIRMS & Copernicus)');
      }
    } catch (e) {
      showToast('تعذر المزامنة مع خادم الأقمار الصناعية');
    } finally {
      setIsSyncing(false);
    }
  };

  // Update Fire Status
  const handleUpdateStatus = async (id: string, newStatus: FireStatus, notes?: string) => {
    try {
      const res = await fetch(`/api/fires/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, notes }),
      });
      const data = await res.json();
      if (data.success && data.fire) {
        setFires((prev) => prev.map((f) => (f.id === id ? data.fire : f)));
        if (selectedFire?.id === id) {
          setSelectedFire(data.fire);
        }
        await Promise.all([loadAlerts(), loadStats()]);
        showToast(`✅ تم تحديث حالة البؤرة [${id}] إلى: ${newStatus === 'extinguished' ? 'تم الإخماد' : newStatus === 'contained' ? 'تحت السيطرة' : 'نشط'}`);
      }
    } catch (e) {
      showToast('حدث خطأ أثناء تعديل حالة الحريق');
    }
  };

  // Submit new emergency incident
  const handleNewIncident = async (formData: any) => {
    try {
      const res = await fetch('/api/fires', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success && data.fire) {
        setFires((prev) => [data.fire, ...prev]);
        setSelectedFire(data.fire);
        await Promise.all([loadAlerts(), loadStats()]);
        showToast(`🚨 تم تسجيل البؤرة وإطلاق الإنذار العملياتي في ولاية ${data.fire.wilaya}`);
      }
    } catch (e) {
      showToast('تعذر تسجيل البؤرة الجديدة');
    }
  };

  // Select Fire from Alert
  const handleSelectAlertFire = (fireId: string) => {
    const found = fires.find((f) => f.id === fireId);
    if (found) {
      setSelectedFire(found);
    }
  };

  // Select Wilaya from table
  const handleSelectWilaya = (w: AlgerianWilaya) => {
    const match = fires.find((f) => f.wilayaCode === w.code);
    if (match) {
      setSelectedFire(match);
      showToast(`📍 تم تحديد بؤرة حريق في ولاية ${w.nameAr}`);
    } else {
      showToast(`ℹ️ ولاية ${w.nameAr} - مؤشر الخطر ${w.fwiScore} FWI (لا توجد بؤر حرائق نشطة حالياً)`);
    }
  };

  const criticalAlertCount = alerts.filter((a) => a.severity === 'CRITICAL').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-['Cairo',sans-serif] selection:bg-amber-500/30 selection:text-amber-200">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-amber-500/50 text-slate-100 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 text-xs font-bold animate-in fade-in slide-in-from-bottom-5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping"></span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Official Header */}
      <Header
        onSyncSatellites={handleSyncSatellites}
        isSyncing={isSyncing}
        onOpenReportModal={() => setShowDispatchModal(true)}
        onOpenSatelliteInfo={() => setShowSatelliteModal(true)}
        onOpenNationalReport={() => setShowAIModal(true)}
        onOpenUserSubscription={() => setShowUserModal(true)}
        currentUser={currentUser}
        criticalAlertCount={criticalAlertCount}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-4 md:p-6 space-y-4">
        {/* User Wilaya Active Alert & Subscription Banner */}
        <UserWilayaAlertBanner
          user={currentUser}
          activeWilayaFires={
            currentUser
              ? fires.filter(
                  (f) => f.wilayaCode === currentUser.wilayaCode && (f.status === 'active' || f.status === 'monitoring')
                )
              : []
          }
          onOpenSubscribeModal={() => setShowUserModal(true)}
          onSelectFire={(f) => {
            setSelectedFire(f);
            window.scrollTo({ top: 380, behavior: 'smooth' });
          }}
          onOpenAIAnalysis={(f) => {
            setSelectedFire(f);
            setShowAIModal(true);
          }}
        />

        {/* Telemetry Stats Bar */}
        <StatsBar stats={stats} activeWilayasCount={fires.filter((f) => f.status === 'active').length} />


        {/* Filters and Search Bar */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 shadow-lg flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-slate-300 font-bold">
              <Filter className="w-4 h-4 text-amber-400" />
              <span>تصفية مصادر الاستشعار الفضائي:</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'ALL', label: 'جميع الأقمار الصناعية' },
                { id: 'VIIRS_NOAA20', label: 'NASA VIIRS (375m)' },
                { id: 'MODIS_AQUA', label: 'NASA MODIS' },
                { id: 'SENTINEL_3_SLSTR', label: 'Copernicus Sentinel-3' },
                { id: 'METEOSAT_SEVIRI', label: 'EUMETSAT Meteosat' },
              ].map((sat) => (
                <button
                  key={sat.id}
                  onClick={() => setFilterSatellite(sat.id)}
                  className={`px-3 py-1.5 rounded-xl font-bold transition border ${
                    filterSatellite === sat.id
                      ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20'
                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
                  }`}
                >
                  {sat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-semibold">حالة البؤرة:</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-slate-800 text-slate-200 font-bold border border-slate-700 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
            >
              <option value="ALL">جميع الحالات الميدانية</option>
              <option value="active">🔥 نشطة فقط</option>
              <option value="contained">🛡️ تحت السيطرة</option>
              <option value="monitoring">👁️ قيد المراقبة</option>
              <option value="extinguished">✅ مخمدة</option>
            </select>
          </div>
        </div>

        {/* Grid: Map + Detail Command Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[620px]">
          {/* Interactive Wildfire Remote Sensing Map (8 cols) */}
          <div className="lg:col-span-8 h-[550px] lg:h-[640px] flex flex-col">
            <WildfireMap
              fires={fires}
              selectedFire={selectedFire}
              onSelectFire={(f) => setSelectedFire(f)}
              onOpenAIAnalysis={(f) => {
                setSelectedFire(f);
                setShowAIModal(true);
              }}
              filterSatellite={filterSatellite}
              filterStatus={filterStatus}
            />
          </div>

          {/* Operational Fire Detail Panel (4 cols) */}
          <div className="lg:col-span-4 h-[550px] lg:h-[640px]">
            <FireDetailPanel
              fire={selectedFire}
              onUpdateStatus={handleUpdateStatus}
              onOpenAIAnalysis={(f) => {
                setSelectedFire(f);
                setShowAIModal(true);
              }}
              onClose={() => setSelectedFire(null)}
            />
          </div>
        </div>

        {/* Live Alerts Stream Ticker */}
        <AlertsTicker alerts={alerts} onSelectAlertFire={handleSelectAlertFire} />

        {/* Wilaya Danger Risk Table */}
        <WilayaRiskTable fires={fires} onSelectWilaya={handleSelectWilaya} />
      </main>

      {/* Official Footer */}
      <footer className="bg-slate-900/90 border-t border-slate-800 py-6 px-4 mt-8 text-center text-xs text-slate-400 font-['Cairo',sans-serif]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-200">المنظومة الوطنية للرصد الفضائي والإنذار المبكر للحرائق - DzFireAlert</span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">الجزائر</span>
          </div>

          <div className="text-[11px] text-slate-400 flex items-center gap-4">
            <span>مصادر البيانات: NASA FIRMS / MODIS / VIIRS</span>
            <span>•</span>
            <span>برنامج Copernicus Sentinel الأوروبي</span>
            <span>•</span>
            <span>EUMETSAT / Europlant</span>
          </div>
        </div>
      </footer>

      {/* AI Tactical Advisor Modal (Gemini 3.7 Flash) */}
      <AIAdvisorModal
        isOpen={showAIModal}
        onClose={() => setShowAIModal(false)}
        targetFire={selectedFire}
        allFires={fires}
      />

      {/* Emergency Dispatch Form Modal */}
      <EmergencyDispatchModal
        isOpen={showDispatchModal}
        onClose={() => setShowDispatchModal(false)}
        onSubmit={handleNewIncident}
      />

      {/* Satellite System Specifications Modal */}
      <SatelliteInfoModal
        isOpen={showSatelliteModal}
        onClose={() => setShowSatelliteModal(false)}
      />

      {/* User Registration & Wilaya Alert Subscription Modal */}
      <UserAlertSubscriptionModal
        isOpen={showUserModal}
        onClose={() => setShowUserModal(false)}
        currentUser={currentUser}
        onSaveUser={(user) => {
          setCurrentUser(user);
          showToast(`✅ تم تفعيل خدمة الإنذارات لولاية ${user.wilayaName}`);
        }}
        fires={fires}
      />
    </div>
  );

}
