export interface MaintenanceTaskDef {
  id: string;
  task: string;
  frequency: 'Monthly' | 'Quarterly' | 'Semi-Annual' | 'Annual' | '2-Yearly' | '5-Yearly';
  basis: 'Statutory' | 'SFG20' | 'Best Practice';
  reference: string;
}

export interface Sfg20AssetDef {
  id: string;
  name: string;
  category: 'HVAC' | 'Electrical' | 'Gas & Heating' | 'Water Hygiene' | 'Fire & Life Safety' | 'Fabric & Access';
  keywords: string[];
  typicalLifespanYears: number;
  replacementCostLow: number;
  replacementCostHigh: number;
  tasks: MaintenanceTaskDef[];
}

export const SFG20_ASSETS: Sfg20AssetDef[] = [
  {
    id: 'hvac-vrf',
    name: 'VRF / VRV Air Conditioning System',
    category: 'HVAC',
    keywords: ['vrf', 'vrv', 'daikin', 'mitsubishi', 'air conditioning', 'condenser', 'r410a', 'r32'],
    typicalLifespanYears: 15,
    replacementCostLow: 18000,
    replacementCostHigh: 45000,
    tasks: [
      { id: 'vrf-1', task: 'Filter, coil & condensate drain clean', frequency: 'Quarterly', basis: 'SFG20', reference: 'SFG20 05-01' },
      { id: 'vrf-2', task: 'F-Gas refrigerant leak check & log update', frequency: 'Annual', basis: 'Statutory', reference: 'EU/UK F-Gas Regs' },
      { id: 'vrf-3', task: 'TM44 air conditioning energy inspection', frequency: '5-Yearly', basis: 'Statutory', reference: 'EPB Regs (TM44)' },
    ],
  },
  {
    id: 'hvac-ahu',
    name: 'Air Handling Unit (AHU) & Ductwork',
    category: 'HVAC',
    keywords: ['ahu', 'air handling', 'ventilation', 'ductwork', 'supply fan', 'extract'],
    typicalLifespanYears: 20,
    replacementCostLow: 22000,
    replacementCostHigh: 65000,
    tasks: [
      { id: 'ahu-1', task: 'Panel/bag filter inspection & belt tension check', frequency: 'Quarterly', basis: 'SFG20', reference: 'SFG20 05-04' },
      { id: 'ahu-2', task: 'Ductwork hygiene & fire damper drop test', frequency: 'Annual', basis: 'SFG20', reference: 'BESA DW144 / BS 9999' },
    ],
  },
  {
    id: 'hvac-chiller',
    name: 'Commercial Packaged Chiller',
    category: 'HVAC',
    keywords: ['chiller', 'chilled water', 'glycol', 'compressor', 'evaporator'],
    typicalLifespanYears: 18,
    replacementCostLow: 35000,
    replacementCostHigh: 120000,
    tasks: [
      { id: 'chl-1', task: 'Operating pressures, oil level & glycol check', frequency: 'Quarterly', basis: 'SFG20', reference: 'SFG20 09-01' },
      { id: 'chl-2', task: 'F-Gas leak inspection & condenser coil clean', frequency: 'Annual', basis: 'Statutory', reference: 'UK F-Gas Regs' },
    ],
  },
  {
    id: 'elec-lv-db',
    name: 'HV / LV Switchgear & Distribution Boards',
    category: 'Electrical',
    keywords: ['switchgear', 'distribution board', 'eicr', '415v', 'three phase', 'mccb', 'busbar', 'panel'],
    typicalLifespanYears: 30,
    replacementCostLow: 12000,
    replacementCostHigh: 55000,
    tasks: [
      { id: 'db-1', task: 'Thermographic thermal imaging survey', frequency: 'Annual', basis: 'Best Practice', reference: 'IET Guidance' },
      { id: 'db-2', task: 'Fixed-wire periodic inspection (EICR)', frequency: '5-Yearly', basis: 'Statutory', reference: 'EAWR 1989 / BS 7671' },
    ],
  },
  {
    id: 'elec-em-light',
    name: 'Emergency Lighting System',
    category: 'Electrical',
    keywords: ['emergency lighting', 'exit sign', 'luminaire', 'battery', 'bs 5266'],
    typicalLifespanYears: 12,
    replacementCostLow: 4000,
    replacementCostHigh: 18000,
    tasks: [
      { id: 'em-1', task: 'Monthly brief functional flick test', frequency: 'Monthly', basis: 'Statutory', reference: 'BS 5266-1' },
      { id: 'em-2', task: 'Annual 3-hour full discharge duration test', frequency: 'Annual', basis: 'Statutory', reference: 'BS 5266-1' },
    ],
  },
  {
    id: 'gas-boiler',
    name: 'Commercial Gas Boiler Plant',
    category: 'Gas & Heating',
    keywords: ['boiler', 'gas', 'burner', 'flue', 'calorifier', 'heating', 'kw', 'cp42'],
    typicalLifespanYears: 15,
    replacementCostLow: 14000,
    replacementCostHigh: 48000,
    tasks: [
      { id: 'gas-1', task: 'Combustion, flue & safety interlock check', frequency: 'Annual', basis: 'Statutory', reference: 'GSIUR 1998 (CP42)' },
      { id: 'gas-2', task: 'Pressurisation unit & expansion vessel check', frequency: 'Semi-Annual', basis: 'SFG20', reference: 'SFG20 06-02' },
    ],
  },
  {
    id: 'water-booster',
    name: 'Potable Water Booster & Storage Tank',
    category: 'Water Hygiene',
    keywords: ['water', 'booster', 'pump', 'tank', 'legionella', 'calorifier', 'tmv'],
    typicalLifespanYears: 18,
    replacementCostLow: 8500,
    replacementCostHigh: 28000,
    tasks: [
      { id: 'wat-1', task: 'Sentinel tap temperature & flushing log', frequency: 'Monthly', basis: 'Statutory', reference: 'HSE ACOP L8' },
      { id: 'wat-2', task: 'Cold water tank inspection & TMV3 fail-safe', frequency: 'Annual', basis: 'Statutory', reference: 'HSG274 Part 2' },
      { id: 'wat-3', task: 'Legionella Risk Assessment review', frequency: '2-Yearly', basis: 'Statutory', reference: 'HSE ACOP L8' },
    ],
  },
  {
    id: 'fire-alarm',
    name: 'Fire Detection & Alarm System',
    category: 'Fire & Life Safety',
    keywords: ['fire alarm', 'smoke detector', 'panel', 'bs 5839', 'call point', 'sounder'],
    typicalLifespanYears: 15,
    replacementCostLow: 7000,
    replacementCostHigh: 32000,
    tasks: [
      { id: 'fa-1', task: 'Detector, call-point & cause-and-effect test', frequency: 'Semi-Annual', basis: 'Statutory', reference: 'BS 5839-1' },
      { id: 'fa-2', task: 'Fire Risk Assessment (FRA) annual review', frequency: 'Annual', basis: 'Statutory', reference: 'RRO 2005' },
    ],
  },
  {
    id: 'fabric-roof',
    name: 'Commercial Roof, Gutters & Envelope',
    category: 'Fabric & Access',
    keywords: ['roof', 'gutter', 'cladding', 'facade', 'glazing', 'mansafe', 'eyebolt'],
    typicalLifespanYears: 25,
    replacementCostLow: 25000,
    replacementCostHigh: 140000,
    tasks: [
      { id: 'fab-1', task: 'Gutter clearance & rainwater outlet check', frequency: 'Semi-Annual', basis: 'Best Practice', reference: 'SFG20 Fabric' },
      { id: 'fab-2', task: 'Mansafe & fall-arrest eyebolt LOLER test', frequency: 'Annual', basis: 'Statutory', reference: 'BS EN 795 / WAHR' },
    ],
  },
];

export interface ComplianceRegimeDef {
  id: string;
  name: string;
  legislation: string;
  interval: string;
  summary: string;
  monthOffsets: number[]; // 1..12
}

export const STATUTORY_REGIMES: ComplianceRegimeDef[] = [
  {
    id: 'fra',
    name: 'Fire Risk Assessment (FRA)',
    legislation: 'Regulatory Reform (Fire Safety) Order 2005',
    interval: 'Annual review',
    summary: 'Suitable and sufficient fire risk assessment with documented action tracker.',
    monthOffsets: [1],
  },
  {
    id: 'eicr',
    name: 'Fixed Wire Testing (EICR)',
    legislation: 'Electricity at Work Regulations 1989 / BS 7671',
    interval: 'Every 5 years (3 years industrial)',
    summary: 'Periodic electrical installation condition report covering distribution boards and circuits.',
    monthOffsets: [3],
  },
  {
    id: 'em-lighting',
    name: 'Emergency Lighting Testing',
    legislation: 'BS 5266-1 / RRO 2005',
    interval: 'Monthly flick + Annual 3-hour duration',
    summary: 'Escape route luminaire verification and battery discharge certification.',
    monthOffsets: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  },
  {
    id: 'fire-alarm',
    name: 'Fire Detection & Alarm Servicing',
    legislation: 'BS 5839-1',
    interval: 'Every 6 months',
    summary: 'Detector testing, battery load checks, and access-control/HVAC interface verification.',
    monthOffsets: [2, 8],
  },
  {
    id: 'gas-safety',
    name: 'Commercial Gas Safety',
    legislation: 'Gas Safety (Installation & Use) Regulations 1998',
    interval: 'Annual (CP42 / CP15)',
    summary: 'Non-domestic boiler, heater, and kitchen interlock inspection by Gas Safe engineers.',
    monthOffsets: [9],
  },
  {
    id: 'legionella',
    name: 'Water Hygiene & Legionella',
    legislation: 'HSE ACOP L8 & HSG274',
    interval: 'Monthly monitoring + Annual tank check',
    summary: 'Written scheme of control, sentinel tap temperatures, and UKAS sampling.',
    monthOffsets: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  },
  {
    id: 'fgas',
    name: 'F-Gas Refrigerant Leak Checks',
    legislation: 'UK F-Gas Regulations',
    interval: 'Annual (or 6-monthly >= 50t CO2e)',
    summary: 'Mandatory refrigerant circuit leak testing by REFCOM / F-Gas certified engineers.',
    monthOffsets: [4],
  },
  {
    id: 'tm44',
    name: 'TM44 Air Conditioning Inspection',
    legislation: 'Energy Performance of Buildings Regs',
    interval: 'Every 5 years (>12 kW)',
    summary: 'Statutory energy efficiency appraisal of commercial cooling systems.',
    monthOffsets: [5],
  },
  {
    id: 'loler',
    name: 'LOLER Lifting & Fall-Arrest',
    legislation: 'LOLER 1998 / Work at Height Regs 2005',
    interval: '6-monthly (passenger) / Annual (anchors)',
    summary: 'Thorough examination of lifts, dock levellers, BMUs, and mansafe eyebolts.',
    monthOffsets: [6, 12],
  },
  {
    id: 'asbestos',
    name: 'Asbestos Management Re-inspection',
    legislation: 'Control of Asbestos Regulations 2012',
    interval: 'Annual register review',
    summary: 'Duty to manage asbestos-containing materials in pre-2000 commercial buildings.',
    monthOffsets: [10],
  },
];
