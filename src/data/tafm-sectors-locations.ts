export interface SectorDetail {
  slug: string;
  title: string;
  category: string;
  headline: string;
  intro: string;
  operatingReality: string;
  priorities: string[];
}

export const SECTOR_DETAILS: Record<string, SectorDetail> = {
  'industrial-facilities-management': {
    slug: 'industrial-facilities-management',
    title: 'Industrial & Manufacturing Facilities Management',
    category: 'Industrial',
    headline: 'Continuous plant uptime for high-output manufacturing sites.',
    intro:
      'TAFM coordinates high-voltage electrical distribution, compressed air, LEV extraction, and shutdown cleaning around your production shifts.',
    operatingReality:
      'Unplanned plant downtime halts manufacturing lines. TAFM schedules invasive testing during planned changeover and shutdown windows.',
    priorities: [
      'High-voltage switchgear servicing and thermal imaging',
      'Local Exhaust Ventilation (LEV) statutory examination',
      'Factory shutdown deep cleaning and decontamination',
      'Process boiler plant, chillers, and compressed air systems',
    ],
  },
  'logistics-facilities-management': {
    slug: 'logistics-facilities-management',
    title: 'Logistics & Distribution Facilities Management',
    category: 'Supply Chain',
    headline: 'Keeping loading bays, shutters, and yards operational.',
    intro:
      'From hydraulic dock levellers and rapid-roll doors to high-bay LED lighting and yard drainage, TAFM protects freight turnaround.',
    operatingReality:
      'A single failed dock leveller or roller shutter creates immediate supply chain bottlenecks.',
    priorities: [
      'Hydraulic dock levellers and fast-action industrial doors',
      'High-bay warehouse lighting and external yard floodlights',
      'Roof rainwater drainage, gutters, and perimeter barriers',
      '3-phase EV and commercial fleet charging maintenance',
    ],
  },
  'warehouse-facilities-management': {
    slug: 'warehouse-facilities-management',
    title: 'Warehousing Facilities Management',
    category: 'Supply Chain',
    headline: 'Large-format storage and fulfilment estates maintained at scale.',
    intro:
      'TAFM manages statutory compliance, sprinkler interfaces, heating, and external fabric across regional and national warehousing estates.',
    operatingReality:
      'Continuous shift patterns require planned maintenance scheduled around peak dispatch windows.',
    priorities: [
      'Destratification fans, radiant heaters, and warehouse HVAC',
      'Sprinkler pump houses, fire alarms, and emergency lighting',
      'High-level racking dust removal and floor scrubbing',
      'Drone roof surveys across expansive metal-clad roofs',
    ],
  },
  'construction-facilities-management': {
    slug: 'construction-facilities-management',
    title: 'Construction & Major Developments',
    category: 'Capital Works',
    headline: 'Site utility infrastructure, security, and handover readiness.',
    intro:
      'TAFM supports main contractors and developers with temporary site power, welfare cleaning, perimeter security, and pre-handover commissioning.',
    operatingReality:
      'Phased handovers require clean compliance registers and asset tagging ready for incoming managing agents.',
    priorities: [
      'Site accommodation power and temporary utility upkeep',
      'Perimeter security, CCTV, and access control',
      'Builders cleans and sparkle cleans prior to practical completion',
      'Digital CAFM asset onboarding for Day 1 operations',
    ],
  },
  'commercial-facilities-management': {
    slug: 'commercial-facilities-management',
    title: 'Commercial Offices & Workplaces',
    category: 'Commercial',
    headline: 'Single and multi-tenant corporate estates managed with clarity.',
    intro:
      'TAFM supports landlords, managing agents, and corporate occupiers with HVAC comfort, statutory testing, cleaning, and front-of-house standards.',
    operatingReality:
      'Disruptive plant overhauls and fixed-wire testing must happen outside 08:00 to 18:00 occupancy hours with transparent service-charge records.',
    priorities: [
      'HVAC comfort, indoor air quality, and chiller maintenance',
      'Fixed-wire testing (EICR) and emergency lighting certification',
      'Daily office cleaning, washrooms, and common-parts fabric care',
      'Access control and fire-alarm interface verification',
    ],
  },
  'retail-facilities-management': {
    slug: 'retail-facilities-management',
    title: 'Retail Parks & Shopping Centres',
    category: 'Retail & Mixed-Use',
    headline: 'High-footfall public realm reliability and out-of-hours engineering.',
    intro:
      'TAFM maintains mall HVAC, public-realm life safety, car park drainage, and rapid reactive repairs for retail parks and shopping centres.',
    operatingReality:
      'Extended 7-day trading means heavy plant works and facade cleaning must finish before stores open.',
    priorities: [
      'Public realm life safety and emergency egress testing',
      'Retail unit HVAC, chiller, and climate control maintenance',
      'Car park surface care, gully clearance, and external lighting',
      'Rapid response glazing, shutter, and access triage',
    ],
  },
  'healthcare-facilities-management': {
    slug: 'healthcare-facilities-management',
    title: 'Healthcare & Clinical Estates',
    category: 'Healthcare',
    headline: 'Stringent environmental control and HTM-aligned water hygiene.',
    intro:
      'TAFM delivers cleanroom air handling, Legionella control, backup power testing, and clinical-grade cleaning across healthcare facilities.',
    operatingReality:
      'Infection control and uninterrupted environmental conditions leave zero margin for missed statutory checks.',
    priorities: [
      'HTM-aligned water hygiene and Legionella sampling',
      'Critical ventilation, pressure differentials, and HEPA filtration',
      'Standby generator and UPS load verification',
      'Vetted, DBS-checked engineering and hygiene teams',
    ],
  },
  'education-facilities-management': {
    slug: 'education-facilities-management',
    title: 'Education, Universities & Schools',
    category: 'Education',
    headline: 'Safeguarded multi-building campuses and term-break turnarounds.',
    intro:
      'TAFM manages statutory compliance registers, heating plant, and holiday capital maintenance across schools, colleges, and university estates.',
    operatingReality:
      'Invasive plant overhauls and structural repairs compress into tight summer and half-term vacation windows.',
    priorities: [
      'Statutory compliance across Gas, EICR, Legionella, and Fire',
      'Classroom and lecture hall ventilation servicing',
      'Vacation turnaround fabric repairs and deep sanitation',
      'DBS-checked site engineers and safeguarding protocols',
    ],
  },
  'hotel-facilities-management': {
    slug: 'hotel-facilities-management',
    title: 'Hotels & Hospitality Estates',
    category: 'Hospitality',
    headline: 'Quiet, out-of-sight engineering protecting guest experience.',
    intro:
      'From domestic hot water calorifiers and kitchen gas interlocks to front-of-house fabric upkeep, TAFM keeps hospitality assets running smoothly.',
    operatingReality:
      '24-hour guest occupancy requires discreet maintenance scheduling and rapid response to heating, cooling, or drainage faults.',
    priorities: [
      'Calorifiers, booster pumps, and commercial boiler reliability',
      'Commercial kitchen gas safety, extraction, and grease traps',
      'Guest-room HVAC servicing and corridor fabric maintenance',
      'Swimming pool and leisure plant water hygiene',
    ],
  },
  'arena-facilities-management': {
    slug: 'arena-facilities-management',
    title: 'Stadiums, Arenas & Venues',
    category: 'Event Venues',
    headline: 'Event-day standby engineering and dark-period overhauls.',
    intro:
      'TAFM supports high-capacity venues with crowd life safety testing, turnstile access systems, and rapid post-event turnarounds.',
    operatingReality:
      'Event schedules dictate every maintenance window, requiring standby cover during live events and concentrated PPM between fixtures.',
    priorities: [
      'Crowd life safety, PA/VA, and emergency lighting testing',
      'Turnstile access control and perimeter barrier servicing',
      'High-capacity concourse HVAC and washroom infrastructure',
      'Dark-period major plant servicing and structural inspections',
    ],
  },
};

export interface LocationDetail {
  slug: string;
  city: string;
  region: string;
  headline: string;
  intro: string;
  conditions: string[];
}

export const LOCATION_DETAILS: Record<string, LocationDetail> = {
  london: {
    slug: 'london',
    city: 'London',
    region: 'London & South East',
    headline: 'Regional operations across Greater London and the South East.',
    intro:
      'TAFM supports commercial towers, managing agent portfolios, retail estates, and public buildings across London through regional mobile engineering teams.',
    conditions: [
      'Out-of-hours M&E access aligned with City and West End occupancy rules',
      'Restricted-access lifting, ULEZ-compliant fleet dispatch, and permit coordination',
      'Centralised statutory compliance archiving via the TAFM CAFM Portal',
    ],
  },
  manchester: {
    slug: 'manchester',
    city: 'Manchester',
    region: 'North West',
    headline: 'Regional operations across Greater Manchester and the North West.',
    intro:
      'TAFM maintains multi-let city-centre offices, heritage commercial buildings, and North West industrial and logistics corridors.',
    conditions: [
      'Heritage fabric care alongside modern VRF and AHU climate plant',
      'Priority-banded reactive attendance across M60 and M62 commercial parks',
      'Single-contract Hard and Soft FM for regional managing agents',
    ],
  },
  birmingham: {
    slug: 'birmingham',
    city: 'Birmingham',
    region: 'West Midlands',
    headline: 'Regional operations across Birmingham and the West Midlands.',
    intro:
      'TAFM supports Midlands manufacturing plants, national freight hubs, and corporate headquarters with planned and reactive engineering.',
    conditions: [
      'High-voltage industrial plant and 24-hour logistics dock maintenance',
      'SFG20 52-week PPM schedules built from physical asset surveys',
      'Regional mobile engineers with agreed site response bands',
    ],
  },
  leeds: {
    slug: 'leeds',
    city: 'Leeds',
    region: 'West Yorkshire',
    headline: 'Regional operations across Leeds and West Yorkshire.',
    intro:
      'TAFM delivers integrated building maintenance, HVAC servicing, and statutory compliance for West Yorkshire commercial and industrial estates.',
    conditions: [
      'Commercial office M&E, EICR testing, and Legionella water hygiene',
      'Industrial unit fabric, roofing, and drone condition surveys',
      'Dedicated account management with digital CAFM reporting',
    ],
  },
  sheffield: {
    slug: 'sheffield',
    city: 'Sheffield',
    region: 'South Yorkshire',
    headline: 'Regional operations across Sheffield and South Yorkshire.',
    intro:
      'TAFM maintains precision engineering facilities, education campuses, and commercial business parks throughout South Yorkshire.',
    conditions: [
      'LEV extraction, compressed air, and heavy mechanical servicing',
      'Term-break campus overhauls and statutory compliance registers',
      'Out-of-hours reactive engineering cover for contracted estates',
    ],
  },
  liverpool: {
    slug: 'liverpool',
    city: 'Liverpool',
    region: 'Merseyside & North West',
    headline: 'Regional operations across Liverpool and Merseyside.',
    intro:
      'TAFM supports port-adjacent logistics hubs, coastal commercial estates, and retail centres across Merseyside.',
    conditions: [
      'Coastal building envelope protection and drone roof inspections',
      'Warehouse dock levellers, high-bay lighting, and yard maintenance',
      'Integrated Hard FM and commercial cleaning under one contract',
    ],
  },
};
