export interface SectorSystemGroup {
  id: string;
  title: string;
  items: string[];
}

export interface SectorRiskItem {
  risk: string;
  impact: string;
  mitigation: string;
}

export interface SectorRichProfile {
  image: string;
  imageAlt: string;
  operationalStatement: string;
  operationalRealities: string[];
  systemGroups: SectorSystemGroup[];
  risks: SectorRiskItem[];
  faqs: { question: string; answer: string }[];
}

const DEFAULT_GROUPS: SectorSystemGroup[] = [
  {
    id: 'me',
    title: 'Mechanical & Electrical',
    items: [
      'HV / LV switchgear, busbars, and distribution boards',
      'Periodic fixed-wire testing (EICR) and thermal imaging',
      'Standby generators, UPS, and sub-metering',
    ],
  },
  {
    id: 'hvac',
    title: 'HVAC & Climate',
    items: [
      'Chillers, AHUs, VRF/VRV systems, and fan coil units',
      'F-Gas leak logs and TM44 energy inspections',
      'BESA DW144/DW145 ductwork hygiene and fire dampers',
    ],
  },
  {
    id: 'safety',
    title: 'Life Safety & Water',
    items: [
      'BS 5839 fire detection and BS 5266 emergency lighting',
      'ACOP L8 Legionella risk assessments and temperature logs',
      'Gas Safe CP42/CP15 commercial boiler inspections',
    ],
  },
  {
    id: 'soft',
    title: 'Fabric & Soft FM',
    items: [
      'Roof, gutter, cladding, and glazing maintenance',
      'Daily commercial cleaning and washroom hygiene',
      'Access control, CCTV, and external grounds care',
    ],
  },
];

export const SECTOR_RICH_PROFILES: Record<string, SectorRichProfile> = {
  'industrial-facilities-management': {
    image: '/images/tafm-commercial-switchgear-compliance.jpg',
    imageAlt: 'TAFM industrial high-voltage switchgear and manufacturing plant compliance',
    operationalStatement:
      'Unplanned plant downtime halts production lines. TAFM aligns invasive statutory testing and heavy M&E servicing with planned factory shutdowns and shift changeovers.',
    operationalRealities: [
      'High-voltage 3-phase distribution and process mechanical plant',
      'Statutory Local Exhaust Ventilation (LEV) thorough examination',
      'Permit-to-work governance and confined-space shutdown cleaning',
      'Priority-banded reactive engineering for critical production assets',
    ],
    systemGroups: DEFAULT_GROUPS,
    risks: [
      {
        risk: 'Main Switchgear or Substation Fault',
        impact: 'Immediate stoppage across automated production lines and costly scrap.',
        mitigation: 'Annual thermographic imaging and planned out-of-hours switchgear servicing.',
      },
      {
        risk: 'LEV Extraction Non-Compliance',
        impact: 'HSE enforcement notice and operator respiratory exposure.',
        mitigation: 'Scheduled 14-month LEV testing and filter maintenance logged in TAFM CAFM.',
      },
      {
        risk: 'Process Cooling / Chiller Failure',
        impact: 'Thermal trip on moulding, CNC, or process machinery.',
        mitigation: 'Quarterly chiller servicing, glycol checks, and F-Gas leak monitoring.',
      },
    ],
    faqs: [
      {
        question: 'Can TAFM schedule EICR and HV testing during factory shutdowns?',
        answer: 'Yes. We plan all invasive isolation testing around your annual or weekend shutdown windows so production shifts are never interrupted.',
      },
      {
        question: 'Do you manage LEV testing and industrial cleaning?',
        answer: 'Yes. TAFM coordinates statutory LEV examinations alongside high-level steelwork vacuuming and machine bay degreasing.',
      },
    ],
  },
  'logistics-facilities-management': {
    image: '/images/tafm-fleet-van-hd.webp',
    imageAlt: 'TAFM logistics and distribution hub mobile engineering support',
    operationalStatement:
      'High-throughput freight hubs rely on every loading bay, rapid-roll door, and yard light working around the clock.',
    operationalRealities: [
      'Hydraulic dock levellers, scissor lifts, and high-speed shutter doors',
      'High-bay LED warehouse lighting and external yard floodlighting',
      'Sprinkler pump houses, roof drainage, and perimeter ANPR barriers',
      '3-phase commercial EV and fleet charging infrastructure',
    ],
    systemGroups: DEFAULT_GROUPS,
    risks: [
      {
        risk: 'Dock Leveller or Roller Shutter Jam',
        impact: 'Blocked loading bays delaying HGV turnaround and SLA penalties.',
        mitigation: 'Quarterly hydraulic and mechanical door PPM plus rapid reactive callout.',
      },
      {
        risk: 'Yard Drainage & Gutter Flooding',
        impact: 'Standing water in loading aprons and internal stock damage.',
        mitigation: 'Semi-annual gully clearance and aerial drone roof surveys.',
      },
      {
        risk: 'High-Bay Lighting Failure',
        impact: 'Unsafe forklift picking aisles and reduced night-shift productivity.',
        mitigation: 'Planned LED driver/luminaire maintenance and emergency lighting logs.',
      },
    ],
    faqs: [
      {
        question: 'Can TAFM maintain dock levellers and rapid-roll doors?',
        answer: 'Yes. Planned preventative maintenance and LOLER inspections for dock levellers, scissor lifts, and industrial doors are core to our logistics scope.',
      },
      {
        question: 'How do you inspect expansive warehouse roofs?',
        answer: 'We deploy CAA-authorised drone roof surveys to inspect membranes, skylights, and gutters without disrupting yard traffic.',
      },
    ],
  },
  'warehouse-facilities-management': {
    image: '/images/tafm-manchester-commercial-estates.webp',
    imageAlt: 'TAFM large-format warehousing and regional distribution facilities management',
    operationalStatement:
      'Large-format storage estates require consistent statutory compliance, ambient temperature control, and high-level dust management across continuous shift patterns.',
    operationalRealities: [
      'Destratification fans, radiant heaters, and ambient climate control',
      'Sprinkler valve testing, fire alarms, and emergency egress lighting',
      'High-level racking dust removal and mechanical floor scrubbing',
      'External hardstanding, fencing, and winter gritting logs',
    ],
    systemGroups: DEFAULT_GROUPS,
    risks: [
      {
        risk: 'Sprinkler or Fire Alarm Impairment',
        impact: 'Insurer non-compliance and heightened fire risk in high-bay storage.',
        mitigation: 'Scheduled BS 5839 and sprinkler pump checks archived in TAFM CAFM.',
      },
      {
        risk: 'Winter Yard Ice & Slip Hazards',
        impact: 'Vehicle accidents and operative injuries during early-morning shifts.',
        mitigation: 'Automated temperature-triggered winter gritting with time-stamped logs.',
      },
      {
        risk: 'Roof Leak Over Stored Inventory',
        impact: 'Water-damaged stock and racking corrosion.',
        mitigation: 'Pre-winter drone roof condition surveys and gutter clearance.',
      },
    ],
    faqs: [
      {
        question: 'Does TAFM cover multi-site national warehousing portfolios?',
        answer: 'Yes. We coordinate regional mobile engineering teams across the UK under a single account manager and unified CAFM reporting.',
      },
    ],
  },
  'construction-facilities-management': {
    image: '/images/tafm-building-safety-facade.jpg',
    imageAlt: 'TAFM construction site facilities and pre-handover building commissioning',
    operationalStatement:
      'Phased developments need reliable site utilities, perimeter security, and clean digital asset registers ready for Day 1 managing agent handover.',
    operationalRealities: [
      'Site accommodation power, temporary water, and welfare cleaning',
      'Perimeter CCTV, access control turnstiles, and gatehouse security',
      'Builders cleans, sparkle cleans, and facade snagging',
      'Pre-handover QR asset tagging and TAFM CAFM onboarding',
    ],
    systemGroups: DEFAULT_GROUPS,
    risks: [
      {
        risk: 'Incomplete Compliance Pack at Handover',
        impact: 'Delayed practical completion and disputes with incoming managing agents.',
        mitigation: 'Structured CAFM asset onboarding and certificate verification prior to handover.',
      },
      {
        risk: 'Site Welfare & Utility Downtime',
        impact: 'Trade contractor delays and HSE welfare non-compliance.',
        mitigation: 'Scheduled site utility checks and dedicated welfare hygiene teams.',
      },
    ],
    faqs: [
      {
        question: 'Can TAFM transition a building from construction into live FM?',
        answer: 'Yes. We barcode-tag newly commissioned plant during practical completion and seamlessly move the estate onto a 52-week SFG20 PPM calendar.',
      },
    ],
  },
  'commercial-facilities-management': {
    image: '/images/tafm-atrium-corridor.jpg',
    imageAlt: 'TAFM commercial office atrium and multi-tenant workplace facilities management',
    operationalStatement:
      'Occupied corporate offices demand quiet, out-of-hours engineering, spotless front-of-house presentation, and transparent service-charge records.',
    operationalRealities: [
      'HVAC comfort, indoor air quality, and chiller/AHU maintenance',
      'Out-of-hours EICR fixed-wire testing and emergency lighting',
      'Daily reception, washroom, and common-parts contract cleaning',
      'Access control, turnstiles, and fire-alarm release testing',
    ],
    systemGroups: DEFAULT_GROUPS,
    risks: [
      {
        risk: 'HVAC Comfort Complaints Across Tenanted Floors',
        impact: 'Occupant dissatisfaction and landlord service-charge disputes.',
        mitigation: 'Quarterly AHU/FCU servicing, BMS set-point tuning, and TM44 audits.',
      },
      {
        risk: 'Lapsed Statutory Certificates During Contractor Changeover',
        impact: 'Landlord insurance exposure and audit failures.',
        mitigation: 'Centralised TAFM CAFM certificate tracking with automated renewal alerts.',
      },
    ],
    faqs: [
      {
        question: 'How does TAFM support commercial managing agents?',
        answer: 'We provide transparent asset-level job sheets, consolidated monthly compliance dashboards, and clear planned vs reactive cost tracking for service-charge budgets.',
      },
    ],
  },
  'retail-facilities-management': {
    image: '/images/tafm-commercial-reception-cleaning.jpg',
    imageAlt: 'TAFM retail park and shopping centre public realm facilities management',
    operationalStatement:
      'Extended 7-day trading and high public footfall mean heavy plant works, facade cleaning, and shutter repairs must finish before store opening.',
    operationalRealities: [
      'Public realm life safety, emergency egress, and fire alarm testing',
      'Retail unit HVAC, chillers, and mall climate control',
      'Car park surface care, gully clearance, and external lighting',
      'Rapid response glazing, roller shutter, and access triage',
    ],
    systemGroups: DEFAULT_GROUPS,
    risks: [
      {
        risk: 'Car Park or Public Walkway Slip Hazard',
        impact: 'Public liability claims and reduced shopper footfall.',
        mitigation: 'Scheduled sweeping, gully clearance, and automated winter gritting.',
      },
      {
        risk: 'Storefront Shutter or Glazing Failure',
        impact: 'Lost trading hours and overnight security exposure.',
        mitigation: 'Out-of-hours reactive attendance and emergency make-safe glazing.',
      },
    ],
    faqs: [
      {
        question: 'Do TAFM engineers work before store opening hours?',
        answer: 'Yes. All noisy, invasive, or high-level works are scheduled strictly outside your retail trading hours.',
      },
    ],
  },
  'healthcare-facilities-management': {
    image: '/images/tafm-potable-water-booster-pump.jpg',
    imageAlt: 'TAFM healthcare water hygiene and clinical plant facilities management',
    operationalStatement:
      'Clinical and care environments leave zero margin for missed water hygiene sampling, ventilation pressure drift, or backup power failures.',
    operationalRealities: [
      'HTM-aligned Legionella water hygiene and UKAS sampling',
      'Critical ventilation, HEPA filtration, and pressure differentials',
      'Standby generator and UPS load verification',
      'DBS-checked engineering and clinical hygiene teams',
    ],
    systemGroups: DEFAULT_GROUPS,
    risks: [
      {
        risk: 'Waterborne Pathogen / Legionella Detection',
        impact: 'Immediate clinical risk and CQC / HSE regulatory intervention.',
        mitigation: 'Strict ACOP L8 & HTM 04-01 temperature monitoring, TMV3 servicing, and flushing.',
      },
      {
        risk: 'Backup Power or UPS Failure',
        impact: 'Loss of critical clinical equipment during mains outage.',
        mitigation: 'Scheduled generator run tests, fuel polishing, and UPS battery checks.',
      },
    ],
    faqs: [
      {
        question: 'Are TAFM engineers DBS-checked for healthcare sites?',
        answer: 'Yes. Personnel attending clinical, care, and educational estates hold enhanced DBS clearance and site-specific infection control briefings.',
      },
    ],
  },
  'education-facilities-management': {
    image: '/images/tafm-grounds-maintenance-estate.jpg',
    imageAlt: 'TAFM university campus and education estate facilities management',
    operationalStatement:
      'Multi-building campuses compress a full year of invasive statutory testing and fabric overhauls into tight term-break turnaround windows.',
    operationalRealities: [
      'Statutory compliance registers (Gas, EICR, Legionella, Fire, Asbestos)',
      'Classroom and lecture theatre ventilation and heating plant',
      'Summer and half-term turnaround fabric repairs and deep cleans',
      'DBS-checked site engineers and safeguarding protocols',
    ],
    systemGroups: DEFAULT_GROUPS,
    risks: [
      {
        risk: 'Boiler Failure During Winter Term',
        impact: 'Classroom closures and safeguarding disruption.',
        mitigation: 'Pre-autumn boiler servicing, combustion checks, and priority reactive cover.',
      },
      {
        risk: 'Missed Term-Break Maintenance Window',
        impact: 'Invasive electrical or fabric works delayed by another full term.',
        mitigation: 'Forward 52-week SFG20 planning locked to academic holiday calendars.',
      },
    ],
    faqs: [
      {
        question: 'How does TAFM plan around academic terms?',
        answer: 'We map all invasive EICR, boiler, and fabric works into Easter, summer, and half-term windows months in advance.',
      },
    ],
  },
  'hotel-facilities-management': {
    image: '/images/tafm-washroom-hygiene.jpg',
    imageAlt: 'TAFM hotel and hospitality facilities management and washroom standards',
    operationalStatement:
      '24-hour guest occupancy requires discreet, behind-the-scenes engineering for hot water, kitchen gas interlocks, and room climate control.',
    operationalRealities: [
      'Domestic hot water calorifiers, booster pumps, and commercial boilers',
      'Commercial kitchen gas safety (CP42), extraction, and grease traps',
      'Guest-room HVAC servicing and corridor fabric maintenance',
      'Leisure and spa water hygiene monitoring',
    ],
    systemGroups: DEFAULT_GROUPS,
    risks: [
      {
        risk: 'Loss of Domestic Hot Water',
        impact: 'Immediate guest complaints, refunds, and reputational damage.',
        mitigation: 'Planned calorifier and booster pump PPM plus rapid out-of-hours cover.',
      },
      {
        risk: 'Kitchen Extraction or Gas Interlock Fault',
        impact: 'Suspension of food and beverage service.',
        mitigation: 'BESA TR19-aligned duct cleaning and annual Gas Safe CP42 checks.',
      },
    ],
    faqs: [
      {
        question: 'Can TAFM maintain commercial kitchen gas and extraction?',
        answer: 'Yes. Gas Safe registered engineers inspect kitchen interlocks and appliances, while specialist teams clean canopies and ductwork.',
      },
    ],
  },
  'arena-facilities-management': {
    image: '/images/tafm-london-aerial-survey.webp',
    imageAlt: 'TAFM stadium, arena, and major event venue facilities management',
    operationalStatement:
      'High-capacity venues require event-day standby engineering for crowd life safety and rapid plant turnarounds between fixtures.',
    operationalRealities: [
      'Crowd life safety, PA/VA, and emergency lighting duration testing',
      'Turnstile access control and perimeter barrier servicing',
      'High-capacity concourse HVAC, plumbing, and washrooms',
      'Dark-period major plant overhauls and aerial roof surveys',
    ],
    systemGroups: DEFAULT_GROUPS,
    risks: [
      {
        risk: 'Turnstile or Access Control Outage on Event Day',
        impact: 'Gate congestion and crowd safety delays.',
        mitigation: 'Pre-event system checks and on-site standby M&E technicians.',
      },
      {
        risk: 'Concourse Plumbing or Washroom Failure Under Peak Load',
        impact: 'Severe spectator disruption during half-time intervals.',
        mitigation: 'Scheduled booster pump, drainage, and washroom PPM between events.',
      },
    ],
    faqs: [
      {
        question: 'Does TAFM provide event-day standby engineering?',
        answer: 'Yes. We align planned maintenance to dark periods and provide dedicated standby engineers during live fixtures and concerts.',
      },
    ],
  },
};
