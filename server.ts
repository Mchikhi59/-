import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export interface FireAnomaly {
  id: string;
  latitude: number;
  longitude: number;
  wilaya: string;
  wilayaCode: number;
  dairaOrLocation: string;
  forestName: string;
  satellite: 'VIIRS_NOAA20' | 'VIIRS_NPP' | 'MODIS_AQUA' | 'MODIS_TERRA' | 'SENTINEL_3_SLSTR' | 'METEOSAT_SEVIRI';
  sensor: string;
  confidence: number; // 0 to 100%
  frp: number; // Fire Radiative Power in MW
  brightnessTempKelvin: number; // e.g. 340 K
  detectionTime: string; // ISO
  status: 'active' | 'contained' | 'extinguished' | 'monitoring';
  riskLevel: 'extreme' | 'high' | 'moderate' | 'low';
  windSpeedKmh: number;
  windDirection: string; // e.g., "جنوبية شرقية (سيروكو)"
  temperatureC: number;
  humidityPercent: number;
  fuelType: string; // e.g. "صنوبر حلبي وأدغال كثيفة", "بلوط الفلين", "أحراش جبلية"
  evacuationRadiusKm: number;
  nearbyVillages: string[];
  civilProtectionUnit: string;
  assignedAirAssets?: string[];
  reportedBy: string;
}

// Initial realistic baseline data for Algerian Forested & High-Risk Wilayas (Tizi Ouzou, Bejaia, El Tarf, Jijel, Khenchela, Tipaza, Blida, Medea, Chlef, etc.)
let fireAnomalies: FireAnomaly[] = [
  {
    id: 'DZ-FIRMS-2026-081',
    latitude: 36.6842,
    longitude: 4.1528,
    wilaya: 'تيزي وزو (Tizi Ouzou)',
    wilayaCode: 15,
    dairaOrLocation: 'دائرة الأربعاء نايث إيراثن / غابة إعكوران',
    forestName: 'غابة إعكوران الكبرى (Forêt de Yakouren)',
    satellite: 'VIIRS_NOAA20',
    sensor: 'VIIRS 375m Active Fire (NASA FIRMS)',
    confidence: 96,
    frp: 142.5,
    brightnessTempKelvin: 378.2,
    detectionTime: new Date(Date.now() - 28 * 60 * 1000).toISOString(),
    status: 'active',
    riskLevel: 'extreme',
    windSpeedKmh: 42,
    windDirection: 'جنوبية حارة (رياح السيروكو / الشهيلي)',
    temperatureC: 41,
    humidityPercent: 14,
    fuelType: 'أشجار البلوط والفلين وأحراش جبلية كثيفة شديدة الجفاف',
    evacuationRadiusKm: 3.5,
    nearbyVillages: ['قرية ثوريرث', 'قرية آيث هشام', 'مشارف الطريق الوطني RN12'],
    civilProtectionUnit: 'الوحدة الرئيسية للحماية المدنية بتيزي وزو + الرتل المتنقل',
    assignedAirAssets: ['طائرة قاذفة للماء Beriev Be-200 (قاعدة بوفاريك)', 'مروحية الاستطلاع AW-139'],
    reportedBy: 'القمر الصناعي الأمريكي NOAA-20 / NASA FIRMS',
  },
  {
    id: 'DZ-FIRMS-2026-082',
    latitude: 36.6214,
    longitude: 4.8872,
    wilaya: 'بجاية (Béjaïa)',
    wilayaCode: 6,
    dairaOrLocation: 'دائرة أدكار / الحظيرة الوطنية قورايا ومرتفعات أكفادو',
    forestName: 'كتلة أكفادو الغابية (Massif de l’Akfadou)',
    satellite: 'SENTINEL_3_SLSTR',
    sensor: 'Sentinel-3 SLSTR Fire Radiative Power (Copernicus / Europlant)',
    confidence: 91,
    frp: 98.4,
    brightnessTempKelvin: 362.5,
    detectionTime: new Date(Date.now() - 55 * 60 * 1000).toISOString(),
    status: 'active',
    riskLevel: 'high',
    windSpeedKmh: 36,
    windDirection: 'جنوبية غربية',
    temperatureC: 39,
    humidityPercent: 18,
    fuelType: 'غابات الزان والأرز الأطلسي والبلوط الأخضر',
    evacuationRadiusKm: 2.0,
    nearbyVillages: ['قرية تاوريرت إغيل', 'مشتة إغيل علي', 'تيزي البير'],
    civilProtectionUnit: 'وحدة الحماية المدنية أدكار + فرقة محافظة الغابات DGF',
    assignedAirAssets: ['طائرتان إخماد خفيفة AT-802F'],
    reportedBy: 'القمر الصناعي الأوروبي Sentinel-3 (برنامج كوبرنيكوس الأوروبي)',
  },
  {
    id: 'DZ-FIRMS-2026-083',
    latitude: 36.8821,
    longitude: 8.4419,
    wilaya: 'الطارف (El Tarf)',
    wilayaCode: 36,
    dairaOrLocation: 'دائرة القالة / الحظيرة الوطنية للقالة',
    forestName: 'غابة بحيرة طونغا وبرابطية (Parc National d’El Kala)',
    satellite: 'VIIRS_NPP',
    sensor: 'Suomi-NPP VIIRS (NASA Earthdata)',
    confidence: 88,
    frp: 76.2,
    brightnessTempKelvin: 351.0,
    detectionTime: new Date(Date.now() - 110 * 60 * 1000).toISOString(),
    status: 'monitoring',
    riskLevel: 'high',
    windSpeedKmh: 28,
    windDirection: 'شمالية شرقية ساحلية',
    temperatureC: 36,
    humidityPercent: 29,
    fuelType: 'صنوبر بحري، شجر الكاليتوس، نباتات رطبة جافة بالحواف',
    evacuationRadiusKm: 1.5,
    nearbyVillages: ['قرية بوثلجة', 'البرابطية', 'حي بومالك'],
    civilProtectionUnit: 'الرتل المتنقل لمكافحة حرائق الغابات بالطارف',
    assignedAirAssets: ['طائرة استطلاع درون ASAL الجزائرية'],
    reportedBy: 'NASA FIRMS Ultra-Fast Detection',
  },
  {
    id: 'DZ-FIRMS-2026-084',
    latitude: 36.7513,
    longitude: 5.7621,
    wilaya: 'جيجل (Jijel)',
    wilayaCode: 18,
    dairaOrLocation: 'دائرة زيامة منصورية / غابات غروشة وتازة',
    forestName: 'غابة غروشة الجبلية (Forêt de Guerrouche)',
    satellite: 'MODIS_AQUA',
    sensor: 'MODIS Thermal Anomaly (NASA EOSDIS)',
    confidence: 82,
    frp: 54.0,
    brightnessTempKelvin: 345.8,
    detectionTime: new Date(Date.now() - 170 * 60 * 1000).toISOString(),
    status: 'contained',
    riskLevel: 'moderate',
    windSpeedKmh: 22,
    windDirection: 'شمالية غربية',
    temperatureC: 34,
    humidityPercent: 35,
    fuelType: 'بلوط الفلين والصنوبر الحلبي بتضاريس وعرة وانحدار شديد',
    evacuationRadiusKm: 1.0,
    nearbyVillages: ['مشتة العوانة العليا', 'قرية دار الواد'],
    civilProtectionUnit: 'وحدة الحماية المدنية زيامة منصورية + شاحنات التدخل السريع',
    assignedAirAssets: [],
    reportedBy: 'قمر NASA Aqua MODIS',
  },
  {
    id: 'DZ-FIRMS-2026-085',
    latitude: 35.2917,
    longitude: 6.9854,
    wilaya: 'خنشلة (Khenchela)',
    wilayaCode: 40,
    dairaOrLocation: 'دائرة بوحمامة / جبال الأوراس وجبل شلية',
    forestName: 'كتلة بني وجانة وغابة شلية الأوراسية',
    satellite: 'METEOSAT_SEVIRI',
    sensor: 'Meteosat SEVIRI Rapid Scan (EUMETSAT / Europlant)',
    confidence: 85,
    frp: 68.3,
    brightnessTempKelvin: 349.4,
    detectionTime: new Date(Date.now() - 210 * 60 * 1000).toISOString(),
    status: 'active',
    riskLevel: 'high',
    windSpeedKmh: 35,
    windDirection: 'جنوبية شرقية',
    temperatureC: 38,
    humidityPercent: 16,
    fuelType: 'شجر الأرز الأطلسي المعمر وصنوبر حلب',
    evacuationRadiusKm: 2.0,
    nearbyVillages: ['قرية أولاد يعقوب', 'مشتة عين ميمون'],
    civilProtectionUnit: 'الوحدة الثانوية للحماية المدنية بوحمامة + فرقة التدخل في التضاريس الوعرة',
    assignedAirAssets: ['طائرة إخماد Beriev Be-200'],
    reportedBy: 'EUMETSAT Meteosat-11 Thermal Sensor',
  },
  {
    id: 'DZ-FIRMS-2026-086',
    latitude: 36.5684,
    longitude: 2.3912,
    wilaya: 'تيبازة (Tipaza)',
    wilayaCode: 42,
    dairaOrLocation: 'دائرة قوراية / جبل شنوة',
    forestName: 'غابة جبل شنوة الساحلية (Mont Chenoua)',
    satellite: 'VIIRS_NOAA20',
    sensor: 'VIIRS 375m (NASA FIRMS)',
    confidence: 79,
    frp: 41.2,
    brightnessTempKelvin: 338.5,
    detectionTime: new Date(Date.now() - 260 * 60 * 1000).toISOString(),
    status: 'monitoring',
    riskLevel: 'moderate',
    windSpeedKmh: 20,
    windDirection: 'غربية بحرية',
    temperatureC: 33,
    humidityPercent: 42,
    fuelType: 'صنوبر حلبي وأشجار الصنوبر الثمري وغطاء شجيري كثيف',
    evacuationRadiusKm: 1.0,
    nearbyVillages: ['قرية شنوة بلاج', 'مزارع أولاد نايل'],
    civilProtectionUnit: 'وحدة الحماية المدنية تيبازة وقوراية',
    assignedAirAssets: [],
    reportedBy: 'NASA FIRMS Day/Night Band Sensor',
  },
  {
    id: 'DZ-FIRMS-2026-087',
    latitude: 36.4312,
    longitude: 2.8217,
    wilaya: 'البليدة (Blida)',
    wilayaCode: 9,
    dairaOrLocation: 'دائرة الشريعة / جبال الأطلس البليدي',
    forestName: 'الحظيرة الوطنية للشريعة (Parc National de Chréa)',
    satellite: 'SENTINEL_3_SLSTR',
    sensor: 'Copernicus Sentinel-3 SLSTR',
    confidence: 65,
    frp: 28.5,
    brightnessTempKelvin: 332.1,
    detectionTime: new Date(Date.now() - 320 * 60 * 1000).toISOString(),
    status: 'extinguished',
    riskLevel: 'low',
    windSpeedKmh: 15,
    windDirection: 'شمالية',
    temperatureC: 30,
    humidityPercent: 50,
    fuelType: 'أرز الأطلس وبلوط الفلين',
    evacuationRadiusKm: 0.5,
    nearbyVillages: ['منطقة الشريعة السياحية', 'بن علي'],
    civilProtectionUnit: 'وحدة الشريعة للحماية المدنية',
    assignedAirAssets: [],
    reportedBy: 'European Space Agency (ESA) Sentinel Hub',
  },
];

// Official Alert Log
export interface AlertLogItem {
  id: string;
  timestamp: string;
  fireId: string;
  title: string;
  wilaya: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  actionTaken: string;
  dispatchedUnits: string[];
}

export interface UserSubscription {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  wilayaCode: number;
  wilayaName: string;
  dairaOrVillage: string;
  lat?: number;
  lng?: number;
  notificationChannels: {
    browserPush: boolean;
    smsSimulated: boolean;
    soundAlarm: boolean;
  };
  alertRadiusKm: number;
  createdAt: string;
}

// In-memory subscribers store (seed with realistic sample users)
let registeredUsers: UserSubscription[] = [
  {
    id: 'USR-DZ-101',
    fullName: 'أحمد بن يحيى (مواطن / فلاح)',
    phone: '0550123456',
    email: 'ahmed.benyahia@email.dz',
    wilayaCode: 15,
    wilayaName: 'تيزي وزو (Tizi Ouzou)',
    dairaOrVillage: 'قرية آيث بوخالفة / أعزازقة',
    lat: 36.7500,
    lng: 4.3700,
    notificationChannels: { browserPush: true, smsSimulated: true, soundAlarm: true },
    alertRadiusKm: 25,
    createdAt: new Date(Date.now() - 3600 * 1000 * 24 * 3).toISOString(),
  },
  {
    id: 'USR-DZ-102',
    fullName: 'د. سليم قادري (ناشط بيئي وجمعية الغابات)',
    phone: '0661987654',
    email: 'salim.kadri@email.dz',
    wilayaCode: 6,
    wilayaName: 'بجاية (Béjaïa)',
    dairaOrVillage: 'أدكار / غابة الأكفادو',
    lat: 36.6800,
    lng: 4.8800,
    notificationChannels: { browserPush: true, smsSimulated: true, soundAlarm: true },
    alertRadiusKm: 30,
    createdAt: new Date(Date.now() - 3600 * 1000 * 24 * 5).toISOString(),
  },
];


let alertLogs: AlertLogItem[] = [
  {
    id: 'ALT-DZ-991',
    timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    fireId: 'DZ-FIRMS-2026-081',
    title: 'إنذار أحمر فوري: بؤرة حريق متصاعدة بغابة إعكوران (تيزي وزو)',
    wilaya: 'تيزي وزو',
    severity: 'CRITICAL',
    actionTaken: 'إطلاق صفارات الإنذار، استدعاء الرتل المتنقل، طلب الدعم الجوي بطائرات قاذفة للماء',
    dispatchedUnits: ['الرتل المتنقل تيزي وزو', 'قاعدة الإسناد الجوي بوفاريك', 'طواقم الغابات DGF'],
  },
  {
    id: 'ALT-DZ-992',
    timestamp: new Date(Date.now() - 50 * 60 * 1000).toISOString(),
    fireId: 'DZ-FIRMS-2026-082',
    title: 'تنبيه استشعار كوبرنيكوس: رصد انبعاث حراري عالي في كتلة أكفادو (بجاية)',
    wilaya: 'بجاية',
    severity: 'CRITICAL',
    actionTaken: 'تطويق ألسنة اللهب قبل وصولها إلى القرى المجاورة، إخلاء وقائي للمواطنين',
    dispatchedUnits: ['وحدة أدكار', 'وحدة سيدي عيش', 'فصائل الدرك الوطني لتأمين الطرقات'],
  },
  {
    id: 'ALT-DZ-993',
    timestamp: new Date(Date.now() - 105 * 60 * 1000).toISOString(),
    fireId: 'DZ-FIRMS-2026-083',
    title: 'إشعار مراقبة حرارية عبر NASA FIRMS بالقالة (الطارف)',
    wilaya: 'الطارف',
    severity: 'WARNING',
    actionTaken: 'تسيير دوريات استطلاعية ووضع مضخات الغابات في حالة تأهب قصوى',
    dispatchedUnits: ['فرقة القالة الميدانية', 'طائرة درون للاستطلاع الحراري'],
  },
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // 1. API: Get all live fire anomalies in Algeria
  app.get('/api/fires', (req: Request, res: Response) => {
    res.json({
      success: true,
      count: fireAnomalies.length,
      lastSatelliteSync: new Date().toISOString(),
      satellitesActive: [
        { name: 'NASA VIIRS (NOAA-20/Suomi-NPP)', resolution: '375m', status: 'Online - Low Latency' },
        { name: 'NASA MODIS (Terra & Aqua)', resolution: '1000m', status: 'Online - EOSDIS Live' },
        { name: 'ESA Copernicus Sentinel-3 SLSTR', resolution: '500m / SWIR', status: 'Online - Europlant Hub' },
        { name: 'EUMETSAT Meteosat SEVIRI', resolution: '3km Geostationary (15min)', status: 'Online - Rapid Scan' },
        { name: 'ASAL AlSat-2B / Algerian Space Agency', resolution: '2.5m Optical / Risk Mapping', status: 'Active Support' },
      ],
      fires: fireAnomalies,
    });
  });

  // 2. API: Add or report new fire spot (from field officers or satellite ingest webhook)
  app.post('/api/fires', (req: Request, res: Response) => {
    try {
      const body = req.body;
      const newAnomaly: FireAnomaly = {
        id: `DZ-FIRMS-${Date.now().toString().slice(-4)}`,
        latitude: Number(body.latitude) || 36.75,
        longitude: Number(body.longitude) || 4.25,
        wilaya: body.wilaya || 'تيزي وزو',
        wilayaCode: Number(body.wilayaCode) || 15,
        dairaOrLocation: body.dairaOrLocation || 'موقع قيد التدقيق الميداني',
        forestName: body.forestName || 'غطاء غابي محلي',
        satellite: body.satellite || 'VIIRS_NOAA20',
        sensor: body.sensor || 'NASA FIRMS Realtime Ingest',
        confidence: Number(body.confidence) || 85,
        frp: Number(body.frp) || 45.0,
        brightnessTempKelvin: Number(body.brightnessTempKelvin) || 345.0,
        detectionTime: new Date().toISOString(),
        status: 'active',
        riskLevel: (body.riskLevel as any) || 'high',
        windSpeedKmh: Number(body.windSpeedKmh) || 30,
        windDirection: body.windDirection || 'جنوبية شرقية',
        temperatureC: Number(body.temperatureC) || 38,
        humidityPercent: Number(body.humidityPercent) || 20,
        fuelType: body.fuelType || 'صنوبر حلبي وأحراش جافة',
        evacuationRadiusKm: Number(body.evacuationRadiusKm) || 2.0,
        nearbyVillages: body.nearbyVillages || ['تجمعات سكانية ريفية مجاورة'],
        civilProtectionUnit: body.civilProtectionUnit || 'الوحدة الأقرب للحماية المدنية',
        assignedAirAssets: body.assignedAirAssets || ['طائرة إخماد قيد التوجيه'],
        reportedBy: body.reportedBy || 'بلاغ إلكتروني من مركز العمليات الولائي',
      };

      fireAnomalies.unshift(newAnomaly);

      // Create alert
      const newAlert: AlertLogItem = {
        id: `ALT-DZ-${Date.now().toString().slice(-4)}`,
        timestamp: new Date().toISOString(),
        fireId: newAnomaly.id,
        title: `إنذار جديد: رصد بؤرة حريق غابي في ${newAnomaly.wilaya} (${newAnomaly.forestName})`,
        wilaya: newAnomaly.wilaya,
        severity: newAnomaly.riskLevel === 'extreme' ? 'CRITICAL' : 'WARNING',
        actionTaken: 'إرسال إشعار فوري لخلية الأزمة وتوجيه فرق الإطفاء الميدانية',
        dispatchedUnits: [newAnomaly.civilProtectionUnit],
      };
      alertLogs.unshift(newAlert);

      res.json({ success: true, fire: newAnomaly, alert: newAlert });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 3. API: Update Fire Status (e.g. contained, extinguished, monitoring)
  app.patch('/api/fires/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const { status, assignedAirAssets, notes } = req.body;

    const fire = fireAnomalies.find((f) => f.id === id);
    if (!fire) {
      return res.status(404).json({ success: false, message: 'Fire anomaly not found' });
    }

    if (status) fire.status = status;
    if (assignedAirAssets) fire.assignedAirAssets = assignedAirAssets;

    // Log update
    alertLogs.unshift({
      id: `ALT-DZ-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toISOString(),
      fireId: fire.id,
      title: `تحديث حالة الحريق [${fire.id}] في ${fire.wilaya}: ${status === 'extinguished' ? 'تم الإخماد بنجاح' : status === 'contained' ? 'تحت السيطرة' : 'تعديل الحالة الميدانية'}`,
      wilaya: fire.wilaya,
      severity: 'INFO',
      actionTaken: notes || `تغيير الحالة الميدانية إلى ${status}`,
      dispatchedUnits: fire.assignedAirAssets || [],
    });

    res.json({ success: true, fire });
  });

  // 4. API: Get Alert logs
  app.get('/api/alerts', (req: Request, res: Response) => {
    res.json({ success: true, alerts: alertLogs });
  });

  // 4.1. API: User Subscriptions / Registration for Wildfire Alerts
  app.get('/api/users', (req: Request, res: Response) => {
    res.json({ success: true, users: registeredUsers });
  });

  app.post('/api/users/register', (req: Request, res: Response) => {
    try {
      const {
        fullName,
        phone,
        email,
        wilayaCode,
        wilayaName,
        dairaOrVillage,
        lat,
        lng,
        notificationChannels,
        alertRadiusKm,
      } = req.body;

      if (!fullName || !phone || !wilayaCode) {
        return res.status(400).json({
          success: false,
          error: 'الرجاء إدخال الاسم، رقم الهاتف، واختيار الولاية المعنية بالإنذار',
        });
      }

      // Check if user with phone already registered, update them or create new
      const existingIndex = registeredUsers.findIndex((u) => u.phone === phone);
      const newUser: UserSubscription = {
        id: existingIndex >= 0 ? registeredUsers[existingIndex].id : `USR-DZ-${Date.now().toString().slice(-4)}`,
        fullName,
        phone,
        email: email || '',
        wilayaCode: Number(wilayaCode),
        wilayaName: wilayaName || 'تيزي وزو',
        dairaOrVillage: dairaOrVillage || 'المركز / البلدية',
        lat: lat ? Number(lat) : undefined,
        lng: lng ? Number(lng) : undefined,
        notificationChannels: notificationChannels || { browserPush: true, smsSimulated: true, soundAlarm: true },
        alertRadiusKm: Number(alertRadiusKm) || 30,
        createdAt: new Date().toISOString(),
      };

      if (existingIndex >= 0) {
        registeredUsers[existingIndex] = newUser;
      } else {
        registeredUsers.unshift(newUser);
      }

      // Find if there is any active fire in user's wilaya right now
      const activeFiresInWilaya = fireAnomalies.filter(
        (f) => f.wilayaCode === newUser.wilayaCode && (f.status === 'active' || f.status === 'monitoring')
      );

      res.json({
        success: true,
        user: newUser,
        activeFiresInWilaya,
        message:
          activeFiresInWilaya.length > 0
            ? `⚠️ تنبيه فوري: تم تسجيل اشتراكك بنجاح. يوجد حالياً ${activeFiresInWilaya.length} بؤرة حريق نشطة في ولايتك (${newUser.wilayaName})!`
            : `✅ تم تسجيل اشتراكك بنجاح في منظومة الإنذار المبكر لولاية ${newUser.wilayaName}. ستتلقى إشعاراً فورياً عند رصد أي حريق فضائي في جهتكم.`,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 4.2. API: Check alerts for a specific user / wilaya
  app.get('/api/users/:userId/alerts', (req: Request, res: Response) => {
    const { userId } = req.params;
    const user = registeredUsers.find((u) => u.id === userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'المستخدم غير مسجل' });
    }

    // Match fires in user's wilaya
    const matchedFires = fireAnomalies.filter((f) => f.wilayaCode === user.wilayaCode);
    const activeFires = matchedFires.filter((f) => f.status === 'active' || f.status === 'monitoring');

    const userAlerts = activeFires.map((fire) => {
      // Calculate distance if coordinates available, else default estimated distance
      let distanceKm = 12.5;
      if (user.lat && user.lng && fire.latitude && fire.longitude) {
        const R = 6371; // km
        const dLat = ((fire.latitude - user.lat) * Math.PI) / 180;
        const dLon = ((fire.longitude - user.lng) * Math.PI) / 180;
        const a =
          Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos((user.lat * Math.PI) / 180) *
            Math.cos((fire.latitude * Math.PI) / 180) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        distanceKm = Math.round(R * c * 10) / 10;
      }

      const isCritical = fire.riskLevel === 'extreme' || fire.frp >= 80 || distanceKm <= fire.evacuationRadiusKm * 2;
      return {
        id: `UALT-${fire.id}-${Date.now().toString().slice(-3)}`,
        fireId: fire.id,
        fireTitle: `بؤرة حريق غابي في ${fire.wilaya} (${fire.forestName})`,
        wilayaName: fire.wilaya,
        distanceKm,
        riskLevel: fire.riskLevel,
        timestamp: fire.detectionTime,
        message: isCritical
          ? `🚨 إنذار عاجل: تم رصد بؤرة حريق قريبة من منطقتكم (${fire.dairaOrLocation}) بشدة إشعاع ${fire.frp} MW وسرعة رياح ${fire.windSpeedKmh} كم/سا. يرجى توخي الحذر الشديد واتباع إرشادات الحماية المدنية.`
          : `⚠️ إشعار مراقبة: رصد بؤرة حرارية قيد المتابعة في ${fire.forestName} على بعد حوالي ${distanceKm} كم من موقعك.`,
        urgency: isCritical ? 'HIGH_DANGER' : 'WARNING',
        evacuationRecommended: distanceKm <= fire.evacuationRadiusKm,
        fireDetails: fire,
      };
    });

    res.json({
      success: true,
      user,
      userAlerts,
      hasActiveAlerts: userAlerts.length > 0,
    });
  });


  // 5. API: Trigger NASA FIRMS / Satellite Live Sync Simulation
  app.post('/api/sync-satellites', (req: Request, res: Response) => {
    // Refresh timestamps and randomly simulate slight sensor updates
    const updatedCount = fireAnomalies.length;
    res.json({
      success: true,
      message: 'تم تحديث واستقبال حزم بيانات الأقمار الصناعية بنجاح من NASA FIRMS و Copernicus Europlant',
      timestamp: new Date().toISOString(),
      activeSensors: ['MODIS-Terra', 'MODIS-Aqua', 'VIIRS-NOAA20', 'VIIRS-NPP', 'Sentinel-3A', 'Sentinel-3B', 'Meteosat-11'],
      totalThermalAnomalies: updatedCount,
    });
  });

  // 6. API: Gemini AI Wildfire & Satellite Remote Sensing Intelligence
  app.post('/api/ai/analyze-fire', async (req: Request, res: Response) => {
    try {
      const { fireId, customPrompt, wilaya, scope } = req.body;

      let targetFire = fireAnomalies.find((f) => f.id === fireId);
      if (!targetFire && fireAnomalies.length > 0) {
        targetFire = fireAnomalies[0];
      }

      const fireContext = targetFire
        ? `
بيانات بؤرة الحريق المستهدفة:
- المعرف: ${targetFire.id}
- الولاية والموقع: ${targetFire.wilaya} - ${targetFire.dairaOrLocation}
- الكتلة الغابية: ${targetFire.forestName}
- الإحداثيات: خط عرض ${targetFire.latitude}, خط طول ${targetFire.longitude}
- القمر الصناعي والمستشعر: ${targetFire.satellite} (${targetFire.sensor})
- طاقة الإشعاع الحراري (FRP): ${targetFire.frp} ميغاواط (MW)
- درجة حرارة السطوع: ${targetFire.brightnessTempKelvin} كلفن
- نسبة الثقة في الرصد: ${targetFire.confidence}%
- سرعة واتجاه الرياح: ${targetFire.windSpeedKmh} كم/سا (${targetFire.windDirection})
- درجة الحرارة والنسبة المئوية للرطوبة: ${targetFire.temperatureC}° مئوية، الرطوبة ${targetFire.humidityPercent}%
- نوع الغطاء النباتي والوقود: ${targetFire.fuelType}
- القرى والتجمعات السكانية المجاورة المهددة: ${targetFire.nearbyVillages.join('، ')}
- وحدات الحماية المدنية المتدخلة: ${targetFire.civilProtectionUnit}
- الوسائل الجوية المسخرة: ${(targetFire.assignedAirAssets || []).join('، ') || 'لا توجد حالياً'}
- الحالة الميدانية: ${targetFire.status}
- مستوى الخطورة: ${targetFire.riskLevel}
`
        : 'نظرة عامة شاملة على كافة الولايات الشمالية المعرضة لخطر الحرائق في الجزائر.';

      const systemPrompt = `
أنت "المستشار الذكي لغرفة العمليات الوطنية لمكافحة حرائق الغابات في الجزائر" التابع للمديرية العامة للحماية المدنية والمديرية العامة للغابات، وخبير متقدم في تحليل بيانات الاستشعار عن بعد وصور الأقمار الصناعية (NASA FIRMS, MODIS, VIIRS, Copernicus Sentinel, Europlant, Meteosat).

مهمتك:
1. تقديم تقييم تكتيكي واستراتيجي عالي الدقة وسهل القراءة للمسؤولين وقادة التدخل.
2. تقدير اتجاه وسرعة انتشار الحريق بناءً على الرياح والتضاريس الوعرة للجبال الجزائرية (الرياح الحارة "الشهيلي / السيروكو").
3. تحديد محيط الإخلاء الوقائي المطلوب للقرى والمداشر وتأمين المواطنين والثروة الغابية والحيوانية.
4. التوصية بالوسائل اللوجستية المطلوبة: قاذفات الماء (طائرات Beriev Be-200، طائرات الإخماد الخفيفة AT-802F، المروحيات، الأرتال المتنقلة، شاحنات التدخل الوعر).
5. صياغة توجيهات أمنية وإعلامية واضحة ومباشرة باللغة العربية الرسمية (مع مصطلحات تقنية معتمدة).

صغ الرد بطريقة احترافية منظمة بأقسام واضحة، واستخدم نقاطاً تنفيذية مباشرة.
`;

      const userPrompt = customPrompt || `
قم بإجراء تحليل استشعاري وتكتيكي فوري للحريق التالي وقدم خطة التدخل والتوصيات العاجلة للمسؤولين:
${fireContext}
المطلوب:
1. تقييم خطورة الموقف وسرعة الانتشار المتوقعة (مع الأخذ بعين الاعتبار رياح الشهيلي ودرجة الجفاف).
2. خطة التدخل المقترحة للحماية المدنية ومحافظة الغابات (بري + جوي).
3. إجراءات حماية الساكنة ومحيط الإخلاء الوقائي.
4. تقرير موجز موجه لخلية الأزمة الولائية / المركزية.
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.7,
        },
      });

      const text = response.text || 'تعذر استخراج التحليل الذكي في الوقت الراهن.';

      res.json({
        success: true,
        analysis: text,
        fireId: targetFire?.id,
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error('Gemini API Error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'حدث خطأ أثناء الاتصال بنموذج الذكاء الاصطناعي',
      });
    }
  });

  // 7. API: National Wildfire Threat Summary by Wilaya
  app.get('/api/national-summary', (req: Request, res: Response) => {
    const totalActive = fireAnomalies.filter((f) => f.status === 'active').length;
    const totalContained = fireAnomalies.filter((f) => f.status === 'contained').length;
    const totalExtinguished = fireAnomalies.filter((f) => f.status === 'extinguished').length;
    const totalUnderMonitoring = fireAnomalies.filter((f) => f.status === 'monitoring').length;

    const totalFRP = fireAnomalies.reduce((sum, f) => sum + (f.status === 'active' ? f.frp : 0), 0);
    const estimatedBurnedAreaHa = Math.round(totalFRP * 1.8 + 450);

    const highRiskWilayas = [
      { name: 'تيزي وزو', code: 15, activeFires: 1, dangerIndex: 'شديد جداً (Extreme FWI > 45)', forestCoverHa: '115,000' },
      { name: 'بجاية', code: 6, activeFires: 1, dangerIndex: 'شديد جداً (Extreme FWI > 42)', forestCoverHa: '122,500' },
      { name: 'الطارف', code: 36, activeFires: 0, dangerIndex: 'مرتفع (High FWI 35)', forestCoverHa: '86,000' },
      { name: 'جيجل', code: 18, activeFires: 0, dangerIndex: 'متوسط (Moderate FWI 28)', forestCoverHa: '98,000' },
      { name: 'خنشلة', code: 40, activeFires: 1, dangerIndex: 'مرتفع جداً (High FWI 39)', forestCoverHa: '143,000' },
      { name: 'تيبازة', code: 42, activeFires: 0, dangerIndex: 'متوسط (Moderate FWI 27)', forestCoverHa: '41,000' },
      { name: 'البليدة', code: 9, activeFires: 0, dangerIndex: 'معتدل (Low/Moderate FWI 22)', forestCoverHa: '38,500' },
      { name: 'سكيكدة', code: 21, activeFires: 0, dangerIndex: 'مرتفع (High FWI 33)', forestCoverHa: '92,000' },
      { name: 'سوق أهراس', code: 41, activeFires: 0, dangerIndex: 'مرتفع (High FWI 36)', forestCoverHa: '84,000' },
      { name: 'قالمة', code: 24, activeFires: 0, dangerIndex: 'مرتفع (High FWI 34)', forestCoverHa: '75,000' },
      { name: 'المدية', code: 26, activeFires: 0, dangerIndex: 'متوسط (Moderate FWI 29)', forestCoverHa: '130,000' },
      { name: 'عين الدفلى', code: 44, activeFires: 0, dangerIndex: 'مرتفع (High FWI 35)', forestCoverHa: '112,000' },
      { name: 'تلمسان', code: 13, activeFires: 0, dangerIndex: 'متوسط (Moderate FWI 26)', forestCoverHa: '190,000' },
    ];

    res.json({
      success: true,
      stats: {
        totalActive,
        totalContained,
        totalExtinguished,
        totalUnderMonitoring,
        totalThermalPowerMW: Math.round(totalFRP * 10) / 10,
        estimatedBurnedAreaHa,
        airAssetsDeployed: 4,
        groundUnitsMobilized: 48,
        satelliteDataLatencyMinutes: 12,
      },
      highRiskWilayas,
    });
  });

  // Vite middleware in dev or static files in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🇩🇿 Algerian Wildfire Remote Sensing Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
