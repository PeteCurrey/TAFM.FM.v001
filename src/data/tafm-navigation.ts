export interface NavLinkItem {
  label: string;
  href: string;
  detail?: string;
}

export interface NavColumn {
  heading: string;
  links: NavLinkItem[];
}

export interface NavCategory {
  id: string;
  label: string;
  href: string;
  columns: NavColumn[];
  feature: {
    eyebrow: string;
    title: string;
    body: string;
    href: string;
    cta: string;
    image: string;
  };
}

export const MEGA_MENU_CATEGORIES: NavCategory[] = [
  {
    id: 'services',
    label: 'Services',
    href: '/services',
    columns: [
      {
        heading: 'Hard FM & Engineering',
        links: [
          {
            label: 'Mechanical & Electrical',
            href: '/services/mechanical-electrical',
            detail: 'M&E design, installation, and maintenance',
          },
          {
            label: 'Planned Maintenance (PPM)',
            href: '/services/ppm',
            detail: 'SFG20 schedules built from a physical asset survey',
          },
          {
            label: 'HVAC & Air Conditioning',
            href: '/services/hvac-contractor',
            detail: 'Chillers, AHUs, split systems, and controls',
          },
          {
            label: 'Plumbing & Gas',
            href: '/services/plumbing-gas',
            detail: 'Commercial plumbing, drainage, and gas safety',
          },
          {
            label: 'Fire & Emergency Systems',
            href: '/services/fire-emergency-systems',
            detail: 'Detection, alarms, and emergency lighting',
          },
          {
            label: 'Building Maintenance',
            href: '/services/building-maintenance',
            detail: 'Fabric, roofing, and structural repair',
          },
          {
            label: 'Electrical Testing (EICR)',
            href: '/compliance/fixed-wire-testing-eicr',
            detail: 'EICR, PAT, and fixed-wire inspection',
          },
          {
            label: 'Water Hygiene & Legionella',
            href: '/compliance/legionella-water-hygiene',
            detail: 'Risk assessments, monitoring, and sampling',
          },
        ],
      },
      {
        heading: 'Soft FM & Specialist',
        links: [
          {
            label: 'Working at Height & Rope Access',
            href: '/services/working-at-height-rope-access-bmu',
            detail: 'IRATA rope access, BMU, and facade care',
          },
          {
            label: 'Commercial Cleaning',
            href: '/services/cleaning-services',
            detail: 'Office, retail, and contract cleaning',
          },
          {
            label: 'Industrial Cleaning',
            href: '/services/industrial-cleaning',
            detail: 'Process, plant, and high-level cleaning',
          },
          {
            label: 'Security Services',
            href: '/services/security-services',
            detail: 'Guarding, CCTV, and access control',
          },
          {
            label: 'Grounds Maintenance',
            href: '/services/grounds-maintenance',
            detail: 'External estates and landscaping',
          },
          {
            label: 'Crane Hire & Lifting',
            href: '/services/mobile-crane-hire',
            detail: 'BS 7121 contract lifts and plant replacement',
          },
          {
            label: 'Washroom & Hygiene',
            href: '/services/washroom-management',
            detail: 'Washroom services and hygiene management',
          },
          {
            label: 'Soft Services Overview',
            href: '/services/soft-services',
            detail: 'Waste, pest control, and workplace care',
          },
        ],
      },
      {
        heading: 'Drone Services',
        links: [
          {
            label: 'Drone Inspections',
            href: '/services/drone-services/drone-inspections',
            detail: 'High-level visual surveys and defect logging',
          },
          {
            label: 'Roof & Gutter Inspections',
            href: '/services/drone-services/roof-inspections',
            detail: 'Flat, pitched, and membrane condition surveys',
          },
          {
            label: 'Facade & Building Envelope',
            href: '/services/drone-services/building-envelope-inspections',
            detail: 'Cladding, glazing, and rain-screen assessment',
          },
          {
            label: 'Thermal Drone Surveys',
            href: '/services/drone-services/thermal-imaging',
            detail: 'Heat loss, moisture, and thermal anomalies',
          },
          {
            label: 'Solar PV Inspections',
            href: '/services/drone-services/solar-pv-inspections',
            detail: 'Panel condition and hotspot detection',
          },
          {
            label: 'Surveying & Mapping',
            href: '/services/drone-services/surveying-mapping',
            detail: 'Orthomosaics and photogrammetry models',
          },
          {
            label: 'Construction Monitoring',
            href: '/services/drone-services/construction-monitoring',
            detail: 'Repeat milestone capture and project records',
          },
          {
            label: 'Digital Twin & 3D Capture',
            href: '/services/drone-services/digital-twin-3d-capture',
            detail: 'Reality mesh models and asset visualisation',
          },
        ],
      },
    ],
    feature: {
      eyebrow: 'Total Assured FM',
      title: 'One contract, one accountability',
      body: 'Hard and soft services under a single provider, so responsibility never moves between suppliers while a building sits unusable.',
      href: '/services/hard-services',
      cta: 'How Hard FM works',
      image: '/images/tafm-plant-engineering.jpg',
    },
  },
  {
    id: 'sectors',
    label: 'Sectors',
    href: '/sectors',
    columns: [
      {
        heading: 'Industrial & Logistics',
        links: [
          {
            label: 'Industrial & Manufacturing',
            href: '/sectors/industrial-facilities-management',
            detail: 'Process plant, LEV, and high-load power',
          },
          {
            label: 'Logistics & Distribution',
            href: '/sectors/logistics-facilities-management',
            detail: 'Dock levellers, shutters, and yard lighting',
          },
          {
            label: 'Warehousing',
            href: '/sectors/warehouse-facilities-management',
            detail: 'Large-format sites on continuous operation',
          },
          {
            label: 'Construction Estates',
            href: '/sectors/construction-facilities-management',
            detail: 'Site power, security, and pre-handover support',
          },
        ],
      },
      {
        heading: 'Commercial & Public',
        links: [
          {
            label: 'Commercial Offices',
            href: '/sectors/commercial-facilities-management',
            detail: 'Multi-tenant estates and managing agents',
          },
          {
            label: 'Retail & Shopping Centres',
            href: '/sectors/retail-facilities-management',
            detail: 'Public realm and extended trading hours',
          },
          {
            label: 'Healthcare & Clinical',
            href: '/sectors/healthcare-facilities-management',
            detail: 'HTM compliance and clinical environments',
          },
          {
            label: 'Education & Campuses',
            href: '/sectors/education-facilities-management',
            detail: 'Campus estates and vacation turnaround',
          },
          {
            label: 'Hotels & Hospitality',
            href: '/sectors/hotel-facilities-management',
            detail: 'Guest experience and out-of-hours working',
          },
          {
            label: 'Arenas & Venues',
            href: '/sectors/arena-facilities-management',
            detail: 'Event-day standby and dark-period works',
          },
        ],
      },
    ],
    feature: {
      eyebrow: 'Sector Fit',
      title: 'The compliance profile changes',
      body: 'A two-hour outage is an inconvenience in a storage unit and a critical incident in a clinical or manufacturing facility.',
      href: '/sectors',
      cta: 'All sectors',
      image: '/images/tafm-atrium-corridor.jpg',
    },
  },
  {
    id: 'resources',
    label: 'Resources',
    href: '/resources',
    columns: [
      {
        heading: 'Interactive FM Tools',
        links: [
          {
            label: 'AI Asset Scanner',
            href: '/tools/asset-scanner',
            detail: 'Plant identification & SFG20 regime matching',
          },
          {
            label: 'PPM Schedule Builder',
            href: '/tools/ppm-schedule-builder',
            detail: 'Asset-led 52-week planned maintenance matrix',
          },
          {
            label: 'FM Compliance Checker',
            href: '/tools/compliance-checker',
            detail: 'Screen statutory duties across 10 UK regimes',
          },
          {
            label: 'FM Building Health Check',
            href: '/tools/fm-health-check',
            detail: '7-area estate compliance diagnostic',
          },
          {
            label: 'PPM Cost Estimator',
            href: '/tools/ppm-estimator',
            detail: 'Indicative annual budget ranges by floor area',
          },
          {
            label: 'FM ROI / TCO Calculator',
            href: '/tools/fm-roi-calculator',
            detail: 'Compare reactive vs planned maintenance',
          },
          {
            label: 'CAPEX Lifecycle Planner',
            href: '/tools/capex-planner',
            detail: '10-year rolling plant replacement forecast',
          },
          {
            label: 'Compliance Calendar',
            href: '/tools/compliance-calendar',
            detail: '12-month statutory roadmap & .ics export',
          },
        ],
      },
      {
        heading: 'Knowledge & Intelligence',
        links: [
          {
            label: 'Resource Hub',
            href: '/resources',
            detail: 'Central guides, frameworks, and FM tools',
          },
          {
            label: 'The TAFM Lobby',
            href: '/lobby',
            detail: 'Briefings, estate governance, and technical notes',
          },
          {
            label: 'TAFM Academy',
            href: '/academy',
            detail: 'Practical operational learning and FM fundamentals',
          },
          {
            label: 'FM Glossary',
            href: '/glossary',
            detail: 'Plain-English terminology from PPM to EICR',
          },
        ],
      },
      {
        heading: 'Compliance Centre',
        links: [
          {
            label: 'Compliance Overview',
            href: '/compliance',
            detail: 'Statutory testing and legal duties authority',
          },
          {
            label: 'Fire Risk Assessment',
            href: '/compliance/fire-risk-assessment',
            detail: 'RRO 2005 duties and review triggers',
          },
          {
            label: 'Fixed Wire Testing (EICR)',
            href: '/compliance/fixed-wire-testing-eicr',
            detail: 'BS 7671 periodic inspection intervals',
          },
          {
            label: 'Emergency Lighting',
            href: '/compliance/emergency-lighting-testing',
            detail: 'BS 5266 monthly and annual testing',
          },
          {
            label: 'Water Hygiene & Legionella',
            href: '/compliance/legionella-water-hygiene',
            detail: 'ACOP L8 written scheme of control',
          },
          {
            label: 'Commercial Gas Safety',
            href: '/compliance/commercial-gas-safety',
            detail: 'Non-domestic gas installation duties',
          },
        ],
      },
    ],
    feature: {
      eyebrow: 'Interactive Planning',
      title: 'Build your PPM schedule',
      body: 'Generate an asset-led planned preventative maintenance matrix aligned with SFG20 and UK statutory testing intervals.',
      href: '/tools',
      cta: 'Launch FM tools',
      image: '/images/tafm-facade-detail.jpg',
    },
  },
  {
    id: 'locations',
    label: 'Locations',
    href: '/locations',
    columns: [
      {
        heading: 'Regional Operations',
        links: [
          {
            label: 'London & South East',
            href: '/locations/london',
            detail: 'Commercial towers, out-of-hours M&E, and critical plant',
          },
          {
            label: 'Manchester & North West',
            href: '/locations/manchester',
            detail: 'Multi-let city portfolios and logistics corridors',
          },
          {
            label: 'Birmingham & Midlands',
            href: '/locations/birmingham',
            detail: 'National freight hubs and manufacturing plants',
          },
          {
            label: 'Leeds & West Yorkshire',
            href: '/locations/leeds',
            detail: 'Industrial facilities and civic estates',
          },
          {
            label: 'Sheffield & South Yorkshire',
            href: '/locations/sheffield',
            detail: 'Engineering, manufacturing, and education campuses',
          },
          {
            label: 'Liverpool & Merseyside',
            href: '/locations/liverpool',
            detail: 'Port logistics, commercial offices, and retail',
          },
          {
            label: 'All UK Locations',
            href: '/locations',
            detail: 'National coverage map and regional operating conditions',
          },
        ],
      },
    ],
    feature: {
      eyebrow: 'National Reach',
      title: 'National coverage, regional operations',
      body: 'TAFM delivers consistent standards across the UK through regional mobile engineering teams with response times agreed per site.',
      href: '/locations',
      cta: 'View all locations',
      image: '/images/tafm-fleet-van.jpg',
    },
  },
  {
    id: 'suppliers',
    label: 'Suppliers',
    href: '/suppliers',
    columns: [
      {
        heading: 'Supply Chain & Partners',
        links: [
          {
            label: 'TAFM Partner Network',
            href: '/suppliers',
            detail: 'Collaborative ecosystem of specialist contractors and OEMs',
          },
          {
            label: 'Client Portal (TAFM CAFM)',
            href: '/client-portal',
            detail: 'Real-time asset tracking and compliance archive',
          },
          {
            label: 'Log a Job',
            href: '/log-a-job',
            detail: 'Report an estate fault or reactive attendance request',
          },
        ],
      },
    ],
    feature: {
      eyebrow: 'Supply Chain',
      title: 'Pre-qualified trade standards',
      body: 'Specialist trade works delivered by certified partners across Gas Safe, NICEIC, SSIP, CHAS, BESA, and F-Gas.',
      href: '/suppliers',
      cta: 'Explore supplier network',
      image: '/images/tafm-fleet-van.jpg',
    },
  },
  {
    id: 'company',
    label: 'Company',
    href: '/about',
    columns: [
      {
        heading: 'About & Governance',
        links: [
          {
            label: 'About TAFM',
            href: '/about',
            detail: 'Total Assured Facilities Management operating model',
          },
          {
            label: 'Our Approach',
            href: '/approach',
            detail: 'Asset surveys, mobilisation, and account governance',
          },
          {
            label: 'Careers',
            href: '/careers',
            detail: 'Join our operational and engineering teams',
          },
          {
            label: 'Contact Us',
            href: '/contact',
            detail: 'Request a facilities management review or proposal',
          },
          {
            label: 'Privacy & Terms',
            href: '/privacy',
            detail: 'Data governance and website terms',
          },
        ],
      },
    ],
    feature: {
      eyebrow: 'TAFM',
      title: 'Facilities managed. Standards delivered.',
      body: 'An accountable UK facilities management operator focused on compliance transparency and long-term estate care.',
      href: '/about',
      cta: 'About TAFM',
      image: '/images/tafm-hero-building.jpg',
    },
  },
];
