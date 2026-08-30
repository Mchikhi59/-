export type SatelliteSource =
  | 'VIIRS_NOAA20'
  | 'VIIRS_NPP'
  | 'MODIS_AQUA'
  | 'MODIS_TERRA'
  | 'SENTINEL_3_SLSTR'
  | 'METEOSAT_SEVIRI';

export type FireRiskLevel = 'extreme' | 'high' | 'moderate' | 'low';
export type FireStatus = 'active' | 'contained' | 'extinguished' | 'monitoring';

export interface FireAnomaly {
  id: string;
  latitude: number;
  longitude: number;
  wilaya: string;
  wilayaCode: number;
  dairaOrLocation: string;
  forestName: string;
  satellite: SatelliteSource;
  sensor: string;
  confidence: number;
  frp: number; // Megawatts (Fire Radiative Power)
  brightnessTempKelvin: number;
  detectionTime: string;
  status: FireStatus;
  riskLevel: FireRiskLevel;
  windSpeedKmh: number;
  windDirection: string;
  temperatureC: number;
  humidityPercent: number;
  fuelType: string;
  evacuationRadiusKm: number;
  nearbyVillages: string[];
  civilProtectionUnit: string;
  assignedAirAssets?: string[];
  reportedBy: string;
}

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

export interface WilayaRiskSummary {
  name: string;
  code: number;
  activeFires: number;
  dangerIndex: string;
  forestCoverHa: string;
}

export interface DashboardStats {
  totalActive: number;
  totalContained: number;
  totalExtinguished: number;
  totalUnderMonitoring: number;
  totalThermalPowerMW: number;
  estimatedBurnedAreaHa: number;
  airAssetsDeployed: number;
  groundUnitsMobilized: number;
  satelliteDataLatencyMinutes: number;
}

export interface SatelliteProvider {
  name: string;
  agency: string;
  resolution: string;
  revisitTime: string;
  sensor: string;
  description: string;
  status: string;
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
  alertRadiusKm: number; // e.g., 25km radius around home or entire wilaya
  createdAt: string;
}

export interface UserWilayaAlert {
  id: string;
  fireId: string;
  fireTitle: string;
  wilayaName: string;
  distanceKm: number;
  riskLevel: FireRiskLevel;
  timestamp: string;
  message: string;
  urgency: 'HIGH_DANGER' | 'WARNING' | 'ADVISORY';
  evacuationRecommended: boolean;
}

