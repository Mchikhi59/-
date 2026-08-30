import { SatelliteProvider } from '../types';

export interface AlgerianWilaya {
  code: number;
  nameAr: string;
  nameFr: string;
  lat: number;
  lng: number;
  forestAreaHa: number;
  riskCategory: 'VERY_HIGH' | 'HIGH' | 'MEDIUM' | 'LOW';
  fwiScore: number; // Fire Weather Index 0-60
  crisisPhone: string;
}

export const ALGERIAN_WILAYAS: AlgerianWilaya[] = [
  { code: 1, nameAr: 'أدرار', nameFr: 'Adrar', lat: 27.8744, lng: -0.2939, forestAreaHa: 2500, riskCategory: 'LOW', fwiScore: 12, crisisPhone: '1021' },
  { code: 2, nameAr: 'الشلف', nameFr: 'Chlef', lat: 36.1654, lng: 1.3345, forestAreaHa: 112000, riskCategory: 'HIGH', fwiScore: 36, crisisPhone: '14' },
  { code: 3, nameAr: 'الأغواط', nameFr: 'Laghouat', lat: 33.8000, lng: 2.8651, forestAreaHa: 35000, riskCategory: 'LOW', fwiScore: 18, crisisPhone: '14' },
  { code: 4, nameAr: 'أم البواقي', nameFr: 'Oum El Bouaghi', lat: 35.8755, lng: 7.1135, forestAreaHa: 52000, riskCategory: 'MEDIUM', fwiScore: 24, crisisPhone: '14' },
  { code: 5, nameAr: 'باتنة', nameFr: 'Batna', lat: 35.5560, lng: 6.1741, forestAreaHa: 148000, riskCategory: 'VERY_HIGH', fwiScore: 39, crisisPhone: '14' },
  { code: 6, nameAr: 'بجاية', nameFr: 'Béjaïa', lat: 36.7511, lng: 5.0567, forestAreaHa: 122500, riskCategory: 'VERY_HIGH', fwiScore: 44, crisisPhone: '14' },
  { code: 7, nameAr: 'بسكرة', nameFr: 'Biskra', lat: 34.8504, lng: 5.7280, forestAreaHa: 8000, riskCategory: 'LOW', fwiScore: 15, crisisPhone: '14' },
  { code: 8, nameAr: 'بشار', nameFr: 'Béchar', lat: 31.6167, lng: -2.2167, forestAreaHa: 1200, riskCategory: 'LOW', fwiScore: 10, crisisPhone: '14' },
  { code: 9, nameAr: 'البليدة', nameFr: 'Blida', lat: 36.4700, lng: 2.8300, forestAreaHa: 38500, riskCategory: 'HIGH', fwiScore: 32, crisisPhone: '14' },
  { code: 10, nameAr: 'البويرة', nameFr: 'Bouira', lat: 36.3749, lng: 3.9020, forestAreaHa: 112000, riskCategory: 'VERY_HIGH', fwiScore: 41, crisisPhone: '14' },
  { code: 11, nameAr: 'تمنراست', nameFr: 'Tamanrasset', lat: 22.7850, lng: 5.5228, forestAreaHa: 500, riskCategory: 'LOW', fwiScore: 8, crisisPhone: '14' },
  { code: 12, nameAr: 'تبسة', nameFr: 'Tébessa', lat: 35.4042, lng: 8.1242, forestAreaHa: 156000, riskCategory: 'HIGH', fwiScore: 37, crisisPhone: '14' },
  { code: 13, nameAr: 'تلمسان', nameFr: 'Tlemcen', lat: 34.8783, lng: -1.3150, forestAreaHa: 190000, riskCategory: 'HIGH', fwiScore: 31, crisisPhone: '14' },
  { code: 14, nameAr: 'تيارت', nameFr: 'Tiaret', lat: 35.3710, lng: 1.3169, forestAreaHa: 145000, riskCategory: 'MEDIUM', fwiScore: 28, crisisPhone: '14' },
  { code: 15, nameAr: 'تيزي وزو', nameFr: 'Tizi Ouzou', lat: 36.7118, lng: 4.0459, forestAreaHa: 115000, riskCategory: 'VERY_HIGH', fwiScore: 48, crisisPhone: '14' },
  { code: 16, nameAr: 'الجزائر العاصمة', nameFr: 'Alger', lat: 36.7538, lng: 3.0588, forestAreaHa: 5200, riskCategory: 'MEDIUM', fwiScore: 22, crisisPhone: '14' },
  { code: 17, nameAr: 'الجلفة', nameFr: 'Djelfa', lat: 34.6728, lng: 3.2536, forestAreaHa: 210000, riskCategory: 'MEDIUM', fwiScore: 26, crisisPhone: '14' },
  { code: 18, nameAr: 'جيجل', nameFr: 'Jijel', lat: 36.8205, lng: 5.7667, forestAreaHa: 98000, riskCategory: 'VERY_HIGH', fwiScore: 35, crisisPhone: '14' },
  { code: 19, nameAr: 'سطيف', nameFr: 'Sétif', lat: 36.1911, lng: 5.4137, forestAreaHa: 94000, riskCategory: 'HIGH', fwiScore: 34, crisisPhone: '14' },
  { code: 20, nameAr: 'سعيدة', nameFr: 'Saïda', lat: 34.8303, lng: 0.1517, forestAreaHa: 135000, riskCategory: 'HIGH', fwiScore: 33, crisisPhone: '14' },
  { code: 21, nameAr: 'سكيكدة', nameFr: 'Skikda', lat: 36.8762, lng: 6.9092, forestAreaHa: 92000, riskCategory: 'VERY_HIGH', fwiScore: 38, crisisPhone: '14' },
  { code: 22, nameAr: 'سيدي بلعباس', nameFr: 'Sidi Bel Abbès', lat: 35.1899, lng: -0.6308, forestAreaHa: 178000, riskCategory: 'HIGH', fwiScore: 35, crisisPhone: '14' },
  { code: 23, nameAr: 'عنابة', nameFr: 'Annaba', lat: 36.9000, lng: 7.7667, forestAreaHa: 42000, riskCategory: 'HIGH', fwiScore: 36, crisisPhone: '14' },
  { code: 24, nameAr: 'قالمة', nameFr: 'Guelma', lat: 36.4621, lng: 7.4261, forestAreaHa: 75000, riskCategory: 'VERY_HIGH', fwiScore: 40, crisisPhone: '14' },
  { code: 25, nameAr: 'قسنطينة', nameFr: 'Constantine', lat: 36.3650, lng: 6.6147, forestAreaHa: 28000, riskCategory: 'MEDIUM', fwiScore: 27, crisisPhone: '14' },
  { code: 26, nameAr: 'المدية', nameFr: 'Médéa', lat: 36.2642, lng: 2.7539, forestAreaHa: 130000, riskCategory: 'VERY_HIGH', fwiScore: 39, crisisPhone: '14' },
  { code: 27, nameAr: 'مستغانم', nameFr: 'Mostaganem', lat: 35.9311, lng: 0.0892, forestAreaHa: 24000, riskCategory: 'MEDIUM', fwiScore: 23, crisisPhone: '14' },
  { code: 28, nameAr: 'المسيلة', nameFr: 'M’Sila', lat: 35.7058, lng: 4.5419, forestAreaHa: 68000, riskCategory: 'MEDIUM', fwiScore: 25, crisisPhone: '14' },
  { code: 29, nameAr: 'معسكر', nameFr: 'Mascara', lat: 35.3967, lng: 0.1403, forestAreaHa: 89000, riskCategory: 'HIGH', fwiScore: 32, crisisPhone: '14' },
  { code: 30, nameAr: 'ورقلة', nameFr: 'Ouargla', lat: 31.9493, lng: 5.3250, forestAreaHa: 1800, riskCategory: 'LOW', fwiScore: 11, crisisPhone: '14' },
  { code: 31, nameAr: 'وهران', nameFr: 'Oran', lat: 35.6976, lng: -0.6337, forestAreaHa: 36000, riskCategory: 'MEDIUM', fwiScore: 26, crisisPhone: '14' },
  { code: 32, nameAr: 'البيض', nameFr: 'El Bayadh', lat: 33.6832, lng: 1.0193, forestAreaHa: 45000, riskCategory: 'LOW', fwiScore: 19, crisisPhone: '14' },
  { code: 33, nameAr: 'إليزي', nameFr: 'Illizi', lat: 26.4833, lng: 8.4667, forestAreaHa: 400, riskCategory: 'LOW', fwiScore: 7, crisisPhone: '14' },
  { code: 34, nameAr: 'برج بوعريريج', nameFr: 'Bordj Bou Arréridj', lat: 36.0732, lng: 4.7611, forestAreaHa: 76000, riskCategory: 'HIGH', fwiScore: 34, crisisPhone: '14' },
  { code: 35, nameAr: 'بومرداس', nameFr: 'Boumerdès', lat: 36.7664, lng: 3.4772, forestAreaHa: 28000, riskCategory: 'HIGH', fwiScore: 33, crisisPhone: '14' },
  { code: 36, nameAr: 'الطارف', nameFr: 'El Tarf', lat: 36.7672, lng: 8.3138, forestAreaHa: 86000, riskCategory: 'VERY_HIGH', fwiScore: 43, crisisPhone: '14' },
  { code: 37, nameAr: 'تندوف', nameFr: 'Tindouf', lat: 27.6711, lng: -8.1474, forestAreaHa: 200, riskCategory: 'LOW', fwiScore: 5, crisisPhone: '14' },
  { code: 38, nameAr: 'تيسمسيلت', nameFr: 'Tissemsilt', lat: 35.6072, lng: 1.8108, forestAreaHa: 71000, riskCategory: 'HIGH', fwiScore: 36, crisisPhone: '14' },
  { code: 39, nameAr: 'الوادي', nameFr: 'El Oued', lat: 33.3683, lng: 6.8674, forestAreaHa: 900, riskCategory: 'LOW', fwiScore: 10, crisisPhone: '14' },
  { code: 40, nameAr: 'خنشلة', nameFr: 'Khenchela', lat: 35.4358, lng: 7.1433, forestAreaHa: 143000, riskCategory: 'VERY_HIGH', fwiScore: 45, crisisPhone: '14' },
  { code: 41, nameAr: 'سوق أهراس', nameFr: 'Souk Ahras', lat: 36.2864, lng: 7.9511, forestAreaHa: 84000, riskCategory: 'VERY_HIGH', fwiScore: 42, crisisPhone: '14' },
  { code: 42, nameAr: 'تيبازة', nameFr: 'Tipaza', lat: 36.5942, lng: 2.4475, forestAreaHa: 41000, riskCategory: 'HIGH', fwiScore: 31, crisisPhone: '14' },
  { code: 43, nameAr: 'ميلة', nameFr: 'Mila', lat: 36.4503, lng: 6.2644, forestAreaHa: 39000, riskCategory: 'MEDIUM', fwiScore: 29, crisisPhone: '14' },
  { code: 44, nameAr: 'عين الدفلى', nameFr: 'Aïn Defla', lat: 36.2642, lng: 1.9678, forestAreaHa: 112000, riskCategory: 'VERY_HIGH', fwiScore: 38, crisisPhone: '14' },
  { code: 45, nameAr: 'النعامة', nameFr: 'Naâma', lat: 33.2667, lng: -0.3167, forestAreaHa: 22000, riskCategory: 'LOW', fwiScore: 14, crisisPhone: '14' },
  { code: 46, nameAr: 'عين تموشنت', nameFr: 'Aïn Témouchent', lat: 35.2975, lng: -1.1404, forestAreaHa: 31000, riskCategory: 'MEDIUM', fwiScore: 25, crisisPhone: '14' },
  { code: 47, nameAr: 'غرداية', nameFr: 'Ghardaïa', lat: 32.4909, lng: 3.6735, forestAreaHa: 1500, riskCategory: 'LOW', fwiScore: 9, crisisPhone: '14' },
  { code: 48, nameAr: 'غليزان', nameFr: 'Relizane', lat: 35.7372, lng: 0.5558, forestAreaHa: 59000, riskCategory: 'MEDIUM', fwiScore: 30, crisisPhone: '14' },
];

export const SATELLITE_PROVIDERS: SatelliteProvider[] = [
  {
    name: 'NASA VIIRS (NOAA-20 & Suomi-NPP)',
    agency: 'وكالة الفضاء الأمريكية NASA / NOAA',
    resolution: '375 متر (High Resolution 375m I-Bands)',
    revisitTime: 'مرتان يومياً لكل قمر (تغطية نهارية وليلية متقدمة)',
    sensor: 'Visible Infrared Imaging Radiometer Suite',
    description: 'المستشعر الأكثر دقة عالمياً لرصد الانبعاثات الحرارية الدقيقة وحرائق الغابات في مراحلها الأولى عبر قنوات الأشعة تحت الحمراء الحرارية المتوسطة 3.74µm و 11.45µm.',
    status: 'نشط ويعمل بزمن استجابة فائق (Ultra-Fast 15-30 Min)',
  },
  {
    name: 'NASA MODIS (Terra & Aqua)',
    agency: 'NASA Earth Observing System (EOS)',
    resolution: '1000 متر (1km Pixel Resolution)',
    revisitTime: '4 مرات يومياً (Terra 10:30am/pm, Aqua 1:30pm/am)',
    sensor: 'Moderate Resolution Imaging Spectroradiometer',
    description: 'النظام التاريخي الرائد في قياس طاقة الإشعاع الحراري للنيران (FRP بالـ Megawatts) وتحديد بؤر الدخان وحساب مؤشر مساحات الغطاء النباتي المحروقة.',
    status: 'نشط ومتصل عبر منصة NASA FIRMS العالمية',
  },
  {
    name: 'ESA Copernicus Sentinel-3 SLSTR / Europlant',
    agency: 'وكالة الفضاء الأوروبية ESA / برنامج كوبرنيكوس',
    resolution: '500 متر للحراري و 1000 متر للسطح',
    revisitTime: 'يومياً فوق حوض البحر الأبيض المتوسط وشمال إفريقيا',
    sensor: 'Sea and Land Surface Temperature Radiometer (SLSTR)',
    description: 'قمر اصطناعي أوروبي متقدم يقدم رصداً فائقاً لطاقة الحرائق الحرارية وحساب مؤشرات الجفاف (FWI / EFFIS) لغابات شمال الجزائر والمغرب العربي.',
    status: 'نشط ومتزامن مع بوابة Europlant للأرصاد الأرضية',
  },
  {
    name: 'EUMETSAT Meteosat-11 (SEVIRI)',
    agency: 'المنظمة الأوروبية للأقمار الصناعية للأرصاد الجوية',
    resolution: '3 كم (مدار جغرافي ثابت 36,000 كم)',
    revisitTime: 'كل 15 دقيقة (وضع المسح السريع Rapid Scan)',
    sensor: 'Spinning Enhanced Visible and InfraRed Imager',
    description: 'يقدم تصويراً حرارياً مستمراً للجزائر كل 15 دقيقة لكشف الانفجارات الحرارية المفاجئة وحركة سحب الدخان ورياح الشهيلي الصحراوية.',
    status: 'بث مستمر على مدار 24 ساعة دون انقطاع',
  },
  {
    name: 'الوكالة الفضائية الجزائرية ASAL (AlSat-2B / AlSat-1N)',
    agency: 'الوكالة الفضائية الجزائرية (ASAL)',
    resolution: '2.5 متر للتصوير البصري الدقيق',
    revisitTime: 'مسح مبرمج للمناطق المنكوبة وعالية الخطورة',
    sensor: 'مستشعر متعدد الأطياف عالي الدقة (NAOMI)',
    description: 'توفير الخرائط الدقيقة للغطاء الغابي وتقدير الأضرار بعد الإخماد وتحديد المسالك الجبلية لتسهيل وصول أرتال الحماية المدنية.',
    status: 'دعم عملياتي وطني مباشر',
  },
];

export const AIR_ASSETS = [
  {
    id: 'AIR-01',
    name: 'طائرة بيريف Beriev Be-200 البرمائية الجزائرية',
    code: '7T-WVA',
    capacityLiters: '12,000 لتر',
    base: 'قاعدة بوفاريك الجوية / مطار بجاية',
    status: 'في الخدمة الميدانية (جاهزية قصوى)',
    speedKmh: 700,
    rangeKm: 3300,
  },
  {
    id: 'AIR-02',
    name: 'طائرة الإخماد الخفيفة Air Tractor AT-802F',
    code: '7T-WTB',
    capacityLiters: '3,100 لتر',
    base: 'مطار عنابة رابح بيطاط',
    status: 'جاهز للإقلاع السريع',
    speedKmh: 350,
    rangeKm: 1300,
  },
  {
    id: 'AIR-03',
    name: 'طائرة الإخماد الخفيفة Air Tractor AT-802F',
    code: '7T-WTC',
    capacityLiters: '3,100 لتر',
    base: 'مطار الشلف / مصطفى بن بولعيد باتنة',
    status: 'جاهز للإقلاع السريع',
    speedKmh: 350,
    rangeKm: 1300,
  },
  {
    id: 'AIR-04',
    name: 'مروحية الإسناد والمراقبة AgustaWestland AW-139',
    code: 'CP-139',
    capacityLiters: 'مجهزة بكيس بامبي باكت 1,500 لتر + كاميرا حرارية FLIR',
    base: 'الوحدة الوطنية للتدريب والتدخل - الدار البيضاء (الجزائر العاصمة)',
    status: 'دوريات استطلاع حراري متقدم',
    speedKmh: 310,
    rangeKm: 1000,
  },
];
