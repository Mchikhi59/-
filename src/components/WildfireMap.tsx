import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { FireAnomaly } from '../types';
import { ALGERIAN_WILAYAS, AIR_ASSETS } from '../data/algeriaData';
import { 
  Layers, 
  Flame, 
  Wind, 
  Radio, 
  Maximize2, 
  Crosshair, 
  Eye, 
  Thermometer, 
  ShieldAlert, 
  Plane, 
  Compass,
  Sparkles,
  MapPin
} from 'lucide-react';

interface WildfireMapProps {
  fires: FireAnomaly[];
  selectedFire: FireAnomaly | null;
  onSelectFire: (fire: FireAnomaly) => void;
  onOpenAIAnalysis: (fire: FireAnomaly) => void;
  filterSatellite: string;
  filterStatus: string;
}

type MapLayerType = 'esri_satellite' | 'nasa_gibs' | 'dark_tactical' | 'topo';

export const WildfireMap: React.FC<WildfireMapProps> = ({
  fires,
  selectedFire,
  onSelectFire,
  onOpenAIAnalysis,
  filterSatellite,
  filterStatus,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const zonesLayerRef = useRef<L.LayerGroup | null>(null);
  const basesLayerRef = useRef<L.LayerGroup | null>(null);

  const [activeBaseLayer, setActiveBaseLayer] = useState<MapLayerType>('esri_satellite');
  const [showEvacuationZones, setShowEvacuationZones] = useState<boolean>(true);
  const [showWindVectors, setShowWindVectors] = useState<boolean>(true);
  const [showAirBases, setShowAirBases] = useState<boolean>(true);
  const [showWilayaLabels, setShowWilayaLabels] = useState<boolean>(false);
  const [mapZoom, setMapZoom] = useState<number>(7);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [36.25, 4.5], // Center over Algerian Tell Atlas & Forest Zone
      zoom: 7,
      minZoom: 5,
      maxZoom: 18,
      zoomControl: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Default tile layer: ESRI Satellite
    const esriLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
        maxZoom: 18,
      }
    ).addTo(map);

    tileLayerRef.current = esriLayer;

    // Layer groups
    const markersGroup = L.layerGroup().addTo(map);
    const zonesGroup = L.layerGroup().addTo(map);
    const basesGroup = L.layerGroup().addTo(map);

    markersLayerRef.current = markersGroup;
    zonesLayerRef.current = zonesGroup;
    basesLayerRef.current = basesGroup;

    mapInstanceRef.current = map;

    map.on('zoomend', () => {
      setMapZoom(map.getZoom());
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Handle Base Layer Switch
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    let newLayer: L.TileLayer;

    if (activeBaseLayer === 'esri_satellite') {
      newLayer = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: 'Esri World Imagery / High-Res Satellite Remote Sensing',
          maxZoom: 18,
        }
      );
    } else if (activeBaseLayer === 'nasa_gibs') {
      // NASA GIBS Blue Marble / Terra MODIS
      newLayer = L.tileLayer(
        'https://map1.vis.earthdata.nasa.gov/wmts-webmerc/MODIS_Terra_CorrectedReflectance_TrueColor/default/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg',
        {
          attribution: 'NASA Global Imagery Browse Services (GIBS) / EOSDIS',
          maxZoom: 9,
        }
      );
    } else if (activeBaseLayer === 'dark_tactical') {
      newLayer = L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
        {
          attribution: '&copy; CartoDB Dark Matter / Civil Protection Tactical Ops',
          maxZoom: 19,
        }
      );
    } else {
      newLayer = L.tileLayer(
        'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
        {
          attribution: '&copy; OpenTopoMap / Relief Contours',
          maxZoom: 17,
        }
      );
    }

    newLayer.addTo(map);
    tileLayerRef.current = newLayer;
  }, [activeBaseLayer]);

  // Render Markers and Features
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current || !zonesLayerRef.current || !basesLayerRef.current) return;

    const markersGroup = markersLayerRef.current;
    const zonesGroup = zonesLayerRef.current;
    const basesGroup = basesLayerRef.current;

    markersGroup.clearLayers();
    zonesGroup.clearLayers();
    basesGroup.clearLayers();

    // 1. Render Air Bases & Strategic Civil Protection Bases
    if (showAirBases) {
      const bases = [
        { name: 'قاعدة بوفاريك الجوية (Base Aérienne de Boufarik)', lat: 36.5714, lng: 2.8767, type: 'قاعدة طائرات بيريف Be-200 الرئيسية', code: 'BA-BOF' },
        { name: 'مطار بجاية - صومام عبان رمضان (قاعدة التدخل الجوي للحرائق)', lat: 36.7122, lng: 5.0699, type: 'نقطة إسناد قاذفات الماء الشرقية', code: 'BJA-AIR' },
        { name: 'مطار عنابة رابح بيطاط (محطة طائرات AT-802F)', lat: 36.8222, lng: 7.8094, type: 'إسناد غابات الطارف والقالة وسوق أهراس', code: 'AAE-AIR' },
        { name: 'مطار الشلف - أبو بكر بلقايد', lat: 36.2128, lng: 1.3317, type: 'إسناد جبال الظهرة والونشريس والمدية', code: 'QAS-AIR' },
      ];

      bases.forEach((base) => {
        const baseIcon = L.divIcon({
          className: 'custom-base-icon',
          html: `
            <div class="relative flex items-center justify-center group cursor-pointer">
              <div class="w-8 h-8 rounded-full bg-blue-600/90 text-white border-2 border-blue-300 flex items-center justify-center shadow-lg shadow-blue-500/50 transform transition hover:scale-125">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>
              </div>
              <span class="absolute top-9 px-2 py-0.5 bg-slate-900/90 text-[10px] font-bold text-blue-200 border border-blue-500/40 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                ${base.name}
              </span>
            </div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });

        const marker = L.marker([base.lat, base.lng], { icon: baseIcon });
        marker.bindPopup(`
          <div class="p-2 text-right font-['Cairo',sans-serif] dir-rtl">
            <div class="flex items-center gap-1.5 text-blue-400 font-bold text-xs mb-1">
              <span>✈️ ${base.name}</span>
            </div>
            <p class="text-slate-300 text-xs">${base.type}</p>
            <div class="mt-2 text-[11px] bg-blue-950/60 p-1.5 rounded border border-blue-800/40 text-blue-300">
              جاهزية التدخل الجوي السريع في غضون 15 دقيقة
            </div>
          </div>
        `);
        basesGroup.addLayer(marker);
      });
    }

    // 2. Render Wilaya Labels / Risk Indicators
    if (showWilayaLabels) {
      ALGERIAN_WILAYAS.filter(w => w.forestAreaHa > 30000).forEach((w) => {
        const wilayaIcon = L.divIcon({
          className: 'custom-wilaya-icon',
          html: `
            <div class="px-2 py-0.5 rounded-full bg-slate-900/85 text-[11px] font-bold ${
              w.riskCategory === 'VERY_HIGH' ? 'text-red-400 border border-red-500/60 shadow-sm shadow-red-500/40' :
              w.riskCategory === 'HIGH' ? 'text-amber-400 border border-amber-500/50' : 'text-slate-300 border border-slate-700'
            } whitespace-nowrap backdrop-blur-sm pointer-events-none">
              ${w.nameAr} (${w.fwiScore} FWI)
            </div>
          `,
          iconSize: [80, 20],
          iconAnchor: [40, 10],
        });
        const wMarker = L.marker([w.lat, w.lng], { icon: wilayaIcon });
        zonesGroup.addLayer(wMarker);
      });
    }

    // 3. Filter and Render Wildfire Hotspots
    const filteredFires = fires.filter((f) => {
      if (filterSatellite !== 'ALL' && f.satellite !== filterSatellite) return false;
      if (filterStatus !== 'ALL' && f.status !== filterStatus) return false;
      return true;
    });

    filteredFires.forEach((fire) => {
      const isSelected = selectedFire?.id === fire.id;
      const isExtreme = fire.riskLevel === 'extreme' || fire.frp >= 100;
      const isHigh = fire.riskLevel === 'high' || (fire.frp >= 50 && fire.frp < 100);
      const isExtinguished = fire.status === 'extinguished';
      const isContained = fire.status === 'contained';

      // Colors
      let ringColor = 'border-amber-500 bg-amber-500';
      let pulseColor = 'bg-amber-400/40';
      let glowColor = '#f59e0b';
      let statusBadgeColor = 'bg-amber-500/20 text-amber-300 border-amber-500/40';

      if (isExtinguished) {
        ringColor = 'border-emerald-500 bg-emerald-500';
        pulseColor = 'bg-emerald-400/30';
        glowColor = '#10b981';
        statusBadgeColor = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      } else if (isContained) {
        ringColor = 'border-blue-500 bg-blue-500';
        pulseColor = 'bg-blue-400/30';
        glowColor = '#3b82f6';
        statusBadgeColor = 'bg-blue-500/20 text-blue-300 border-blue-500/40';
      } else if (isExtreme) {
        ringColor = 'border-red-500 bg-red-600';
        pulseColor = 'bg-red-500/50 animate-ping';
        glowColor = '#ef4444';
        statusBadgeColor = 'bg-red-500/20 text-red-300 border-red-500/40';
      }

      // Marker Icon
      const markerSize = isSelected ? 48 : isExtreme ? 40 : isHigh ? 34 : 28;
      const fireIcon = L.divIcon({
        className: 'custom-fire-marker',
        html: `
          <div class="relative flex items-center justify-center cursor-pointer group" style="width: ${markerSize}px; height: ${markerSize}px;">
            ${
              !isExtinguished && !isContained
                ? `<span class="absolute w-full h-full rounded-full ${pulseColor}"></span>`
                : ''
            }
            <div class="relative w-full h-full rounded-full flex items-center justify-center border-2 ${ringColor} text-white shadow-xl ${
              isSelected ? 'ring-4 ring-white ring-offset-2 ring-offset-slate-950 scale-110' : ''
            } transition-transform duration-200">
              <svg xmlns="http://www.w3.org/2000/svg" class="${markerSize > 34 ? 'w-5 h-5' : 'w-4 h-4'} ${!isExtinguished ? 'animate-pulse text-amber-200' : 'text-white'}" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>
              </svg>
            </div>
            <div class="absolute -bottom-6 px-2 py-0.5 bg-slate-950/95 border border-slate-700/80 rounded-md text-[10px] font-bold text-white whitespace-nowrap shadow-lg flex items-center gap-1 z-30">
              <span class="w-1.5 h-1.5 rounded-full ${isExtreme ? 'bg-red-500 animate-ping' : isExtinguished ? 'bg-emerald-400' : 'bg-amber-400'}"></span>
              <span>${Math.round(fire.frp)} MW</span>
            </div>
          </div>
        `,
        iconSize: [markerSize, markerSize],
        iconAnchor: [markerSize / 2, markerSize / 2],
      });

      const marker = L.marker([fire.latitude, fire.longitude], { icon: fireIcon });

      // Click handler
      marker.on('click', () => {
        onSelectFire(fire);
      });

      // Interactive Popup
      const popupHtml = document.createElement('div');
      popupHtml.className = "p-3 font-['Cairo',sans-serif] text-slate-100 min-w-[260px] dir-rtl text-right bg-slate-900 rounded-lg";
      popupHtml.innerHTML = `
        <div class="flex items-center justify-between border-b border-slate-700 pb-2 mb-2">
          <div class="flex items-center gap-1.5">
            <span class="p-1 rounded bg-red-950/80 border border-red-700/50 text-red-400 text-xs">🔥 بؤرة حرارية</span>
            <span class="font-bold text-sm text-amber-200">${fire.wilaya}</span>
          </div>
          <span class="text-[10px] px-2 py-0.5 rounded border ${statusBadgeColor} font-bold">
            ${fire.status === 'active' ? 'نشط' : fire.status === 'contained' ? 'تحت السيطرة' : fire.status === 'monitoring' ? 'قيد المراقبة' : 'تم الإخماد'}
          </span>
        </div>
        <p class="text-xs text-slate-300 font-semibold mb-1">${fire.forestName}</p>
        <p class="text-[11px] text-slate-400 mb-2">${fire.dairaOrLocation}</p>
        <div class="grid grid-cols-2 gap-2 text-[11px] bg-slate-800/80 p-2 rounded border border-slate-700/60 mb-2">
          <div>
            <span class="text-slate-400">الإشعاع الحراري:</span>
            <span class="font-bold text-red-400 block">${fire.frp} MW</span>
          </div>
          <div>
            <span class="text-slate-400">درجة السطوع:</span>
            <span class="font-bold text-amber-300 block">${fire.brightnessTempKelvin} K</span>
          </div>
          <div>
            <span class="text-slate-400">المستشعر:</span>
            <span class="font-bold text-cyan-300 block truncate">${fire.satellite.replace('_', ' ')}</span>
          </div>
          <div>
            <span class="text-slate-400">سرعة الرياح:</span>
            <span class="font-bold text-indigo-300 block">${fire.windSpeedKmh} كم/سا</span>
          </div>
        </div>
        <div class="text-[11px] text-slate-300 mb-3">
          <span class="text-slate-400">القرى المجاورة: </span>
          <span class="text-amber-200">${fire.nearbyVillages.join('، ')}</span>
        </div>
        <div class="flex items-center gap-2 pt-1">
          <button id="btn-select-${fire.id}" class="flex-1 py-1.5 px-2 bg-amber-600 hover:bg-amber-500 text-white rounded text-xs font-bold transition flex items-center justify-center gap-1">
            <span>لوحة التحكم</span>
          </button>
          <button id="btn-ai-${fire.id}" class="py-1.5 px-2 bg-purple-900/80 hover:bg-purple-800 text-purple-200 border border-purple-600/50 rounded text-xs font-bold transition flex items-center justify-center gap-1">
            <span>تحليل AI</span>
          </button>
        </div>
      `;

      marker.bindPopup(popupHtml);

      marker.on('popupopen', () => {
        const btnSelect = document.getElementById(`btn-select-${fire.id}`);
        const btnAI = document.getElementById(`btn-ai-${fire.id}`);
        if (btnSelect) {
          btnSelect.onclick = () => onSelectFire(fire);
        }
        if (btnAI) {
          btnAI.onclick = () => onOpenAIAnalysis(fire);
        }
      });

      markersGroup.addLayer(marker);

      // 4. Render Evacuation Zone Radius & Wind Plume
      if (showEvacuationZones && fire.status === 'active') {
        // Evacuation circle (in meters)
        const radiusMeters = (fire.evacuationRadiusKm || 2.0) * 1000;
        const circle = L.circle([fire.latitude, fire.longitude], {
          radius: radiusMeters,
          color: glowColor,
          weight: 1.5,
          dashArray: '4, 6',
          fillColor: glowColor,
          fillOpacity: 0.12,
        });
        circle.bindTooltip(`نطاق الإخلاء الوقائي المقترح: ${fire.evacuationRadiusKm} كم`, { sticky: true });
        zonesGroup.addLayer(circle);

        // Wind dispersion plume cone
        if (showWindVectors) {
          // Calculate wind vector endpoint (approx 4-8km in wind direction)
          const angleRad = (fire.windDirection.includes('جنوب') ? 0 : 180) * (Math.PI / 180);
          const dLat = 0.04 * (fire.windSpeedKmh / 30);
          const dLng = 0.02 * (fire.windSpeedKmh / 30);

          const plumePolygon = L.polygon(
            [
              [fire.latitude, fire.longitude],
              [fire.latitude + dLat - 0.01, fire.longitude + dLng + 0.02],
              [fire.latitude + dLat + 0.02, fire.longitude + dLng],
              [fire.latitude + dLat - 0.01, fire.longitude + dLng - 0.02],
            ],
            {
              color: '#f97316',
              weight: 1,
              dashArray: '3, 4',
              fillColor: '#ea580c',
              fillOpacity: 0.18,
            }
          );
          plumePolygon.bindTooltip(`مخروط انتشار ألسنة اللهب والدخان (${fire.windSpeedKmh} كم/سا)`, { sticky: true });
          zonesGroup.addLayer(plumePolygon);
        }
      }
    });
  }, [fires, selectedFire, filterSatellite, filterStatus, showEvacuationZones, showWindVectors, showAirBases, showWilayaLabels]);

  // Fly to selected fire when changed
  useEffect(() => {
    if (selectedFire && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([selectedFire.latitude, selectedFire.longitude], 11, {
        duration: 1.2,
      });
    }
  }, [selectedFire]);

  const handleZoomToAlgeria = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([36.25, 4.5], 7, { duration: 1 });
    }
  };

  const handleZoomToForestBelt = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([36.6, 5.2], 8.5, { duration: 1 });
    }
  };

  return (
    <div className="relative w-full h-full min-h-[500px] bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col">
      {/* Map Container */}
      <div id="algeria-wildfire-map" ref={mapContainerRef} className="w-full flex-1 z-0" />

      {/* Top Floating Control Bar */}
      <div className="absolute top-4 right-4 z-10 flex flex-wrap items-center gap-2 bg-slate-900/90 backdrop-blur-md p-2 rounded-xl border border-slate-700/80 shadow-2xl">
        <div className="flex items-center gap-1 border-l border-slate-700 pl-2">
          <Layers className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-bold text-slate-200 ml-1">طبقة القمر الصناعي:</span>
          <select
            id="map-base-layer-select"
            value={activeBaseLayer}
            onChange={(e) => setActiveBaseLayer(e.target.value as MapLayerType)}
            className="bg-slate-800 text-xs font-semibold text-amber-300 border border-slate-600 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
          >
            <option value="esri_satellite">🛰️ قمر صناعي فائق الدقة (ESRI World Imagery)</option>
            <option value="nasa_gibs">🛰️ NASA GIBS MODIS (True Color Direct)</option>
            <option value="dark_tactical">🗺️ الخريطة التكتيكية المظلمة (Dark Tactical Ops)</option>
            <option value="topo">🌲 خريطة التضاريس والارتفاعات (OpenTopoMap)</option>
          </select>
        </div>

        {/* Layer Toggles */}
        <div className="flex items-center gap-1.5">
          <button
            id="btn-toggle-evac-zones"
            onClick={() => setShowEvacuationZones(!showEvacuationZones)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition border ${
              showEvacuationZones
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
            title="إظهار / إخفاء نطاق الإخلاء الوقائي"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>نطاقات الإخلاء</span>
          </button>

          <button
            id="btn-toggle-wind-vectors"
            onClick={() => setShowWindVectors(!showWindVectors)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition border ${
              showWindVectors
                ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/50'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
            title="إظهار / إخفاء مخروط انتشار الدخان والرياح"
          >
            <Wind className="w-3.5 h-3.5" />
            <span>متجهات الرياح (الشهيلي)</span>
          </button>

          <button
            id="btn-toggle-air-bases"
            onClick={() => setShowAirBases(!showAirBases)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition border ${
              showAirBases
                ? 'bg-blue-500/20 text-blue-300 border-blue-500/50'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
            title="إظهار القواعد الجوية لطائرات Beriev Be-200"
          >
            <Plane className="w-3.5 h-3.5" />
            <span>قواعد الإسناد الجوي</span>
          </button>

          <button
            id="btn-toggle-wilayas"
            onClick={() => setShowWilayaLabels(!showWilayaLabels)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition border ${
              showWilayaLabels
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
            title="إظهار مؤشر خطر الولايات (FWI)"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>مؤشر الولايات</span>
          </button>
        </div>
      </div>

      {/* Quick Navigation Floating Buttons */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        <button
          id="btn-zoom-forest-belt"
          onClick={handleZoomToForestBelt}
          className="px-3 py-2 bg-slate-900/90 hover:bg-amber-600 hover:text-white text-slate-200 border border-slate-700 rounded-xl text-xs font-bold shadow-xl backdrop-blur-md transition flex items-center gap-1.5"
          title="التركيز على الحزام الغابي الشمالي (من تلمسان إلى الطارف)"
        >
          <Crosshair className="w-3.5 h-3.5 text-amber-400" />
          <span>الحزام الغابي الشمالي</span>
        </button>

        <button
          id="btn-zoom-algeria-all"
          onClick={handleZoomToAlgeria}
          className="px-3 py-2 bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold shadow-xl backdrop-blur-md transition flex items-center gap-1.5"
          title="عرض خريطة القطر الجزائري كاملاً"
        >
          <Compass className="w-3.5 h-3.5 text-cyan-400" />
          <span>القطر الجزائري كاملاً</span>
        </button>
      </div>

      {/* Map Legend Overlay (Bottom Left) */}
      <div className="absolute bottom-4 left-4 z-10 bg-slate-900/95 backdrop-blur-md p-3 rounded-xl border border-slate-700/80 shadow-2xl max-w-xs text-right">
        <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-1.5 mb-2">
          <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
            <Radio className="w-3.5 h-3.5 text-red-400 animate-pulse" />
            <span>دليل طاقة الإشعاع الحراري (FRP)</span>
          </span>
          <span className="text-[10px] text-slate-400 font-mono">NASA/ESA FIRMS</span>
        </div>

        <div className="space-y-1.5 text-[11px]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-full bg-red-600 border border-red-300 shadow-sm shadow-red-500 animate-ping"></span>
              <span className="text-slate-200 font-semibold">حريق شديد الخطورة (FRP &gt; 100 MW)</span>
            </div>
            <span className="text-red-400 font-mono font-bold">إنذار أحمر</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-amber-500 border border-amber-300"></span>
              <span className="text-slate-200">حريق مرتفع الطاقة (50 - 100 MW)</span>
            </div>
            <span className="text-amber-400 font-mono font-bold">إنذار برتقالي</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-400"></span>
              <span className="text-slate-300">بؤرة حرارية متوسطة (&lt; 50 MW)</span>
            </div>
            <span className="text-yellow-400 font-mono">تنبيه أصفر</span>
          </div>

          <div className="flex items-center justify-between border-t border-slate-800 pt-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
              <span className="text-slate-300">طوق محاصر / تحت السيطرة</span>
            </div>
            <span className="text-blue-400 font-mono font-bold">تطويق</span>
          </div>
        </div>
      </div>
    </div>
  );
};
