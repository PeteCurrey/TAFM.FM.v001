export type SiteHealthStatus = 'Operational' | 'Attention Required' | 'Critical Alert';

export type BuildingCategory =
  | 'Commercial Office'
  | 'Retail Premises'
  | 'Industrial Facility'
  | 'Warehouse & Distribution'
  | 'Education Facility'
  | 'Healthcare Property'
  | 'Hospitality'
  | 'Residential Block'
  | 'Mixed-Use Development';

export type TelemetryConnectionStatus = 'CONNECTED' | 'SIMULATED' | 'STALE' | 'UNAVAILABLE';

export interface SiteZone {
  id: string;
  siteId: string;
  zoneCode: string;
  name: string;
  floorLevel: string;
  isPlantRoom: boolean;
  accessRestricted: boolean;
  floorPlanX: number;
  floorPlanY: number;
  notes: string;
}

export interface SiteContact {
  role: string;
  name: string;
  email: string;
  phone: string;
  availability: string;
}

export interface SiteDocument {
  id: string;
  siteId: string;
  title: string;
  category: 'Statutory Certificate' | 'O&M Manual' | 'Floor Plan' | 'As-Built Drawing' | 'Drone Survey';
  uploadedAt: string;
  fileSize: string;
  origin: 'THIRD_PARTY_VERIFIED' | 'PRODUCTION_VERIFIED' | 'DEMONSTRATION';
}

export interface SitePpmTask {
  id: string;
  siteId: string;
  sfg20Code: string;
  title: string;
  frequency: 'Monthly' | 'Quarterly' | 'Semi-Annual' | 'Annual';
  nextDueDate: string;
  trade: string;
  status: 'Scheduled' | 'Completed' | 'Due Soon';
}

export interface TelemetryStream {
  id: string;
  siteId: string;
  streamType:
    | 'BMS'
    | 'IOT_SENSOR'
    | 'ENERGY_METER'
    | 'HVAC'
    | 'ENVIRONMENTAL'
    | 'WATER_TEMP'
    | 'EQUIPMENT';
  label: string;
  connectionStatus: TelemetryConnectionStatus;
  readingValue: string;
  unit: string;
  providerName: string;
  lastUpdated: string;
}

export interface PortalSite {
  id: string;
  siteCode: string;
  name: string;
  city: string;
  region: string;
  postcode: string;
  address: string;
  siteType: string;
  buildingCategory: BuildingCategory;
  latitude: number;
  longitude: number;
  giaSqFt: number;
  floorsCount: number;
  occupancyCount: number;
  operatingHours: string;
  accessArrangements: string;
  contractRef: string;
  status: SiteHealthStatus;
  complianceScore: number;
  slaAdherence: number;
  energyRating: string;
  siteLead: string;
  imageSrc: string;
  annualPpmBudgetGbp: number;
  ytdReactiveSpendGbp: number;
  ytdCapexSpendGbp: number;
  contacts: SiteContact[];
  telemetry: {
    bmsStatus: 'Online' | 'Warning' | 'Offline';
    connectionStatus: TelemetryConnectionStatus;
    avgTempC: number;
    hvacLoadPct: number;
    powerDrawKw: number;
    co2Ppm: number;
    waterTempCompliance: 'Pass' | 'Check Required';
    lastUpdated: string;
  };
}

export type WorkOrderPriority = 'P1_EMERGENCY' | 'P2_URGENT' | 'P3_ROUTINE' | 'P4_PLANNED';
export type WorkOrderStatus =
  | 'LOGGED'
  | 'DISPATCHED'
  | 'IN_PROGRESS'
  | 'AWAITING_ACCESS'
  | 'AWAITING_APPROVAL'
  | 'COMPLETED';

export interface PortalWorkOrder {
  id: string;
  number: string;
  siteId: string;
  siteName: string;
  title: string;
  description: string;
  trade: string;
  priority: WorkOrderPriority;
  status: WorkOrderStatus;
  slaTarget: string;
  slaRemaining: string;
  assignedEngineer: string;
  assetTag?: string;
  accessNotes?: string;
  createdAt: string;
  updatedAt: string;
  timeline: Array<{ timestamp: string; actor: string; note: string }>;
}

export type ComplianceStatus = 'COMPLIANT' | 'DUE_SOON' | 'OVERDUE';

export interface PortalComplianceItem {
  id: string;
  siteId: string;
  siteName: string;
  regulation: string;
  title: string;
  category: 'Electrical' | 'Gas & Heating' | 'Water Hygiene' | 'Fire & Life Safety' | 'HVAC & F-Gas' | 'Lifting & LOLER';
  status: ComplianceStatus;
  nextDueAt: string;
  lastCompletedAt: string;
  certificateRef: string;
  responsibleParty: string;
}

export type AssetCriticality = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type AssetLifecycleStage =
  | 'INSTALLATION'
  | 'COMMISSIONING'
  | 'OPERATION'
  | 'MAINTENANCE'
  | 'INSPECTION'
  | 'REPAIR'
  | 'REPLACEMENT'
  | 'DECOMMISSIONING';

export type AssetCategory =
  | 'HVAC'
  | 'Boilers'
  | 'Chillers'
  | 'Pumps'
  | 'Electrical Distribution'
  | 'Emergency Lighting'
  | 'Fire Systems'
  | 'Lifts'
  | 'Water Systems'
  | 'Access Control';

export interface AssetServiceRecord {
  id: string;
  assetId: string;
  date: string;
  type: 'PPM' | 'REACTIVE' | 'INSPECTION' | 'COMMISSIONING';
  engineer: string;
  summary: string;
  costGbp: number;
  conditionAfter: 'A' | 'B' | 'C' | 'D';
}

export interface PortalAsset {
  id: string;
  assetTag: string;
  qrCode: string;
  siteId: string;
  siteName: string;
  zoneId: string;
  name: string;
  category: AssetCategory;
  sfg20Code: string;
  manufacturer: string;
  model: string;
  serialNumber: string;
  location: string;
  condition: 'A - Good' | 'B - Fair' | 'C - Ageing' | 'D - Critical';
  criticality: AssetCriticality;
  lifecycleStage: AssetLifecycleStage;
  installYear: number;
  installationDate: string;
  warrantyExpiry: string;
  expectedLifecycleYears: number;
  replacementYear: number;
  replacementCostGbp: number;
  annualMaintenanceSpendGbp: number;
  maintenanceRequirements: string;
  associatedCertificateRef?: string;
  lastServiceDate: string;
}

export interface PortalQuote {
  id: string;
  quoteNumber: string;
  siteId: string;
  siteName: string;
  title: string;
  scopeSummary: string;
  trade: string;
  amountGbp: number;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'QUERIED';
  issuedAt: string;
  validUntil: string;
  linkedWorkOrder?: string;
}

export const INITIAL_PORTAL_SITES: PortalSite[] = [
  {
    id: 'site-ldn-01',
    siteCode: 'LDN-BSH-01',
    name: 'Bishopsgate Commercial House',
    city: 'London',
    region: 'Greater London',
    postcode: 'EC2N 4AH',
    address: '42 Bishopsgate, City of London',
    siteType: 'Grade A Multi-Tenant Office',
    buildingCategory: 'Commercial Office',
    latitude: 51.5145,
    longitude: -0.0825,
    giaSqFt: 84500,
    floorsCount: 11,
    occupancyCount: 680,
    operatingHours: 'Mon–Fri 06:30–21:00 · 24/7 Security Desk',
    accessArrangements: 'Pre-booked contractor RAMS via reception. Loading bay height limit 3.8m.',
    contractRef: 'TAFM-CTR-2025-014',
    status: 'Operational',
    complianceScore: 98,
    slaAdherence: 97.4,
    energyRating: 'EPC B',
    siteLead: 'Marcus Henderson',
    imageSrc: '/images/tafm-london-commercial-estates.jpg',
    annualPpmBudgetGbp: 94000,
    ytdReactiveSpendGbp: 18400,
    ytdCapexSpendGbp: 12500,
    contacts: [
      { role: 'TAFM Account Lead', name: 'Marcus Henderson', email: 'm.henderson@tafm.co.uk', phone: '020 4617 0228', availability: 'Mon–Fri 08:00–18:00' },
      { role: 'Client Estate Manager', name: 'Eleanor Vance', email: 'eleanor.vance@meridian-demo.co.uk', phone: '020 7946 0192', availability: 'Business Hours' },
      { role: 'Building Security Desk', name: 'Reception Control', email: 'security@bishopsgate42.co.uk', phone: '020 7946 0881', availability: '24/7' },
    ],
    telemetry: {
      bmsStatus: 'Online',
      connectionStatus: 'SIMULATED',
      avgTempC: 21.4,
      hvacLoadPct: 62,
      powerDrawKw: 184,
      co2Ppm: 540,
      waterTempCompliance: 'Pass',
      lastUpdated: 'Sandbox Snapshot',
    },
  },
  {
    id: 'site-bhm-02',
    siteCode: 'BHM-COL-02',
    name: 'Colmore Row Operations Hub',
    city: 'Birmingham',
    region: 'West Midlands',
    postcode: 'B3 2BJ',
    address: '108 Colmore Row, Birmingham',
    siteType: 'Corporate HQ & Data Suite',
    buildingCategory: 'Commercial Office',
    latitude: 52.4814,
    longitude: -1.8998,
    giaSqFt: 62000,
    floorsCount: 8,
    occupancyCount: 440,
    operatingHours: '24/7 Operations (Critical Server Suite Floor 4)',
    accessArrangements: 'Roof plant key held at main security desk. Escort required for LV switchroom & Floor 4.',
    contractRef: 'TAFM-CTR-2025-014',
    status: 'Critical Alert',
    complianceScore: 91,
    slaAdherence: 94.2,
    energyRating: 'EPC B',
    siteLead: 'Sarah Jenkins',
    imageSrc: '/images/tafm-rooftop-condenser-plant-deck.jpg',
    annualPpmBudgetGbp: 78500,
    ytdReactiveSpendGbp: 29100,
    ytdCapexSpendGbp: 19400,
    contacts: [
      { role: 'TAFM Regional Supervisor', name: 'Sarah Jenkins', email: 's.jenkins@tafm.co.uk', phone: '0121 496 0320', availability: '24/7 Escalation' },
      { role: 'Facilities Coordinator', name: 'Tom Bradley', email: 't.bradley@meridian-demo.co.uk', phone: '0121 496 0811', availability: 'Mon–Fri 07:30–17:30' },
    ],
    telemetry: {
      bmsStatus: 'Warning',
      connectionStatus: 'SIMULATED',
      avgTempC: 24.8,
      hvacLoadPct: 91,
      powerDrawKw: 246,
      co2Ppm: 690,
      waterTempCompliance: 'Pass',
      lastUpdated: 'Sandbox Snapshot',
    },
  },
  {
    id: 'site-man-03',
    siteCode: 'MAN-SPF-03',
    name: 'Spinningfields Exchange',
    city: 'Manchester',
    region: 'North West',
    postcode: 'M3 3EB',
    address: '14 Hardman Square, Spinningfields',
    siteType: 'Commercial & Ground Retail Mix',
    buildingCategory: 'Mixed-Use Development',
    latitude: 53.4794,
    longitude: -2.2517,
    giaSqFt: 54200,
    floorsCount: 7,
    occupancyCount: 390,
    operatingHours: 'Mon–Sun 07:00–22:00',
    accessArrangements: 'Basement B2 plant room access via rear service yard & Hardman Square loading lift.',
    contractRef: 'TAFM-CTR-2025-019',
    status: 'Attention Required',
    complianceScore: 93,
    slaAdherence: 96.1,
    energyRating: 'EPC C',
    siteLead: 'David Thornton',
    imageSrc: '/images/tafm-manchester-commercial-estates.webp',
    annualPpmBudgetGbp: 64000,
    ytdReactiveSpendGbp: 14200,
    ytdCapexSpendGbp: 6800,
    contacts: [
      { role: 'TAFM North West Lead', name: 'David Thornton', email: 'd.thornton@tafm.co.uk', phone: '0161 496 0412', availability: 'Mon–Fri 08:00–18:00' },
    ],
    telemetry: {
      bmsStatus: 'Online',
      connectionStatus: 'STALE',
      avgTempC: 21.8,
      hvacLoadPct: 58,
      powerDrawKw: 142,
      co2Ppm: 610,
      waterTempCompliance: 'Check Required',
      lastUpdated: 'Last ping > 4h ago (Stale)',
    },
  },
  {
    id: 'site-lds-04',
    siteCode: 'LDS-AIR-04',
    name: 'Aire Valley Distribution Park',
    city: 'Leeds',
    region: 'Yorkshire',
    postcode: 'LS10 1AG',
    address: 'Unit 4, Aire Valley Way, Leeds',
    siteType: 'Industrial & Cold Logistics Hub',
    buildingCategory: 'Warehouse & Distribution',
    latitude: 53.7765,
    longitude: -1.5191,
    giaSqFt: 112000,
    floorsCount: 2,
    occupancyCount: 165,
    operatingHours: '24/7 Logistics Shift Pattern',
    accessArrangements: 'Gatehouse induction & high-vis PPE mandatory for all yard and dock-leveller works.',
    contractRef: 'TAFM-CTR-2025-022',
    status: 'Operational',
    complianceScore: 100,
    slaAdherence: 99.1,
    energyRating: 'EPC A',
    siteLead: 'Callum Reid',
    imageSrc: '/images/tafm-grounds-maintenance-estate.jpg',
    annualPpmBudgetGbp: 82000,
    ytdReactiveSpendGbp: 9400,
    ytdCapexSpendGbp: 4200,
    contacts: [
      { role: 'TAFM Logistics Lead', name: 'Callum Reid', email: 'c.reid@tafm.co.uk', phone: '0113 496 0721', availability: 'Mon–Fri 07:00–19:00' },
    ],
    telemetry: {
      bmsStatus: 'Online',
      connectionStatus: 'SIMULATED',
      avgTempC: 18.2,
      hvacLoadPct: 44,
      powerDrawKw: 310,
      co2Ppm: 480,
      waterTempCompliance: 'Pass',
      lastUpdated: 'Sandbox Snapshot',
    },
  },
  {
    id: 'site-brs-05',
    siteCode: 'BRS-HRB-05',
    name: 'Harbourside Innovation Centre',
    city: 'Bristol',
    region: 'South West',
    postcode: 'BS1 5DB',
    address: '22 Anchor Road, Harbourside',
    siteType: 'Healthcare Diagnostics & Office',
    buildingCategory: 'Healthcare Property',
    latitude: 51.4501,
    longitude: -2.6003,
    giaSqFt: 48500,
    floorsCount: 5,
    occupancyCount: 280,
    operatingHours: 'Mon–Sat 07:00–20:00',
    accessArrangements: 'Permit-to-work required for laboratory fume extract & clean-zone risers.',
    contractRef: 'TAFM-CTR-2025-031',
    status: 'Operational',
    complianceScore: 97,
    slaAdherence: 98.0,
    energyRating: 'EPC B',
    siteLead: 'Hannah Osei',
    imageSrc: '/images/tafm-building-safety-facade.jpg',
    annualPpmBudgetGbp: 71000,
    ytdReactiveSpendGbp: 11200,
    ytdCapexSpendGbp: 8900,
    contacts: [
      { role: 'TAFM South West Lead', name: 'Hannah Osei', email: 'h.osei@tafm.co.uk', phone: '0117 496 0509', availability: 'Mon–Fri 08:00–17:30' },
    ],
    telemetry: {
      bmsStatus: 'Online',
      connectionStatus: 'SIMULATED',
      avgTempC: 20.9,
      hvacLoadPct: 51,
      powerDrawKw: 128,
      co2Ppm: 515,
      waterTempCompliance: 'Pass',
      lastUpdated: 'Sandbox Snapshot',
    },
  },
  {
    id: 'site-edn-06',
    siteCode: 'EDN-GRG-06',
    name: 'George Street Chambers',
    city: 'Edinburgh',
    region: 'Scotland',
    postcode: 'EH2 2PF',
    address: '76 George Street, New Town',
    siteType: 'Heritage Commercial & Retail',
    buildingCategory: 'Retail Premises',
    latitude: 55.9533,
    longitude: -3.2007,
    giaSqFt: 31800,
    floorsCount: 5,
    occupancyCount: 195,
    operatingHours: 'Mon–Sat 08:00–20:00',
    accessArrangements: 'Listed building fabric restrictions. Out-of-hours LV isolations only.',
    contractRef: 'TAFM-CTR-2025-014',
    status: 'Attention Required',
    complianceScore: 89,
    slaAdherence: 95.5,
    energyRating: 'EPC C',
    siteLead: 'Fraser MacLeod',
    imageSrc: '/images/tafm-facade-detail.jpg',
    annualPpmBudgetGbp: 46500,
    ytdReactiveSpendGbp: 12800,
    ytdCapexSpendGbp: 1480,
    contacts: [
      { role: 'TAFM Scotland Lead', name: 'Fraser MacLeod', email: 'f.macleod@tafm.co.uk', phone: '0131 496 0644', availability: 'Mon–Fri 08:00–17:30' },
    ],
    telemetry: {
      bmsStatus: 'Offline',
      connectionStatus: 'UNAVAILABLE',
      avgTempC: 0,
      hvacLoadPct: 0,
      powerDrawKw: 0,
      co2Ppm: 0,
      waterTempCompliance: 'Pass',
      lastUpdated: 'BMS Not Connected',
    },
  },
];

export const INITIAL_SITE_ZONES: SiteZone[] = [
  { id: 'zn-ldn-1', siteId: 'site-ldn-01', zoneCode: 'L10-PR', name: 'Level 10 Main AHU Plant Room', floorLevel: 'Level 10', isPlantRoom: true, accessRestricted: true, floorPlanX: 68, floorPlanY: 24, notes: 'AHU-01, CHW header, BMS panel.' },
  { id: 'zn-ldn-2', siteId: 'site-ldn-01', zoneCode: 'G-REC', name: 'Main Reception & Speed Gates', floorLevel: 'Ground', isPlantRoom: false, accessRestricted: false, floorPlanX: 28, floorPlanY: 74, notes: '24/7 security desk & access control.' },
  { id: 'zn-ldn-3', siteId: 'site-ldn-01', zoneCode: 'B1-LV', name: 'Basement LV Switchroom', floorLevel: 'Basement B1', isPlantRoom: true, accessRestricted: true, floorPlanX: 46, floorPlanY: 52, notes: 'Authorised NICEIC access only.' },
  { id: 'zn-bhm-1', siteId: 'site-bhm-02', zoneCode: 'RF-CH', name: 'Roof Plant Deck East (Chillers)', floorLevel: 'Roof', isPlantRoom: true, accessRestricted: true, floorPlanX: 72, floorPlanY: 28, notes: 'Carrier chillers CH-01 & CH-02. Fall-arrest harness required.' },
  { id: 'zn-bhm-2', siteId: 'site-bhm-02', zoneCode: 'L4-DC', name: 'Floor 4 Server & Data Suite', floorLevel: 'Level 4', isPlantRoom: false, accessRestricted: true, floorPlanX: 34, floorPlanY: 46, notes: '24/7 critical cooling zone.' },
  { id: 'zn-man-1', siteId: 'site-man-03', zoneCode: 'B2-CAL', name: 'Basement B2 Calorifier Plant Room', floorLevel: 'Basement B2', isPlantRoom: true, accessRestricted: true, floorPlanX: 55, floorPlanY: 62, notes: 'Domestic hot water calorifiers & booster pumps.' },
  { id: 'zn-lds-1', siteId: 'site-lds-04', zoneCode: 'EC-01', name: 'Warehouse Energy Centre', floorLevel: 'Ground', isPlantRoom: true, accessRestricted: true, floorPlanX: 78, floorPlanY: 36, notes: 'Remeha modular boilers & main gas meter.' },
  { id: 'zn-brs-1', siteId: 'site-brs-05', zoneCode: 'RF-EX', name: 'Roof Risers West (Lab Extract)', floorLevel: 'Roof', isPlantRoom: true, accessRestricted: true, floorPlanX: 25, floorPlanY: 30, notes: 'Systemair fume extract fans EF-01 to EF-04.' },
  { id: 'zn-edn-1', siteId: 'site-edn-06', zoneCode: 'B1-SW', name: 'Basement Switchroom DB-04', floorLevel: 'Basement', isPlantRoom: true, accessRestricted: true, floorPlanX: 48, floorPlanY: 68, notes: 'Schneider PrismaSeT 400A sub-main board.' },
];

export const INITIAL_SITE_DOCUMENTS: SiteDocument[] = [
  { id: 'doc-01', siteId: 'site-ldn-01', title: 'Quarterly Fire Alarm Certificate (BS 5839-1)', category: 'Statutory Certificate', uploadedAt: '2026-11-14', fileSize: '1.4 MB', origin: 'THIRD_PARTY_VERIFIED' },
  { id: 'doc-02', siteId: 'site-ldn-01', title: 'Level 10 Plant Room As-Built Schematics', category: 'As-Built Drawing', uploadedAt: '2026-08-03', fileSize: '6.2 MB', origin: 'PRODUCTION_VERIFIED' },
  { id: 'doc-03', siteId: 'site-bhm-02', title: 'F-Gas Leak Inspection Log (CH-01 / CH-02)', category: 'Statutory Certificate', uploadedAt: '2026-07-06', fileSize: '980 KB', origin: 'THIRD_PARTY_VERIFIED' },
  { id: 'doc-04', siteId: 'site-man-03', title: 'HSE ACOP L8 Legionella Risk Assessment', category: 'Statutory Certificate', uploadedAt: '2025-12-28', fileSize: '3.1 MB', origin: 'THIRD_PARTY_VERIFIED' },
  { id: 'doc-05', siteId: 'site-lds-04', title: 'LOLER Thorough Examination (Goods Lift & Docks)', category: 'Statutory Certificate', uploadedAt: '2026-09-01', fileSize: '1.8 MB', origin: 'THIRD_PARTY_VERIFIED' },
  { id: 'doc-06', siteId: 'site-edn-06', title: 'Basement DB-04 Thermographic Survey Report', category: 'O&M Manual', uploadedAt: '2026-12-15', fileSize: '2.4 MB', origin: 'PRODUCTION_VERIFIED' },
];

export const INITIAL_PPM_TASKS: SitePpmTask[] = [
  { id: 'ppm-01', siteId: 'site-ldn-01', sfg20Code: 'SFG20-05-03', title: 'AHU-01 Filter & Belt Inspection', frequency: 'Quarterly', nextDueDate: '2027-01-18', trade: 'HVAC & Mechanical', status: 'Scheduled' },
  { id: 'ppm-02', siteId: 'site-ldn-01', sfg20Code: 'SFG20-12-01', title: 'Emergency Lighting Flick Test', frequency: 'Monthly', nextDueDate: '2026-12-29', trade: 'Electrical Engineering', status: 'Due Soon' },
  { id: 'ppm-03', siteId: 'site-bhm-02', sfg20Code: 'SFG20-16-01', title: 'Chiller CH-01/02 Condenser Clean & F-Gas Check', frequency: 'Semi-Annual', nextDueDate: '2027-01-06', trade: 'HVAC & Refrigeration', status: 'Due Soon' },
  { id: 'ppm-04', siteId: 'site-man-03', sfg20Code: 'SFG20-26-02', title: 'Calorifier Sentinel Temperature & Descale', frequency: 'Monthly', nextDueDate: '2026-12-28', trade: 'Water Hygiene & Plumbing', status: 'Due Soon' },
  { id: 'ppm-05', siteId: 'site-lds-04', sfg20Code: 'SFG20-08-01', title: 'Modular Boiler Combustion Analysis', frequency: 'Annual', nextDueDate: '2027-02-10', trade: 'Gas & Heating', status: 'Scheduled' },
  { id: 'ppm-06', siteId: 'site-brs-05', sfg20Code: 'SFG20-14-07', title: 'Lab Extract Fan Vibration & Airflow Check', frequency: 'Quarterly', nextDueDate: '2027-03-15', trade: 'HVAC & Mechanical', status: 'Completed' },
];

export const INITIAL_TELEMETRY_STREAMS: TelemetryStream[] = [
  { id: 'tel-01', siteId: 'site-ldn-01', streamType: 'BMS', label: 'Trend IQ4 Main BMS Supervisor', connectionStatus: 'SIMULATED', readingValue: 'Online (Sandbox)', unit: 'BACnet/IP', providerName: 'Trend Controls', lastUpdated: 'Sandbox Snapshot' },
  { id: 'tel-02', siteId: 'site-ldn-01', streamType: 'ENERGY_METER', label: 'Main Incoming LV Half-Hourly Meter', connectionStatus: 'SIMULATED', readingValue: '184', unit: 'kW', providerName: 'Stark AMR', lastUpdated: 'Sandbox Snapshot' },
  { id: 'tel-03', siteId: 'site-ldn-01', streamType: 'ENVIRONMENTAL', label: 'Floor 4–8 IAQ & CO₂ Sensors', connectionStatus: 'SIMULATED', readingValue: '540', unit: 'ppm', providerName: 'LoRaWAN Gateway', lastUpdated: 'Sandbox Snapshot' },
  { id: 'tel-04', siteId: 'site-bhm-02', streamType: 'HVAC', label: 'Chiller CH-02 Head Pressure Sensor', connectionStatus: 'SIMULATED', readingValue: '91', unit: '% Load (Alarm E4)', providerName: 'Carrier i-Vu', lastUpdated: 'Sandbox Snapshot' },
  { id: 'tel-05', siteId: 'site-bhm-02', streamType: 'ENVIRONMENTAL', label: 'Floor 4 Server Suite Ambient', connectionStatus: 'SIMULATED', readingValue: '24.8', unit: '°C', providerName: 'APC NetBotz', lastUpdated: 'Sandbox Snapshot' },
  { id: 'tel-06', siteId: 'site-man-03', streamType: 'WATER_TEMP', label: 'Calorifier Return Sentinel Probe', connectionStatus: 'STALE', readingValue: '46.5', unit: '°C (>4h old)', providerName: 'HydroSense IoT', lastUpdated: '4 hours ago' },
  { id: 'tel-07', siteId: 'site-edn-06', streamType: 'BMS', label: 'BMS Gateway Integration', connectionStatus: 'UNAVAILABLE', readingValue: 'Not Connected', unit: '—', providerName: 'Integration Ready', lastUpdated: 'No live feed' },
];

export const INITIAL_WORK_ORDERS: PortalWorkOrder[] = [
  {
    id: 'wo-101',
    number: 'TAFM-WO-4829',
    siteId: 'site-bhm-02',
    siteName: 'Colmore Row Operations Hub',
    title: 'Primary Chiller Circuit 2 High Head Pressure Alarm (E4)',
    description:
      'BMS flagged high head pressure on rooftop Carrier chiller CH-02 serving the 4th floor server suite. Condenser fan #3 showing intermittent trip.',
    trade: 'HVAC & Refrigeration',
    priority: 'P1_EMERGENCY',
    status: 'IN_PROGRESS',
    slaTarget: '4h Emergency',
    slaRemaining: '1h 42m remaining',
    assignedEngineer: 'Marcus Henderson (Senior F-Gas)',
    assetTag: 'AST-BHM-CH02',
    accessNotes: 'Roof plant key held at main security desk. Escort required.',
    createdAt: '2026-12-17T08:15:00Z',
    updatedAt: '2026-12-17T10:12:00Z',
    timeline: [
      { timestamp: '10:12', actor: 'M. Henderson', note: 'On site, isolating condenser fan motor #3 for winding resistance check.' },
      { timestamp: '08:40', actor: 'TAFM Dispatch', note: 'P1 Emergency engineer dispatched from Midlands Hub.' },
      { timestamp: '08:15', actor: 'BMS Auto-Alert', note: 'Ticket raised automatically from Carrier BMS fault code E4.' },
    ],
  },
  {
    id: 'wo-102',
    number: 'TAFM-WO-4827',
    siteId: 'site-man-03',
    siteName: 'Spinningfields Exchange',
    title: 'Calorifier Return Loop Temperature Drop Below 50°C',
    description:
      'Monthly ACOP L8 sentinel tap check recorded 46.5°C on 3rd floor tea point return. Blending valve or circulating pump inspection required.',
    trade: 'Water Hygiene & Plumbing',
    priority: 'P2_URGENT',
    status: 'DISPATCHED',
    slaTarget: '24h Urgent',
    slaRemaining: '14h 10m remaining',
    assignedEngineer: 'Liam Gallagher (Water Hygiene)',
    assetTag: 'AST-MAN-CAL01',
    accessNotes: 'Plant room B2 access via loading bay.',
    createdAt: '2026-12-16T16:30:00Z',
    updatedAt: '2026-12-17T09:00:00Z',
    timeline: [
      { timestamp: '09:00', actor: 'TAFM Dispatch', note: 'Engineer confirmed ETA 13:30 today with thermal logger.' },
      { timestamp: '16:30', actor: 'Site Supervisor', note: 'Logged following sentinel temperature audit.' },
    ],
  },
  {
    id: 'wo-103',
    number: 'TAFM-WO-4824',
    siteId: 'site-ldn-01',
    siteName: 'Bishopsgate Commercial House',
    title: 'Main Reception Speed Gate #2 Optical Sensor Fault',
    description:
      'Left-hand access control lane failing to close after badge swipe. Security team operating manual override.',
    trade: 'Security & Access Control',
    priority: 'P2_URGENT',
    status: 'AWAITING_ACCESS',
    slaTarget: '24h Urgent',
    slaRemaining: 'Out-of-hours window',
    assignedEngineer: 'Priya Patel (Access Systems)',
    assetTag: 'AST-LDN-SEC02',
    accessNotes: 'Client requested attendance after 19:00 to avoid reception peak.',
    createdAt: '2026-12-16T11:20:00Z',
    updatedAt: '2026-12-17T08:45:00Z',
    timeline: [
      { timestamp: '08:45', actor: 'TAFM Helpdesk', note: 'Awaiting tenant confirmation for 19:30 out-of-hours isolation window.' },
      { timestamp: '11:20', actor: 'Reception Desk', note: 'Fault reported via Client Portal.' },
    ],
  },
  {
    id: 'wo-104',
    number: 'TAFM-WO-4819',
    siteId: 'site-edn-06',
    siteName: 'George Street Chambers',
    title: 'Basement Distribution Board DB-04 Thermal Anomaly',
    description:
      'Annual thermographic survey identified elevated temperature (68°C) on phase L2 breaker feeding 2nd floor lighting.',
    trade: 'Electrical Engineering',
    priority: 'P2_URGENT',
    status: 'AWAITING_APPROVAL',
    slaTarget: '24h Urgent',
    slaRemaining: 'Pending Quote QT-2026-118',
    assignedEngineer: 'Callum Reid (NICEIC QS)',
    assetTag: 'AST-EDN-DB04',
    createdAt: '2026-12-15T14:00:00Z',
    updatedAt: '2026-12-16T17:15:00Z',
    timeline: [
      { timestamp: '17:15', actor: 'TAFM Commercial', note: 'Remedial quote QT-2026-118 (£1,480) issued to client for MCCB replacement.' },
      { timestamp: '14:00', actor: 'C. Reid', note: 'Thermographic anomaly logged during EICR pre-check.' },
    ],
  },
  {
    id: 'wo-105',
    number: 'TAFM-WO-4812',
    siteId: 'site-brs-05',
    siteName: 'Harbourside Innovation Centre',
    title: 'Lab Extract Fan VSD Belt Replacement & Balance',
    description:
      'Scheduled SFG20 vibration check flagged minor belt wear on extract fan EF-03.',
    trade: 'HVAC & Mechanical',
    priority: 'P3_ROUTINE',
    status: 'COMPLETED',
    slaTarget: '5d Routine',
    slaRemaining: 'Closed within SLA',
    assignedEngineer: 'Hannah Osei',
    assetTag: 'AST-BRS-EF03',
    createdAt: '2026-12-12T09:10:00Z',
    updatedAt: '2026-12-15T15:40:00Z',
    timeline: [
      { timestamp: '15:40', actor: 'H. Osei', note: 'New matched belt set fitted, laser aligned, vibration verified at 1.4 mm/s.' },
    ],
  },
  {
    id: 'wo-106',
    number: 'TAFM-WO-4808',
    siteId: 'site-lds-04',
    siteName: 'Aire Valley Distribution Park',
    title: 'Loading Bay Dock Leveller #6 Hydraulic Seal Service',
    description:
      'Routine preventative seal kit replacement and fluid top-up on dock leveller 6.',
    trade: 'Building Fabric & Doors',
    priority: 'P4_PLANNED',
    status: 'COMPLETED',
    slaTarget: '14d Planned',
    slaRemaining: 'Closed within SLA',
    assignedEngineer: 'David Thornton',
    assetTag: 'AST-LDS-DL06',
    createdAt: '2026-12-10T10:00:00Z',
    updatedAt: '2026-12-14T11:25:00Z',
    timeline: [
      { timestamp: '11:25', actor: 'D. Thornton', note: 'Completed and load-tested to 6,000kg.' },
    ],
  },
];

export const INITIAL_COMPLIANCE_ITEMS: PortalComplianceItem[] = [
  {
    id: 'cmp-01',
    siteId: 'site-edn-06',
    siteName: 'George Street Chambers',
    regulation: 'BS 7671 / Electricity at Work',
    title: '5-Year Fixed Wire Electrical Inspection (EICR)',
    category: 'Electrical',
    status: 'OVERDUE',
    nextDueAt: '2026-12-10',
    lastCompletedAt: '2021-12-10',
    certificateRef: 'EICR-EDN-2021-09',
    responsibleParty: 'TAFM Electrical (NICEIC)',
  },
  {
    id: 'cmp-02',
    siteId: 'site-man-03',
    siteName: 'Spinningfields Exchange',
    regulation: 'HSE ACOP L8',
    title: 'Annual Legionella Risk Assessment & Tank Clean',
    category: 'Water Hygiene',
    status: 'DUE_SOON',
    nextDueAt: '2026-12-28',
    lastCompletedAt: '2025-12-28',
    certificateRef: 'L8-MAN-2025-44',
    responsibleParty: 'TAFM Water Hygiene',
  },
  {
    id: 'cmp-03',
    siteId: 'site-bhm-02',
    siteName: 'Colmore Row Operations Hub',
    regulation: 'EU 517/2014 F-Gas',
    title: '6-Monthly F-Gas Leak Inspection (Chillers CH-01/02)',
    category: 'HVAC & F-Gas',
    status: 'DUE_SOON',
    nextDueAt: '2027-01-06',
    lastCompletedAt: '2026-07-06',
    certificateRef: 'FGAS-BHM-2026-12',
    responsibleParty: 'TAFM Refrigeration',
  },
  {
    id: 'cmp-04',
    siteId: 'site-ldn-01',
    siteName: 'Bishopsgate Commercial House',
    regulation: 'BS 5839-1',
    title: 'Quarterly Fire Detection & Alarm System Service',
    category: 'Fire & Life Safety',
    status: 'COMPLIANT',
    nextDueAt: '2027-02-14',
    lastCompletedAt: '2026-11-14',
    certificateRef: 'FA-LDN-2026-Q4',
    responsibleParty: 'TAFM Fire & Security',
  },
  {
    id: 'cmp-05',
    siteId: 'site-ldn-01',
    siteName: 'Bishopsgate Commercial House',
    regulation: 'BS 5266-1',
    title: 'Annual 3-Hour Emergency Lighting Duration Test',
    category: 'Fire & Life Safety',
    status: 'COMPLIANT',
    nextDueAt: '2027-05-20',
    lastCompletedAt: '2026-05-20',
    certificateRef: 'EML-LDN-2026-05',
    responsibleParty: 'TAFM Electrical',
  },
  {
    id: 'cmp-06',
    siteId: 'site-lds-04',
    siteName: 'Aire Valley Distribution Park',
    regulation: 'LOLER 1998',
    title: '6-Monthly Goods Lift & Dock Thorough Examination',
    category: 'Lifting & LOLER',
    status: 'COMPLIANT',
    nextDueAt: '2027-03-01',
    lastCompletedAt: '2026-09-01',
    certificateRef: 'LOLER-LDS-2026-09',
    responsibleParty: 'Zurich / TAFM Escort',
  },
  {
    id: 'cmp-07',
    siteId: 'site-brs-05',
    siteName: 'Harbourside Innovation Centre',
    regulation: 'Gas Safety (I&U) Regs',
    title: 'Annual Commercial Gas Safe CP15 Plant Certificate',
    category: 'Gas & Heating',
    status: 'COMPLIANT',
    nextDueAt: '2027-04-12',
    lastCompletedAt: '2026-04-12',
    certificateRef: 'CP15-BRS-2026-04',
    responsibleParty: 'TAFM Mechanical',
  },
];

export const INITIAL_ASSETS: PortalAsset[] = [
  {
    id: 'ast-01',
    assetTag: 'AST-BHM-CH02',
    qrCode: 'QR-TAFM-BHM-CH02',
    siteId: 'site-bhm-02',
    siteName: 'Colmore Row Operations Hub',
    zoneId: 'zn-bhm-1',
    name: 'Air-Cooled Screw Chiller #2',
    category: 'Chillers',
    sfg20Code: 'SFG20-16-01',
    manufacturer: 'Carrier',
    model: '30XA-0802',
    serialNumber: 'CAR-2021-88412',
    location: 'Roof Plant Deck East',
    condition: 'C - Ageing',
    criticality: 'CRITICAL',
    lifecycleStage: 'REPAIR',
    installYear: 2017,
    installationDate: '2017-04-12',
    warrantyExpiry: '2022-04-12',
    expectedLifecycleYears: 12,
    replacementYear: 2029,
    replacementCostGbp: 68000,
    annualMaintenanceSpendGbp: 7450,
    maintenanceRequirements: 'Quarterly coil clean, semi-annual F-Gas leak check, annual oil/refrigerant analysis.',
    associatedCertificateRef: 'FGAS-BHM-2026-12',
    lastServiceDate: '2026-10-14',
  },
  {
    id: 'ast-02',
    assetTag: 'AST-LDN-AHU01',
    qrCode: 'QR-TAFM-LDN-AHU01',
    siteId: 'site-ldn-01',
    siteName: 'Bishopsgate Commercial House',
    zoneId: 'zn-ldn-1',
    name: 'Main Supply Air Handling Unit AHU-01',
    category: 'HVAC',
    sfg20Code: 'SFG20-05-03',
    manufacturer: 'Daikin',
    model: 'D-AHU Modular P40',
    serialNumber: 'DK-2023-44910',
    location: 'Level 10 Plant Room',
    condition: 'A - Good',
    criticality: 'HIGH',
    lifecycleStage: 'MAINTENANCE',
    installYear: 2023,
    installationDate: '2023-06-15',
    warrantyExpiry: '2028-06-15',
    expectedLifecycleYears: 15,
    replacementYear: 2038,
    replacementCostGbp: 42000,
    annualMaintenanceSpendGbp: 2900,
    maintenanceRequirements: 'Quarterly F7/G4 filter change, belt tensioning, heat-recovery wheel clean.',
    lastServiceDate: '2026-11-22',
  },
  {
    id: 'ast-03',
    assetTag: 'AST-MAN-CAL01',
    qrCode: 'QR-TAFM-MAN-CAL01',
    siteId: 'site-man-03',
    siteName: 'Spinningfields Exchange',
    zoneId: 'zn-man-1',
    name: 'Plate Heat Exchanger & Calorifier',
    category: 'Water Systems',
    sfg20Code: 'SFG20-26-02',
    manufacturer: 'Hamworthy',
    model: 'Powerstock PS500',
    serialNumber: 'HMW-2020-11294',
    location: 'Basement B2 Calorifier Room',
    condition: 'B - Fair',
    criticality: 'HIGH',
    lifecycleStage: 'INSPECTION',
    installYear: 2020,
    installationDate: '2020-02-18',
    warrantyExpiry: '2025-02-18',
    expectedLifecycleYears: 12,
    replacementYear: 2032,
    replacementCostGbp: 18500,
    annualMaintenanceSpendGbp: 2150,
    maintenanceRequirements: 'Monthly ACOP L8 temperature sentinel check, annual pasteurisation & descale.',
    associatedCertificateRef: 'L8-MAN-2025-44',
    lastServiceDate: '2026-09-30',
  },
  {
    id: 'ast-04',
    assetTag: 'AST-EDN-DB04',
    qrCode: 'QR-TAFM-EDN-DB04',
    siteId: 'site-edn-06',
    siteName: 'George Street Chambers',
    zoneId: 'zn-edn-1',
    name: 'Sub-Main Distribution Board DB-04',
    category: 'Electrical Distribution',
    sfg20Code: 'SFG20-12-04',
    manufacturer: 'Schneider Electric',
    model: 'PrismaSeT G 400A',
    serialNumber: 'SCH-2015-77201',
    location: 'Basement Switchroom',
    condition: 'C - Ageing',
    criticality: 'CRITICAL',
    lifecycleStage: 'REPLACEMENT',
    installYear: 2015,
    installationDate: '2015-03-10',
    warrantyExpiry: '2017-03-10',
    expectedLifecycleYears: 13,
    replacementYear: 2028,
    replacementCostGbp: 14500,
    annualMaintenanceSpendGbp: 1850,
    maintenanceRequirements: 'Annual thermographic inspection, busbar torque verification, 5-year EICR.',
    associatedCertificateRef: 'EICR-EDN-2021-09',
    lastServiceDate: '2026-12-15',
  },
  {
    id: 'ast-05',
    assetTag: 'AST-LDS-BLR01',
    qrCode: 'QR-TAFM-LDS-BLR01',
    siteId: 'site-lds-04',
    siteName: 'Aire Valley Distribution Park',
    zoneId: 'zn-lds-1',
    name: 'Condensing Modular Boiler Pair',
    category: 'Boilers',
    sfg20Code: 'SFG20-08-01',
    manufacturer: 'Remeha',
    model: 'Gas 220 Ace 250kW',
    serialNumber: 'REM-2022-50931',
    location: 'Warehouse Energy Centre',
    condition: 'A - Good',
    criticality: 'HIGH',
    lifecycleStage: 'OPERATION',
    installYear: 2022,
    installationDate: '2022-09-04',
    warrantyExpiry: '2027-09-04',
    expectedLifecycleYears: 15,
    replacementYear: 2037,
    replacementCostGbp: 34000,
    annualMaintenanceSpendGbp: 2400,
    maintenanceRequirements: 'Annual Gas Safe CP15 combustion analysis, magnetic dirt separator flush.',
    lastServiceDate: '2026-11-05',
  },
  {
    id: 'ast-06',
    assetTag: 'AST-BRS-EF03',
    qrCode: 'QR-TAFM-BRS-EF03',
    siteId: 'site-brs-05',
    siteName: 'Harbourside Innovation Centre',
    zoneId: 'zn-brs-1',
    name: 'Laboratory Fume Extract Fan EF-03',
    category: 'Pumps',
    sfg20Code: 'SFG20-14-07',
    manufacturer: 'Systemair',
    model: 'KVK Slim 400 EC',
    serialNumber: 'SYS-2021-33019',
    location: 'Roof Risers West',
    condition: 'A - Good',
    criticality: 'HIGH',
    lifecycleStage: 'OPERATION',
    installYear: 2021,
    installationDate: '2021-05-20',
    warrantyExpiry: '2024-05-20',
    expectedLifecycleYears: 12,
    replacementYear: 2033,
    replacementCostGbp: 9800,
    annualMaintenanceSpendGbp: 1120,
    maintenanceRequirements: 'Quarterly vibration & belt check, annual face velocity verification.',
    lastServiceDate: '2026-12-15',
  },
  {
    id: 'ast-07',
    assetTag: 'AST-LDN-SEC02',
    qrCode: 'QR-TAFM-LDN-SEC02',
    siteId: 'site-ldn-01',
    siteName: 'Bishopsgate Commercial House',
    zoneId: 'zn-ldn-2',
    name: 'Main Reception Optical Speed Gate #2',
    category: 'Access Control',
    sfg20Code: 'SFG20-31-02',
    manufacturer: 'Gunnebo',
    model: 'SpeedStile FLs',
    serialNumber: 'GUN-2022-19044',
    location: 'Ground Floor Reception',
    condition: 'B - Fair',
    criticality: 'MEDIUM',
    lifecycleStage: 'REPAIR',
    installYear: 2022,
    installationDate: '2022-01-14',
    warrantyExpiry: '2024-01-14',
    expectedLifecycleYears: 10,
    replacementYear: 2032,
    replacementCostGbp: 11200,
    annualMaintenanceSpendGbp: 960,
    maintenanceRequirements: 'Semi-annual optical sensor calibration & fire-alarm drop-open test.',
    lastServiceDate: '2026-10-02',
  },
  {
    id: 'ast-08',
    assetTag: 'AST-LDN-FA01',
    qrCode: 'QR-TAFM-LDN-FA01',
    siteId: 'site-ldn-01',
    siteName: 'Bishopsgate Commercial House',
    zoneId: 'zn-ldn-2',
    name: 'Addressable Fire Alarm Main Panel',
    category: 'Fire Systems',
    sfg20Code: 'SFG20-18-01',
    manufacturer: 'Advanced',
    model: 'MxPro 5 4-Loop',
    serialNumber: 'ADV-2021-60211',
    location: 'Ground Reception Security',
    condition: 'A - Good',
    criticality: 'CRITICAL',
    lifecycleStage: 'OPERATION',
    installYear: 2021,
    installationDate: '2021-08-09',
    warrantyExpiry: '2024-08-09',
    expectedLifecycleYears: 12,
    replacementYear: 2033,
    replacementCostGbp: 16000,
    annualMaintenanceSpendGbp: 2600,
    maintenanceRequirements: 'Quarterly BS 5839-1 25% device inspection & standby battery load test.',
    associatedCertificateRef: 'FA-LDN-2026-Q4',
    lastServiceDate: '2026-11-14',
  },
];

export const INITIAL_ASSET_SERVICE_HISTORY: AssetServiceRecord[] = [
  { id: 'sh-01', assetId: 'ast-01', date: '2026-12-17', type: 'REACTIVE', engineer: 'Marcus Henderson', summary: 'Investigating high head pressure E4 on condenser fan #3; quote QT-2026-121 raised.', costGbp: 420, conditionAfter: 'C' },
  { id: 'sh-02', assetId: 'ast-01', date: '2026-10-14', type: 'PPM', engineer: 'Marcus Henderson', summary: 'Quarterly condenser clean and refrigerant subcooling check.', costGbp: 680, conditionAfter: 'C' },
  { id: 'sh-03', assetId: 'ast-01', date: '2026-07-06', type: 'INSPECTION', engineer: 'TAFM F-Gas Team', summary: 'Semi-annual EU 517/2014 F-Gas leak check passed — zero leaks detected.', costGbp: 390, conditionAfter: 'B' },
  { id: 'sh-04', assetId: 'ast-02', date: '2026-11-22', type: 'PPM', engineer: 'Liam Patel', summary: 'Replaced F7 bag filters, checked inverter drive harmonics.', costGbp: 740, conditionAfter: 'A' },
  { id: 'sh-05', assetId: 'ast-04', date: '2026-12-15', type: 'INSPECTION', engineer: 'Callum Reid', summary: 'Thermographic survey flagged 68°C hotspot on L2 250A MCCB; quote QT-2026-118 issued.', costGbp: 350, conditionAfter: 'C' },
  { id: 'sh-06', assetId: 'ast-06', date: '2026-12-15', type: 'PPM', engineer: 'Hannah Osei', summary: 'VSD belt replacement & laser alignment; vibration 1.4 mm/s.', costGbp: 480, conditionAfter: 'A' },
];

export const INITIAL_QUOTES: PortalQuote[] = [
  {
    id: 'qt-01',
    quoteNumber: 'QT-2026-118',
    siteId: 'site-edn-06',
    siteName: 'George Street Chambers',
    title: 'Replace Overheating L2 MCCB & Busbar Re-torque on DB-04',
    scopeSummary:
      'Out-of-hours LV isolation, supply and fit Schneider 250A MCCB, clean and re-torque busbar terminations, and issue updated thermal clearance report.',
    trade: 'Electrical Engineering',
    amountGbp: 1480,
    status: 'PENDING_APPROVAL',
    issuedAt: '2026-12-16',
    validUntil: '2027-01-15',
    linkedWorkOrder: 'TAFM-WO-4819',
  },
  {
    id: 'qt-02',
    quoteNumber: 'QT-2026-121',
    siteId: 'site-bhm-02',
    siteName: 'Colmore Row Operations Hub',
    title: 'Pre-emptive Condenser Fan Motor Kit (Chiller CH-02)',
    scopeSummary:
      'Replace failing condenser fan motor #3 plus spare VFD contactor to restore N+1 cooling resilience for 4th floor server suite.',
    trade: 'HVAC & Refrigeration',
    amountGbp: 2650,
    status: 'PENDING_APPROVAL',
    issuedAt: '2026-12-17',
    validUntil: '2027-01-10',
    linkedWorkOrder: 'TAFM-WO-4829',
  },
  {
    id: 'qt-03',
    quoteNumber: 'QT-2026-109',
    siteId: 'site-ldn-01',
    siteName: 'Bishopsgate Commercial House',
    title: 'Annual Roof Gutter & Drone Thermographic Survey',
    scopeSummary:
      'CAA-certified drone orthomosaic and thermal envelope inspection of main roof membrane and plant plinths.',
    trade: 'Drone & Fabric Surveys',
    amountGbp: 1150,
    status: 'APPROVED',
    issuedAt: '2026-12-04',
    validUntil: '2027-01-04',
  },
];
