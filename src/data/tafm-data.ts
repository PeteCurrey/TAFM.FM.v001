export const TAFM_BRAND = {
  name: 'TAFM',
  legalName: 'Total Assured Facilities Management',
  tagline: 'Facilities managed. Standards delivered.',
  secondaryTagline: 'Better managed. Better delivered.',
  description:
    'Total Assured Facilities Management (TAFM) delivers integrated hard and soft facilities management, mechanical and electrical engineering, planned preventative maintenance, and statutory compliance across UK commercial estates.',
  phone: {
    display: '020 4617 0228',
    href: 'tel:02046170228',
  },
  emails: {
    enquiries: 'enquiries@tafm.co.uk',
    helpdesk: 'helpdesk@tafm.co.uk',
    careers: 'careers@tafm.co.uk',
  },
  coverageNote: 'National coverage, delivered through regional operations.',
} as const;

export interface ServicePillar {
  slug: string;
  title: string;
  shortTitle: string;
  category: 'Integrated' | 'Hard FM' | 'Soft FM' | 'Specialist' | 'Operations';
  summary: string;
  description: string;
  features: string[];
  image: string;
}

export const SERVICE_PILLARS: ServicePillar[] = [
  {
    slug: 'integrated-fm',
    title: 'Integrated Facilities Management',
    shortTitle: 'Integrated FM',
    category: 'Integrated',
    summary: 'An accountable, single-contract FM programme.',
    description:
      'Hard and soft building services coordinated by one provider, so planned maintenance, statutory testing, and reactive response never compete for the same access window.',
    features: [
      'Named account manager and defined escalation route',
      'Single 52-week statutory compliance calendar',
      'Consolidated monthly CAFM reporting and budgeting',
    ],
    image: '/images/tafm-hero-building-hd.webp',
  },
  {
    slug: 'technical-hard-fm',
    title: 'Technical & Hard FM',
    shortTitle: 'Technical & Hard FM',
    category: 'Hard FM',
    summary: 'Qualified engineering and building systems care.',
    description:
      'Power distribution, switchgear, HVAC, commercial boilers, plumbing, and fixed-wire testing delivered by qualified engineers with evidence recorded against every asset.',
    features: [
      'Mechanical and electrical engineering (HV/LV)',
      'SFG20-aligned Planned Preventative Maintenance',
      'Fixed-wire inspection (EICR) and thermal imaging',
    ],
    image: '/images/tafm-plant-engineering.jpg',
  },
  {
    slug: 'soft-facilities-management',
    title: 'Soft Facilities Management',
    shortTitle: 'Soft FM',
    category: 'Soft FM',
    summary: 'Consistent workplace environments, every day.',
    description:
      'Daily commercial cleaning, daytime janitorial care, washroom hygiene, grounds maintenance, and industrial shutdown cleans aligned to your operating hours.',
    features: [
      'Vetted, COSHH-compliant site cleaning teams',
      'Confined space and high-level industrial cleans',
      'Waste management and washroom servicing',
    ],
    image: '/images/tafm-atrium-corridor.jpg',
  },
  {
    slug: 'specialist-services',
    title: 'Specialist Services',
    shortTitle: 'Specialist Services',
    category: 'Specialist',
    summary: 'Security, statutory compliance, and specialist access.',
    description:
      'Access control, CCTV, fire-alarm interface testing, IRATA rope access, BMU cradle operations, and contract crane lifts for rooftop plant replacement.',
    features: [
      'Access control, door entry, and CCTV systems',
      'IRATA rope access and BMU high-level engineering',
      'BS 7121 contract crane lifts and plant replacement',
    ],
    image: '/images/tafm-facade-detail.jpg',
  },
  {
    slug: 'outsourced-operations',
    title: 'Outsourced Operations',
    shortTitle: 'Outsourced Ops',
    category: 'Operations',
    summary: 'Structured operational cover across every site.',
    description:
      'Centralised service desk ticketing, CAFM asset tracking, digital compliance archiving, and out-of-hours reactive engineering dispatched by site priority band.',
    features: [
      'TAFM CAFM asset register and barcoded tagging',
      'Digital compliance certificates and job history',
      'Priority-banded reactive attendance across the UK',
    ],
    image: '/images/tafm-fleet-van-hd.webp',
  },
];

export interface Accreditation {
  id: string;
  claim: string;
  category: string;
  approvedWording: string;
}

export const VERIFIED_ACCREDITATIONS: Accreditation[] = [
  {
    id: 'ACCRED_GAS_SAFE',
    claim: 'Gas Safe Registered',
    category: 'Gas & Heating',
    approvedWording: 'Delivered exclusively by Gas Safe registered engineering contractors.',
  },
  {
    id: 'ACCRED_NICEIC',
    claim: 'NICEIC Approved',
    category: 'Electrical',
    approvedWording: 'Executed by NICEIC approved electrical engineering contractors.',
  },
  {
    id: 'ACCRED_SAFECONTRACTOR',
    claim: 'SafeContractor / SSIP',
    category: 'Health & Safety',
    approvedWording: 'SSIP and SafeContractor pre-qualified supply chain partners.',
  },
  {
    id: 'ACCRED_CHAS',
    claim: 'CHAS Accredited',
    category: 'Supply Chain',
    approvedWording: 'CHAS compliant specialist trade contractors across all disciplines.',
  },
  {
    id: 'ACCRED_BESA',
    claim: 'BESA Standards',
    category: 'Ventilation',
    approvedWording: 'Ventilation hygiene and fire damper testing aligned with BESA DW144 and DW145.',
  },
  {
    id: 'ACCRED_FGAS_REFCOM',
    claim: 'F-Gas / REFCOM',
    category: 'Refrigeration',
    approvedWording: 'Refrigeration and AC works handled by certified F-Gas and REFCOM engineers.',
  },
  {
    id: 'ACCRED_ISO_9001',
    claim: 'ISO 9001 Aligned',
    category: 'Quality',
    approvedWording: 'Quality assurance and contractor compliance managed under an ISO 9001 aligned framework.',
  },
];

export interface SectorItem {
  id: string;
  title: string;
  category: string;
  description: string;
  isPrimary?: boolean;
}

export const SECTORS: SectorItem[] = [
  {
    id: 'industrial',
    title: 'Manufacturing & Industrial',
    category: 'Industrial',
    description:
      'Heavy mechanical systems, high-voltage distribution, compressed air, LEV testing, and continuous plant uptime for high-output sites.',
    isPrimary: true,
  },
  {
    id: 'commercial',
    title: 'Corporate Offices & Workplaces',
    category: 'Commercial',
    description:
      'Statutory compliance, HVAC efficiency, access control, and workplace engineering for single and multi-tenant headquarters.',
    isPrimary: true,
  },
  {
    id: 'retail',
    title: 'Retail Parks & Shopping Centres',
    category: 'Retail & Mixed-Use',
    description:
      'High-footfall asset reliability, life safety systems, tenant interface, and out-of-hours heavy engineering delivery.',
    isPrimary: true,
  },
  {
    id: 'logistics',
    title: 'Logistics, Fulfilment & Distribution',
    category: 'Supply Chain',
    description:
      'Dock levellers, high-bay lighting, rapid-roll doors, sprinkler networks, and contracted reactive cover for critical freight hubs.',
    isPrimary: true,
  },
  {
    id: 'healthcare',
    title: 'Healthcare & Clinical Estates',
    category: 'Healthcare',
    description:
      'HTM-compliant water hygiene, backup power generation, medical gas infrastructure, and strict environmental controls.',
  },
  {
    id: 'education',
    title: 'Education, Universities & Schools',
    category: 'Education',
    description:
      'DBS-checked engineering teams, term-time maintenance schedules, and holiday major-works turnaround windows.',
  },
  {
    id: 'life-sciences',
    title: 'Life Sciences & Laboratories',
    category: 'Life Sciences',
    description:
      'Cleanroom air handling, validated temperature mapping, fume extraction, and uninterrupted power systems.',
  },
  {
    id: 'data-centres',
    title: 'Data Centres & Critical Infrastructure',
    category: 'Technology',
    description:
      'Redundancy verification, precision cooling, UPS load testing, and priority emergency engineering response.',
  },
  {
    id: 'automotive',
    title: 'Automotive Showrooms & Dealerships',
    category: 'Automotive',
    description:
      'Architectural lighting, workshop extraction, compressor lines, hospitality areas, and EV charging upkeep.',
  },
  {
    id: 'transport',
    title: 'Transport Hubs & Rail Infrastructure',
    category: 'Infrastructure',
    description:
      'Public-concourse MEP systems, platform lighting, life safety auditing, and possession-window project engineering.',
  },
  {
    id: 'public-sector',
    title: 'Local Authority & Public Sector',
    category: 'Public Sector',
    description:
      'Framework-compliant asset management, decarbonisation planning, social value delivery, and statutory compliance.',
  },
  {
    id: 'forecourts',
    title: 'Service Stations & Forecourts',
    category: 'Forecourt & Retail',
    description:
      'Forecourt lighting, canopy maintenance, EV charging infrastructure, washrooms, and roadside retail support.',
  },
  {
    id: 'hospitality',
    title: 'Hospitality & Commercial Leisure',
    category: 'Hospitality',
    description:
      'Gas safety certification, refrigeration, grease management, drainage, and emergency response protecting trading hours.',
  },
];

export interface EstateProfile {
  id: string;
  name: string;
  badge: string;
  operationalReality: string;
  maintenanceReality: string;
  priorities: string[];
}

export const ESTATE_PROFILES: EstateProfile[] = [
  {
    id: 'offices',
    name: 'Commercial Offices & Corporate HQ',
    badge: 'Multi-Tenant & Occupied',
    operationalReality:
      'High occupancy density, managing agent scrutiny, tenant service level expectations, and leasehold service charge transparency.',
    maintenanceReality:
      'Disruptive plant overhauls, HVAC filter changes, and fixed-wire testing must occur outside standard 08:00 to 18:00 occupancy windows.',
    priorities: [
      'HVAC comfort and indoor air quality monitoring',
      'Fixed-wire periodic inspection (EICR) and emergency lighting',
      'Common parts fabric maintenance and washroom services',
      'Access control and fire alarm interface testing',
    ],
  },
  {
    id: 'industrial',
    name: 'Industrial & Manufacturing Plants',
    badge: 'Process & Production Critical',
    operationalReality:
      'Continuous production lines, high-voltage substations, process mechanical equipment, and strict statutory HSE compliance.',
    maintenanceReality:
      'Maintenance schedules are dictated by factory production shifts, planned shutdowns, and changeover windows.',
    priorities: [
      'High-voltage switchgear and 3-phase distribution servicing',
      'LEV thorough examination and industrial extraction',
      'Factory shutdown deep cleaning and decontamination',
      'Process heating, boiler plant, and compressed air lines',
    ],
  },
  {
    id: 'logistics',
    name: 'Logistics & Distribution Hubs',
    badge: 'High-Throughput Freight',
    operationalReality:
      'Round-the-clock vehicle movement, high-volume loading docks, multi-acre yards, and time-sensitive freight turnaround.',
    maintenanceReality:
      'A single dock leveller or roller shutter motor failure halts loading bays, creating immediate logistics bottlenecks.',
    priorities: [
      'Hydraulic dock levellers and fast-action industrial doors',
      'High-bay LED lighting and external yard floodlighting',
      'Roof rainwater drainage and perimeter security barriers',
      '3-phase EV and heavy vehicle charging maintenance',
    ],
  },
  {
    id: 'retail',
    name: 'Retail Parks & Shopping Centres',
    badge: 'Public Realm & High Footfall',
    operationalReality:
      'Public footfall safety, high visual presentation standards, complex landlord and tenant boundaries, and 7-day trading.',
    maintenanceReality:
      'Heavy plant maintenance, facade washing, and noisy reactive repairs must conclude before store opening hours.',
    priorities: [
      'Public realm life safety and emergency egress testing',
      'Retail unit HVAC, chiller, and climate maintenance',
      'Car park surface care, drainage, and external lighting',
      'Rapid response glazing, access, and shutter triage',
    ],
  },
  {
    id: 'education',
    name: 'Education & University Campuses',
    badge: 'Multi-Building Estates',
    operationalReality:
      'Dispersed multi-building estates, student safeguarding protocols, intense term-time usage, and strict statutory safety.',
    maintenanceReality:
      'Invasive statutory inspections, plant overhauls, and structural repairs compress into tight vacation turnaround windows.',
    priorities: [
      'Statutory compliance registers (Legionella, Gas, EICR, Fire)',
      'Classroom and lecture hall ventilation servicing',
      'Vacation turnaround fabric repair and deep sanitation',
      'Building management system (BMS) scheduling and energy tuning',
    ],
  },
];

export interface RegionalNode {
  id: string;
  region: string;
  focus: string;
  x: number; // SVG viewBox 0..400
  y: number; // SVG viewBox 0..520
}

export const UK_REGIONAL_NODES: RegionalNode[] = [
  {
    id: 'scotland',
    region: 'Scotland & Edinburgh',
    focus: 'Commercial offices, public estates, and winter plant resilience.',
    x: 185,
    y: 133,
  },
  {
    id: 'north-east',
    region: 'North East & Newcastle',
    focus: 'Industrial process sites, coastal fabric care, and energy plant.',
    x: 225,
    y: 175,
  },
  {
    id: 'north-west',
    region: 'North West & Manchester',
    focus: 'Multi-let city portfolios, logistics corridors, and heritage fabric.',
    x: 209,
    y: 240,
  },
  {
    id: 'yorkshire',
    region: 'Yorkshire & Leeds',
    focus: 'Manufacturing facilities, distribution hubs, and civic buildings.',
    x: 226,
    y: 226,
  },
  {
    id: 'midlands',
    region: 'Midlands & Birmingham',
    focus: 'National freight hubs, automotive plants, and commercial headquarters.',
    x: 218,
    y: 283,
  },
  {
    id: 'east',
    region: 'East Anglia & Cambridge',
    focus: 'Life sciences laboratories, cleanrooms, and campus estates.',
    x: 268,
    y: 295,
  },
  {
    id: 'wales',
    region: 'Wales & Cardiff',
    focus: 'Public sector frameworks, healthcare estates, and retail parks.',
    x: 186,
    y: 327,
  },
  {
    id: 'london',
    region: 'London & South East',
    focus: 'High-density corporate towers, out-of-hours M&E, and critical plant.',
    x: 262,
    y: 326,
  },
  {
    id: 'south-west',
    region: 'South West & Bristol',
    focus: 'Aerospace, defence, commercial campuses, and regional retail.',
    x: 200,
    y: 328,
  },
];

export const APPROACH_PILLARS = [
  {
    number: '01',
    title: 'Performance Driven',
    summary: 'Measurable results for your business.',
    detail:
      'Every contract is governed by clear priority bands, asset-level job records, and statutory completion tracking inside the TAFM CAFM Portal.',
  },
  {
    number: '02',
    title: 'Partnership Focused',
    summary: 'A collaborative approach to service delivery.',
    detail:
      'A named account manager and a defined escalation route mean your estate team always knows who owns the issue and when it will be resolved.',
  },
  {
    number: '03',
    title: 'Built on Trust',
    summary: 'Long-term relationships built on reliability.',
    detail:
      'We start with a physical asset condition survey before pricing, so maintenance schedules match what is actually installed on site.',
  },
];

export const HOME_FAQS = [
  {
    question: 'What does a commercial facilities management contract include?',
    answer:
      'TAFM holds the full building services scope under one contract. This typically integrates Hard FM (mechanical and electrical engineering, HVAC, boiler servicing, statutory fixed-wire testing, fire systems), Planned Preventative Maintenance (SFG20-aligned PPM schedules), Soft FM (commercial and industrial cleaning, security, grounds maintenance), and out-of-hours reactive fault attendance.',
  },
  {
    question: 'What is the operational difference between Hard FM and Soft FM?',
    answer:
      'Hard FM covers the physical, technical, and safety-critical infrastructure of a building that cannot be removed, including HV/LV distribution boards, chillers, air handling units, plumbing, gas, fire alarms, and building fabric. Soft FM covers workplace services such as contract office cleaning, specialist decontamination, security guarding, waste management, and grounds care. TAFM coordinates both so maintenance access and daily operations never conflict.',
  },
  {
    question: 'How does TAFM formulate a Planned Preventative Maintenance (PPM) programme?',
    answer:
      'Every PPM contract begins with an on-site asset condition audit. We barcode-tag physical equipment, register make, model, and serial numbers into the TAFM CAFM Portal, and map every maintainable asset against SFG20 task definitions and statutory compliance intervals. This produces a 52-week maintenance calendar built on real site evidence.',
  },
  {
    question: 'Can TAFM manage multi-site commercial portfolios across different UK regions?',
    answer:
      'Yes. We support corporate portfolios, logistics hubs, retail parks, and property managing agents across the UK. Service delivery is coordinated centrally through our operations desk with mobile engineering teams deployed regionally, providing single-point accountability and unified monthly CAFM compliance reporting across all sites.',
  },
  {
    question: 'How is statutory maintenance tracked and audited?',
    answer:
      'All statutory maintenance, including periodic fixed-wire inspection (EICR), emergency lighting duration tests, TM44 air conditioning energy inspections, F-Gas leak logs, commercial gas safety, and Legionella water hygiene sampling, is digitally archived in the TAFM CAFM Portal with certificates, job sheets, and photo evidence ready for landlord or insurer auditing.',
  },
  {
    question: 'What happens during facilities management contract mobilisation?',
    answer:
      'Mobilisation begins immediately upon appointment with a structured 30-to-90-day transition programme. This covers a comprehensive asset condition survey, health and safety risk assessments, TUPE consultations where relevant, digital CAFM asset onboarding, PPM schedule formulation, and a coordinated handover with outgoing contractors so no compliance certificates lapse in the gap.',
  },
  {
    question: 'How do planned maintenance and reactive attendance work together?',
    answer:
      'Effective PPM directly reduces unexpected asset breakdowns by identifying worn components during routine servicing. When urgent plant failures or building fabric emergencies occur, our operations desk dispatches reactive engineers based on agreed site priority bands and criticality SLAs, with direct access to your site CAFM asset history.',
  },
  {
    question: 'How do we transition our estate to TAFM from an existing provider?',
    answer:
      'Transitioning to TAFM follows a structured onboarding framework. We review your existing asset registers and compliance certificates, identify any historic compliance gaps or outstanding remedial works, establish clear communication protocols with your facilities team, and take full operational ownership from Day 1.',
  },
];
