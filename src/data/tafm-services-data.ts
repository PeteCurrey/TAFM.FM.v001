export interface ServiceDetail {
  slug: string;
  title: string;
  category: 'Hard FM' | 'Soft FM' | 'Specialist' | 'Integrated';
  headline: string;
  intro: string;
  image: string;
  imageAlt: string;
  scope: string[];
  complianceNote: string;
  relatedSlugs: string[];
}

export const SERVICE_DETAILS: Record<string, ServiceDetail> = {
  'mechanical-electrical': {
    slug: 'mechanical-electrical',
    title: 'Mechanical & Electrical Engineering',
    category: 'Hard FM',
    headline: 'Critical building systems maintained with evidenced precision.',
    intro:
      'TAFM delivers planned and reactive mechanical and electrical engineering across HV/LV switchgear, distribution boards, commercial boilers, pumps, and building management systems (BMS).',
    image: '/images/tafm-electrical-engineer-switchboard.jpg',
    imageAlt: 'TAFM electrical engineer inspecting commercial switchboard with digital multimeter',
    scope: [
      'HV and LV power distribution, switchgear servicing, and thermal imaging',
      'Fixed-wire periodic inspection (EICR) and remedial electrical works',
      'Commercial heating, chilled water, booster pump sets, and calorifiers',
      'BMS optimisation, controls diagnostics, and energy performance tuning',
    ],
    complianceNote:
      'All electrical works are executed by NICEIC approved contractors, with certificates archived in the TAFM CAFM Portal.',
    relatedSlugs: ['ppm', 'hvac-contractor', 'fire-emergency-systems'],
  },
  ppm: {
    slug: 'ppm',
    title: 'Planned Preventative Maintenance (PPM)',
    category: 'Hard FM',
    headline: '52-week schedules built from a real asset survey.',
    intro:
      'Every TAFM PPM programme starts with a physical on-site asset condition audit. We barcode-tag plant, record serial data in the TAFM CAFM Portal, and map tasks to SFG20 definitions.',
    image: '/images/tafm-ppm-asset-survey.jpg',
    imageAlt: 'TAFM facilities engineers conducting planned preventative maintenance asset survey',
    scope: [
      'Physical asset register creation and barcode tagging',
      'SFG20-aligned task scheduling across M&E, HVAC, and fabric',
      'Statutory compliance calendar integrated with site access windows',
      'Digital job sheets, photographic evidence, and asset lifecycle tracking',
    ],
    complianceNote:
      'Quality assurance and contractor compliance are managed under an ISO 9001 aligned framework.',
    relatedSlugs: ['mechanical-electrical', 'hvac-contractor', 'hard-services'],
  },
  'hvac-contractor': {
    slug: 'hvac-contractor',
    title: 'HVAC & Air Conditioning',
    category: 'Hard FM',
    headline: 'Heating, ventilation, and cooling engineered for efficiency.',
    intro:
      'TAFM maintains commercial chillers, air handling units (AHUs), VRF/VRV systems, split units, and ductwork across offices, industrial plants, and retail estates.',
    image: '/images/tafm-refrigerant-gauges.jpg',
    imageAlt: 'TAFM F-Gas registered engineer testing commercial HVAC refrigerant pressure',
    scope: [
      'Chiller, AHU, fan coil, and VRF/VRV preventative servicing',
      'F-Gas leak detection logs and certified refrigerant handling',
      'TM44 air conditioning energy inspections and advisory reports',
      'BESA DW144/DW145 ductwork hygiene and fire damper testing',
    ],
    complianceNote:
      'Refrigeration works are handled exclusively by certified F-Gas and REFCOM registered engineers.',
    relatedSlugs: ['ppm', 'mechanical-electrical', 'plumbing-gas'],
  },
  'plumbing-gas': {
    slug: 'plumbing-gas',
    title: 'Commercial Plumbing & Gas',
    category: 'Hard FM',
    headline: 'Safe, compliant water, drainage, and commercial gas systems.',
    intro:
      'From commercial boiler plant rooms and booster sets to drainage, TMVs, and statutory Legionella control, TAFM keeps building water and gas infrastructure compliant.',
    image: '/images/tafm-potable-water-booster-pump.jpg',
    imageAlt: 'TAFM commercial plumbing potable cold water booster pump set and pipework',
    scope: [
      'Commercial gas boiler servicing, tightness testing, and CP42/CP15 certification',
      'Booster pump sets, pressurisation units, and calorifier maintenance',
      'ACOP L8 Legionella risk assessments, temperature monitoring, and sampling',
      'Reactive pipework repairs, TMV servicing, and drainage clearance',
    ],
    complianceNote:
      'All commercial gas works are delivered by Gas Safe registered engineering contractors.',
    relatedSlugs: ['hvac-contractor', 'ppm', 'mechanical-electrical'],
  },
  'fire-emergency-systems': {
    slug: 'fire-emergency-systems',
    title: 'Fire & Emergency Systems',
    category: 'Hard FM',
    headline: 'Life safety systems tested, logged, and audit-ready.',
    intro:
      'TAFM coordinates statutory inspection, maintenance, and remedial works for fire detection, emergency lighting, smoke ventilation, and fire-alarm interfaces.',
    image: '/images/tafm-three-phase-eicr-testing.jpg',
    imageAlt: 'TAFM three-phase electrical distribution board and fire safety circuit compliance',
    scope: [
      'BS 5839 fire detection and alarm servicing and cause-and-effect testing',
      'BS 5266 monthly flicker tests and annual 3-hour emergency lighting duration checks',
      'Fire damper drop testing and access-control release interface verification',
      'Dry/wet riser inspection, extinguisher servicing, and sprinkler valve checks',
    ],
    complianceNote:
      'All test records and certificates are stored against each asset in the TAFM CAFM Portal.',
    relatedSlugs: ['mechanical-electrical', 'security-services', 'ppm'],
  },
  'building-maintenance': {
    slug: 'building-maintenance',
    title: 'Building Maintenance & Fabric Care',
    category: 'Hard FM',
    headline: 'Internal and external fabric upkeep preserving asset value.',
    intro:
      'TAFM protects the structural envelope and internal finish of commercial properties through planned fabric inspections and responsive multi-trade repairs.',
    image: '/images/tafm-building-safety-facade.jpg',
    imageAlt: 'TAFM commercial building envelope and facade safety inspection',
    scope: [
      'Roofing, guttering, cladding, and glazing repairs',
      'Joinery, suspended ceilings, flooring, and commercial decorating',
      'Dock levellers, roller shutters, and perimeter barrier upkeep',
      'Internal and external communal area refurbishment and make-good works',
    ],
    complianceNote:
      'Delivered by SSIP / SafeContractor and CHAS pre-qualified supply chain partners.',
    relatedSlugs: ['working-at-height-rope-access-bmu', 'grounds-maintenance', 'hard-services'],
  },
  'hard-services': {
    slug: 'hard-services',
    title: 'Hard Facilities Management',
    category: 'Integrated',
    headline: 'Technical building infrastructure under one accountable contract.',
    intro:
      'TAFM Hard FM integrates mechanical, electrical, HVAC, gas, water hygiene, life safety, and building fabric under a single SFG20-led maintenance framework.',
    image: '/images/tafm-commercial-switchgear-compliance.jpg',
    imageAlt: 'TAFM hard facilities management commercial switchgear compliance room',
    scope: [
      'Single-point accountability with a named account manager',
      '52-week SFG20 planned preventative maintenance calendar',
      'Out-of-hours reactive engineering dispatched by site priority band',
      'Complete statutory compliance archive via the TAFM CAFM Portal',
    ],
    complianceNote:
      'National coverage delivered through regional operations across the UK.',
    relatedSlugs: ['mechanical-electrical', 'ppm', 'soft-services'],
  },
  'working-at-height-rope-access-bmu': {
    slug: 'working-at-height-rope-access-bmu',
    title: 'Working at Height, Rope Access & BMU',
    category: 'Specialist',
    headline: 'Difficult-access engineering without disruptive scaffolding.',
    intro:
      'TAFM deploys IRATA-certified rope access technicians and Building Maintenance Unit (BMU) specialists for high-level glazing, cladding repairs, banner rigging, and facade cleaning.',
    image: '/images/tafm-london-aerial-survey.webp',
    imageAlt: 'TAFM high-level building envelope and working at height inspection in London',
    scope: [
      'IRATA-certified rope access structural inspection and fabric repair',
      'BMU cradle operation, LOLER inspection coordination, and facade access',
      'High-level glazing replacement, mastic sealing, and cladding maintenance',
      'Eyebolt, mansafe, and fall-arrest anchor testing and certification',
    ],
    complianceNote:
      'Every high-level task is backed by site-specific RAMS and rescue plans.',
    relatedSlugs: ['building-maintenance', 'mobile-crane-hire', 'drone-services'],
  },
  'cleaning-services': {
    slug: 'cleaning-services',
    title: 'Commercial & Office Cleaning',
    category: 'Soft FM',
    headline: 'Consistent workplace presentation across occupied estates.',
    intro:
      'TAFM delivers daily contract cleaning, daytime janitorial support, floor care, and scheduled sanitisation tailored to corporate offices, retail centres, and public buildings.',
    image: '/images/tafm-commercial-reception-cleaning.jpg',
    imageAlt: 'TAFM commercial office reception and corporate lobby cleaning standards',
    scope: [
      'Daily office, reception, and common-parts contract cleaning',
      'Daytime janitorial and hospitality area support',
      'Hard floor stripping, sealing, and commercial carpet extraction',
      'COSHH-compliant chemical management and vetted site teams',
    ],
    complianceNote:
      'Coordinated alongside Hard FM access windows so workplace operations never clash.',
    relatedSlugs: ['washroom-management', 'industrial-cleaning', 'soft-services'],
  },
  'industrial-cleaning': {
    slug: 'industrial-cleaning',
    title: 'Industrial & Specialist Cleaning',
    category: 'Specialist',
    headline: 'Factory shutdowns, high-level dust removal, and plant hygiene.',
    intro:
      'TAFM supports manufacturing, warehousing, and food-grade facilities with scheduled shutdown deep cleans, high-level structural vacuuming, and oil/grease decontamination.',
    image: '/images/tafm-manchester-commercial-estates.webp',
    imageAlt: 'TAFM industrial and commercial estate facilities maintenance in Manchester',
    scope: [
      'Planned factory shutdown deep cleans and line decontamination',
      'High-level steelwork, racking, and extraction duct cleaning',
      'Confined space tank and sump cleaning with certified rescue teams',
      'Industrial floor degreasing, scrubbing, and line-marking preparation',
    ],
    complianceNote:
      'Executed by trained specialist operatives under strict permit-to-work controls.',
    relatedSlugs: ['cleaning-services', 'working-at-height-rope-access-bmu', 'soft-services'],
  },
  'security-services': {
    slug: 'security-services',
    title: 'Security, CCTV & Access Control',
    category: 'Specialist',
    headline: 'Integrated physical security and electronic access systems.',
    intro:
      'TAFM designs, maintains, and coordinates commercial access control, CCTV surveillance, intruder detection, and manned guarding across single and multi-tenant estates.',
    image: '/images/tafm-security-access-control.jpg',
    imageAlt: 'TAFM commercial security access control turnstiles and lobby management',
    scope: [
      'Door entry, turnstile, and biometric access control installation and PPM',
      'IP CCTV maintenance, ANPR barriers, and remote monitoring integration',
      'SIA-licensed static guarding, concierge, and mobile keyholding',
      'Mandatory fire-alarm door release interface testing',
    ],
    complianceNote:
      'Electronic security maintenance integrated directly into your site compliance calendar.',
    relatedSlugs: ['fire-emergency-systems', 'soft-services', 'hard-services'],
  },
  'grounds-maintenance': {
    slug: 'grounds-maintenance',
    title: 'Grounds Maintenance & External Estates',
    category: 'Soft FM',
    headline: 'Safe, well-kept external realms year-round.',
    intro:
      'TAFM maintains business parks, logistics yards, retail car parks, and campus grounds through scheduled landscaping, litter clearance, drainage care, and winter gritting.',
    image: '/images/tafm-grounds-maintenance-estate.jpg',
    imageAlt: 'TAFM commercial grounds maintenance, landscaping, and EV charging bays',
    scope: [
      'Scheduled grass cutting, shrub pruning, and weed control',
      'Car park sweeping, gully clearance, and pothole repairs',
      'Automated winter gritting and snow clearance triggers',
      'External signage, lighting, and perimeter fencing upkeep',
    ],
    complianceNote:
      'Winter service logs are time-stamped and archived for public liability evidence.',
    relatedSlugs: ['soft-services', 'building-maintenance', 'security-services'],
  },
  'mobile-crane-hire': {
    slug: 'mobile-crane-hire',
    title: 'Crane Hire & Heavy Lifting',
    category: 'Specialist',
    headline: 'Planned contract lifts for rooftop plant and restricted sites.',
    intro:
      'When chillers, AHUs, or generators require replacement, TAFM manages the complete BS 7121 contract lift from structural planning and road closures to crane rigging.',
    image: '/images/tafm-rooftop-condenser-plant-deck.jpg',
    imageAlt: 'TAFM rooftop commercial HVAC condenser plant deck for contract crane lifts',
    scope: [
      'BS 7121 contract lifts with Appointed Person supervision',
      'Mobile crane and HIAB deployment for rooftop HVAC plant swaps',
      'Out-of-hours city-centre lifting and traffic management coordination',
      'Lift plans, ground-bearing checks, and full insurance certification',
    ],
    complianceNote:
      'Every lift is engineered and supervised under BS 7121 Safe Use of Cranes.',
    relatedSlugs: ['hvac-contractor', 'working-at-height-rope-access-bmu', 'mechanical-electrical'],
  },
  'washroom-management': {
    slug: 'washroom-management',
    title: 'Washroom & Hygiene Management',
    category: 'Soft FM',
    headline: 'Reliable washroom servicing and consumable continuity.',
    intro:
      'TAFM provides scheduled sanitary disposal, air care, consumable replenishment, and deep descaling across corporate offices, retail centres, and hospitality venues.',
    image: '/images/tafm-washroom-hygiene.jpg',
    imageAlt: 'TAFM modern commercial washroom hygiene and touch-free sensor fixtures',
    scope: [
      'Licensed sanitary and clinical waste collection with transfer notes',
      'Paper, soap, and hand-drying equipment servicing',
      'Periodic pipework descaling and urinal trap maintenance',
      'Touch-free fixture upgrades and water-saving controls',
    ],
    complianceNote:
      'Full duty-of-care waste transfer documentation archived digitally.',
    relatedSlugs: ['cleaning-services', 'soft-services', 'plumbing-gas'],
  },
  'soft-services': {
    slug: 'soft-services',
    title: 'Soft Facilities Management',
    category: 'Integrated',
    headline: 'Workplace hygiene, security, waste, and grounds under one roof.',
    intro:
      'TAFM Soft FM coordinates cleaning, washroom services, waste management, pest control, grounds care, and security so daily operations run smoothly across every site.',
    image: '/images/tafm-london-commercial-estates.jpg',
    imageAlt: 'TAFM integrated soft facilities management across UK commercial estates',
    scope: [
      'Contract office and industrial cleaning',
      'Commercial waste segregation, recycling, and environmental compliance',
      'Preventative pest management and washroom hygiene',
      'Grounds maintenance, winter gritting, and security guarding',
    ],
    complianceNote:
      'Delivered alongside Hard FM through one named TAFM account manager.',
    relatedSlugs: ['cleaning-services', 'grounds-maintenance', 'hard-services'],
  },
};

export interface DroneServiceDetail {
  slug: string;
  title: string;
  headline: string;
  intro: string;
  deliverables: string[];
}

export const DRONE_SERVICES: Record<string, DroneServiceDetail> = {
  'drone-inspections': {
    slug: 'drone-inspections',
    title: 'High-Level Drone Inspections',
    headline: 'Rapid visual asset surveys without scaffolding or MEWPs.',
    intro:
      'TAFM deploys CAA-authorised commercial drone pilots to capture high-resolution imagery of roofs, chimneys, facades, and inaccessible plant.',
    deliverables: [
      'High-resolution annotated defect photography',
      'Minimal disruption to occupied sites and car parks',
      'Direct integration into your TAFM CAFM asset register',
    ],
  },
  'roof-inspections': {
    slug: 'roof-inspections',
    title: 'Roof & Gutter Condition Surveys',
    headline: 'Identify membrane splits, ponding, and blocked outlets early.',
    intro:
      'Detailed aerial surveys across flat, pitched, and metal-clad commercial roofs before winter weather turns minor defects into internal water ingress.',
    deliverables: [
      'Full roof-plane orthomosaic and close-up flashing checks',
      'Gutter, valley, and parapet coping condition log',
      'Prioritised remedial scope for planned maintenance budgeting',
    ],
  },
  'building-envelope-inspections': {
    slug: 'building-envelope-inspections',
    title: 'Facade & Building Envelope Surveys',
    headline: 'Cladding, glazing, and rain-screen inspection at height.',
    intro:
      'Safe, repeatable aerial inspection of high-rise curtain walling, stone masonry, sealant joints, and external fixings.',
    deliverables: [
      'Elevation-by-elevation visual defect mapping',
      'Safe-access scoping for IRATA rope access follow-up',
      'Baseline condition records for landlord dilapidations',
    ],
  },
  'thermal-imaging': {
    slug: 'thermal-imaging',
    title: 'Thermal Drone Surveys',
    headline: 'Detect heat loss, trapped roof moisture, and electrical hotspots.',
    intro:
      'Radiometric thermal cameras reveal insulation voids, water-saturated roof membranes, and overheated rooftop plant before failure occurs.',
    deliverables: [
      'Dual RGB and radiometric thermal comparison plates',
      'Moisture ingress mapping on flat roofs',
      'Energy efficiency diagnostics for decarbonisation planning',
    ],
  },
  'solar-pv-inspections': {
    slug: 'solar-pv-inspections',
    title: 'Solar PV Array Inspections',
    headline: 'Pinpoint faulty cells, string outages, and inverter hotspots.',
    intro:
      'Aerial thermography inspects large commercial rooftop solar arrays in a fraction of the time of manual testing.',
    deliverables: [
      'Cell-level hotspot and diode fault identification',
      'Soiling and shading impact documentation',
      'IEC-aligned thermal inspection reporting',
    ],
  },
  'surveying-mapping': {
    slug: 'surveying-mapping',
    title: 'Aerial Surveying & Mapping',
    headline: 'Accurate orthomosaics and site measurements for estate teams.',
    intro:
      'High-accuracy photogrammetry produces scaled site plans, yard layouts, and volumetric data for multi-acre logistics and industrial estates.',
    deliverables: [
      'Georeferenced 2D orthomosaic site maps',
      'External hardstanding and drainage layout plans',
      'CAD and GIS compatible exports',
    ],
  },
  'construction-monitoring': {
    slug: 'construction-monitoring',
    title: 'Construction Progress Monitoring',
    headline: 'Consistent milestone capture across capital works.',
    intro:
      'Scheduled repeat flights document site progress, contractor milestones, and pre-handover external condition.',
    deliverables: [
      'Fixed-waypoint progress imagery over time',
      'Stakeholder and investor reporting packs',
      'As-built external condition archive at practical completion',
    ],
  },
  'digital-twin-3d-capture': {
    slug: 'digital-twin-3d-capture',
    title: 'Digital Twin & 3D Capture',
    headline: 'Interactive 3D reality models of complex commercial estates.',
    intro:
      'Combine aerial photogrammetry with site asset data to give facilities teams a visual 3D reference of roofs, plant decks, and external structures.',
    deliverables: [
      'High-density 3D reality mesh models',
      'Remote measurement and access planning from desktop',
      'Linked asset tags for long-term CAFM lifecycle planning',
    ],
  },
};

export interface ComplianceGuide {
  slug: string;
  title: string;
  regulation: string;
  frequency: string;
  summary: string;
  duties: string[];
  evidence: string[];
}

export const COMPLIANCE_GUIDES: Record<string, ComplianceGuide> = {
  'fire-risk-assessment': {
    slug: 'fire-risk-assessment',
    title: 'Fire Risk Assessment (FRA)',
    regulation: 'Regulatory Reform (Fire Safety) Order 2005',
    frequency: 'Annual review or upon material building change',
    summary:
      'The Responsible Person for any non-domestic premises must maintain a suitable and sufficient Fire Risk Assessment and act on its findings.',
    duties: [
      'Identify fire hazards, ignition sources, and people at risk',
      'Evaluate compartmentation, fire doors, and escape route signage',
      'Maintain a prioritised action plan with target completion dates',
    ],
    evidence: [
      'Signed FRA report with photographic action tracker',
      'Fire door inspection logs and remedial completion certificates',
    ],
  },
  'fixed-wire-testing-eicr': {
    slug: 'fixed-wire-testing-eicr',
    title: 'Fixed Wire Testing (EICR)',
    regulation: 'Electricity at Work Regulations 1989 / BS 7671',
    frequency: 'Every 5 years (commercial) or 3 years (industrial)',
    summary:
      'Periodic Electrical Installation Condition Reports verify that distribution boards, circuits, and earthing remain safe for continued use.',
    duties: [
      'Schedule circuit testing outside core trading or shift hours',
      'Classify observations accurately (C1, C2, FI, C3)',
      'Rectify C1 and C2 defects promptly to restore satisfactory status',
    ],
    evidence: [
      'NICEIC Electrical Installation Condition Report',
      'Remedial Minor Works or Electrical Installation Certificates',
    ],
  },
  'emergency-lighting-testing': {
    slug: 'emergency-lighting-testing',
    title: 'Emergency Lighting Testing',
    regulation: 'BS 5266-1 / Regulatory Reform (Fire Safety) Order',
    frequency: 'Monthly functional test & annual 3-hour duration test',
    summary:
      'Escape route, open-area, and high-risk task lighting must illuminate automatically on mains failure and sustain output for the rated duration.',
    duties: [
      'Conduct monthly brief flick tests and log luminaire status',
      'Perform full annual 3-hour battery discharge duration test',
      'Replace failed batteries, invertors, or luminaires immediately',
    ],
    evidence: [
      'BS 5266 periodic inspection and testing certificate',
      'Digital asset logbook in the TAFM CAFM Portal',
    ],
  },
  'legionella-water-hygiene': {
    slug: 'legionella-water-hygiene',
    title: 'Water Hygiene & Legionella Control',
    regulation: 'HSE ACOP L8 & HSG274',
    frequency: 'Risk assessment (2-yearly / on change) + monthly monitoring',
    summary:
      'Duty holders must control Legionella bacteria risk in hot and cold water systems, cooling towers, and spa or process water plant.',
    duties: [
      'Maintain an up-to-date Legionella Risk Assessment and Written Scheme',
      'Record monthly sentinel tap temperatures and flush little-used outlets',
      'Clean and disinfect cold water storage tanks and calorifiers',
    ],
    evidence: [
      'UKAS-accredited laboratory water sample certificates',
      'Monthly temperature monitoring and flushing logs in TAFM CAFM',
    ],
  },
  'commercial-gas-safety': {
    slug: 'commercial-gas-safety',
    title: 'Commercial Gas Safety',
    regulation: 'Gas Safety (Installation and Use) Regulations 1998',
    frequency: 'Annual inspection & tightness testing',
    summary:
      'Non-domestic gas pipework, commercial boilers, warm-air heaters, and catering appliances must be inspected annually by Gas Safe registered engineers.',
    duties: [
      'Verify combustion ratios, flue integrity, and ventilation',
      'Test gas interlock systems in commercial kitchens and plant rooms',
      'Maintain isolation valve labelling and emergency shut-off access',
    ],
    evidence: [
      'Gas Safe Non-Domestic Landlord / Commercial Safety Record (CP42 / CP15)',
      'Combustion analyser printouts and remedial sign-off sheets',
    ],
  },
};
