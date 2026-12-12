export interface ServiceAssetGroup {
  title: string;
  subtitle: string;
  assets: string[];
}

export interface ServiceFaqItem {
  question: string;
  answer: string;
}

export interface ServiceRichProfile {
  editorialHeading: string;
  editorialParagraphs: string[];
  assetGroups: ServiceAssetGroup[];
  faqs: ServiceFaqItem[];
}

const HARD_FM_ASSETS: ServiceAssetGroup[] = [
  {
    title: 'Primary Building Plant',
    subtitle: 'Core Mechanical & Electrical',
    assets: [
      'HV & LV switchgear and main distribution boards',
      'Commercial boilers, CHP units, and circulation pumps',
      'Air handling units (AHUs), chillers, and cooling towers',
      'VRV / VRF air conditioning and close-control plant',
      'Sub-metering, UPS, and standby generator systems',
    ],
  },
  {
    title: 'Statutory & Life Safety',
    subtitle: 'Evidenced Certification',
    assets: [
      'Periodic fixed-wire testing (EICR) under BS 7671',
      'Commercial gas safety inspections (CP42 / CP15)',
      'BS 5839 fire detection panels and smoke vents',
      'BS 5266 emergency lighting duration testing',
      'ACOP L8 Legionella monitoring and F-Gas leak logs',
    ],
  },
  {
    title: 'Controls & Distribution',
    subtitle: 'BMS & Infrastructure',
    assets: [
      'Building Management System (BMS) controllers and sensors',
      'Booster pump sets, pressurisation units, and calorifiers',
      'Three-phase power, busbar risers, and lighting controls',
      'Thermostatic mixing valves (TMVs) and backflow preventers',
      'Commercial EV charging and external yard lighting',
    ],
  },
];

const SOFT_FM_ASSETS: ServiceAssetGroup[] = [
  {
    title: 'Workplace & Hygiene Environments',
    subtitle: 'Daily & Periodic Care',
    assets: [
      'Corporate receptions, open-plan offices, and meeting suites',
      'Washrooms, changing facilities, and welfare blocks',
      'Commercial kitchens, tea points, and canteen areas',
      'High-traffic stone, vinyl, and carpeted floor surfaces',
      'Touchpoint sanitisation and COSHH-controlled chemical stores',
    ],
  },
  {
    title: 'External Estates & Security',
    subtitle: 'Public Realm & Access',
    assets: [
      'Car parks, loading yards, gullies, and perimeter fencing',
      'Landscaped borders, trees, and winter gritting routes',
      'Automated barriers, turnstiles, and keycard access points',
      'IP CCTV cameras, ANPR lanes, and gatehouse posts',
      'Commercial waste compounds and recycling streams',
    ],
  },
  {
    title: 'Specialist & High-Level Hygiene',
    subtitle: 'Industrial & Difficult Access',
    assets: [
      'Production line steelwork, ducting, and high-bay racking',
      'Confined-space tanks, interceptors, and sumps',
      'Internal atria, curtain wall glazing, and cladding',
      'Factory shutdown degreasing and floor preparation',
      'Clinical and cleanroom sanitation zones',
    ],
  },
];

const SPECIALIST_ACCESS_ASSETS: ServiceAssetGroup[] = [
  {
    title: 'Facade & Envelope Access',
    subtitle: 'IRATA & BMU Systems',
    assets: [
      'High-rise curtain walling, glazing, and mastic joints',
      'Rain-screen cladding, terracotta panels, and stonework',
      'Building Maintenance Unit (BMU) cradles and roof rigs',
      'Mansafe systems, eyebolts, and fall-arrest anchors',
      'High-level signage, lightning protection, and gutters',
    ],
  },
  {
    title: 'Heavy Lifting & Plant Swaps',
    subtitle: 'BS 7121 Contract Lifts',
    assets: [
      'Rooftop chillers, AHUs, and dry air coolers',
      'Standby diesel generators and acoustic enclosures',
      'Restricted-access city-centre crane and HIAB setups',
      'Structural steelwork, flues, and modular plant skids',
      'Out-of-hours road closures and traffic management',
    ],
  },
  {
    title: 'Aerial Survey & Diagnostics',
    subtitle: 'CAA Commercial Drone Ops',
    assets: [
      'Flat, pitched, and metal-clad commercial roof planes',
      'Radiometric thermal moisture and heat-loss mapping',
      'Commercial rooftop Solar PV array thermography',
      'Georeferenced site orthomosaics and 3D reality models',
      'Capital works milestone and dilapidation archives',
    ],
  },
];

export const SERVICE_RICH_PROFILES: Record<string, ServiceRichProfile> = {
  'mechanical-electrical': {
    editorialHeading: 'Commercial Mechanical & Electrical Engineering Across the UK',
    editorialParagraphs: [
      'TAFM delivers integrated commercial mechanical and electrical (M&E) engineering for corporate offices, industrial plants, logistics hubs, and multi-site retail estates across the UK. Rather than splitting electrical testing, HVAC servicing, and mechanical plant repairs across disconnected subcontractors, our teams manage the full building services lifecycle under one accountable contract.',
      'Every M&E programme begins with an on-site physical asset condition audit. Each distribution board, pump set, chiller, and boiler is barcoded into the TAFM CAFM Portal and mapped against SFG20 task specifications, ensuring statutory compliance certificates, thermal imaging reports, and reactive fault histories remain immediately accessible for landlord and insurer audits.',
    ],
    assetGroups: HARD_FM_ASSETS,
    faqs: [
      {
        question: 'What mechanical and electrical systems does TAFM maintain?',
        answer:
          'TAFM maintains HV/LV switchgear, distribution boards, commercial boilers, chillers, air handling units, booster pump sets, emergency lighting, BMS controls, and general building power and lighting across commercial and industrial estates.',
      },
      {
        question: 'Are your electrical and gas engineers appropriately accredited?',
        answer:
          'Yes. Electrical installations and EICR testing are executed by NICEIC approved contractors, commercial gas works are carried out by Gas Safe registered engineers, and refrigeration works are handled by certified F-Gas / REFCOM specialists.',
      },
      {
        question: 'How does TAFM handle out-of-hours M&E shutdowns and testing?',
        answer:
          'Invasive testing such as fixed-wire EICR isolation and main switchgear servicing is scheduled outside core trading or occupancy hours, coordinated with your site team to avoid operational disruption.',
      },
      {
        question: 'Where are M&E compliance certificates stored?',
        answer:
          'All EICR reports, Gas Safe records, thermal imaging surveys, and job completion sheets are archived against the physical asset inside the TAFM CAFM Portal.',
      },
    ],
  },
  ppm: {
    editorialHeading: 'Asset-Led Planned Preventative Maintenance (PPM)',
    editorialParagraphs: [
      'Effective Planned Preventative Maintenance eliminates the guesswork and spiralling callout costs of reactive-only building care. TAFM builds every 52-week PPM programme from a physical, barcoded asset survey rather than a generic spreadsheet template, ensuring every task matches the exact plant installed on your site.',
      'By aligning maintenance routines with SFG20 industry standards and UK statutory inspection intervals, TAFM extends equipment lifespan, reduces unexpected plant stoppages, and keeps EICR, Gas Safe, Legionella, F-Gas, and Fire Risk compliance continuously audit-ready.',
    ],
    assetGroups: HARD_FM_ASSETS,
    faqs: [
      {
        question: 'How does TAFM build a 52-week PPM schedule?',
        answer:
          'We begin with an on-site asset condition survey, barcode-tagging equipment and logging make, model, serial number, and condition into the TAFM CAFM Portal. We then map each asset to SFG20 task definitions and statutory intervals.',
      },
      {
        question: 'What is the difference between statutory and non-statutory PPM?',
        answer:
          'Statutory PPM covers legally mandated inspections such as Gas Safe checks, EICR fixed-wire testing, emergency lighting, TM44, and ACOP L8 water hygiene. Non-statutory PPM covers manufacturer and SFG20 servicing that preserves equipment efficiency and warranties.',
      },
      {
        question: 'Can TAFM take over PPM across a multi-region UK portfolio?',
        answer:
          'Yes. We coordinate multi-site portfolios centrally through our operations desk with regional mobile engineering teams, providing unified monthly compliance reporting across every property.',
      },
      {
        question: 'How does PPM reduce reactive callout spend?',
        answer:
          'Routine servicing identifies worn belts, fouled coils, leaking seals, and failing bearings before they cause critical plant outages, reducing emergency out-of-hours callouts and unplanned downtime.',
      },
    ],
  },
  'hvac-contractor': {
    editorialHeading: 'Commercial HVAC, Air Conditioning & Ventilation Services',
    editorialParagraphs: [
      'Commercial heating, ventilation, and air conditioning (HVAC) systems account for a significant share of both building energy consumption and occupant comfort complaints. TAFM maintains chillers, air handling units (AHUs), VRF/VRV heat recovery systems, and split AC units across offices, laboratories, retail centres, and industrial facilities.',
      'All refrigerant handling and leak checks are delivered by certified F-Gas and REFCOM registered engineers, alongside BESA DW144/DW145-aligned ductwork hygiene, fire damper drop testing, and statutory TM44 energy inspections for systems over 12 kW.',
    ],
    assetGroups: HARD_FM_ASSETS,
    faqs: [
      {
        question: 'What types of commercial HVAC plant does TAFM service?',
        answer:
          'We service VRF/VRV systems, split and multi-split AC units, rooftop packaged units, air and water-cooled chillers, AHUs, fan coil units, and commercial ventilation ductwork.',
      },
      {
        question: 'Do you manage F-Gas registers and TM44 inspections?',
        answer:
          'Yes. Our F-Gas / REFCOM certified engineers maintain statutory refrigerant leak logs, and we coordinate 5-yearly TM44 air conditioning energy inspections with practical efficiency recommendations.',
      },
      {
        question: 'Can TAFM clean ductwork and test fire dampers?',
        answer:
          'Yes. Ventilation and ductwork hygiene plus fire damper drop testing are delivered in alignment with BESA DW144 and DW145 standards, with photographic before-and-after evidence.',
      },
      {
        question: 'How do you handle emergency cooling or heating failure?',
        answer:
          'Our operations desk dispatches regional HVAC engineers according to agreed site priority bands, carrying common diagnostic equipment and components to restore climate control promptly.',
      },
    ],
  },
  'plumbing-gas': {
    editorialHeading: 'Commercial Plumbing, Heating Plant & Water Hygiene',
    editorialParagraphs: [
      'From commercial boiler rooms and cold-water booster sets to drainage, thermostatic mixing valves, and ACOP L8 Legionella control, TAFM keeps building water and gas infrastructure safe, efficient, and compliant.',
      'All non-domestic gas pipework, boilers, warm-air heaters, and catering interlocks are inspected and serviced by Gas Safe registered engineers, while our water hygiene specialists manage written schemes of control, monthly sentinel temperature checks, and UKAS-accredited sampling.',
    ],
    assetGroups: HARD_FM_ASSETS,
    faqs: [
      {
        question: 'What commercial gas certifications does TAFM provide?',
        answer:
          'All commercial gas works are carried out by Gas Safe registered contractors, issuing non-domestic CP42 / CP15 safety records, tightness testing logs, and combustion analyser reports.',
      },
      {
        question: 'How does TAFM manage ACOP L8 Legionella compliance?',
        answer:
          'We conduct Legionella risk assessments, maintain written schemes of control, perform monthly sentinel tap temperature monitoring, clean and chlorinate water storage tanks, and archive UKAS lab results in TAFM CAFM.',
      },
      {
        question: 'Do you service commercial booster pumps and calorifiers?',
        answer:
          'Yes. Planned maintenance covers cold-water booster sets, pressurisation units, expansion vessels, calorifiers, and TMV3 thermostatic mixing valves.',
      },
      {
        question: 'Can TAFM respond to urgent leaks or boiler lockouts?',
        answer:
          'Yes. Contracted sites receive out-of-hours reactive attendance for burst pipes, drainage blockages, and heating plant failures based on agreed priority SLAs.',
      },
    ],
  },
  'fire-emergency-systems': {
    editorialHeading: 'Fire Detection, Emergency Lighting & Life Safety Compliance',
    editorialParagraphs: [
      'Life safety compliance allows zero margin for missed intervals or incomplete paperwork. TAFM coordinates statutory inspection, testing, and remedial engineering for fire alarm panels, emergency lighting arrays, smoke ventilation, dry risers, and access-control fire interfaces.',
      'Every monthly functional check, semi-annual BS 5839 fire alarm service, and annual 3-hour BS 5266 emergency lighting discharge test is logged digitally in the TAFM CAFM Portal, giving Responsible Persons clear evidence for fire authority and insurer audits.',
    ],
    assetGroups: HARD_FM_ASSETS,
    faqs: [
      {
        question: 'Which British Standards govern TAFM fire and emergency testing?',
        answer:
          'Fire detection and alarm systems are serviced to BS 5839-1, emergency lighting to BS 5266-1, and fire extinguishers and risers to BS 5306 / BS 9990.',
      },
      {
        question: 'Do you test fire-alarm interfaces with access control and HVAC?',
        answer:
          'Yes. Cause-and-effect testing verifies that magnetic door locks release, AHU dampers close, and lifts ground correctly upon fire alarm activation.',
      },
      {
        question: 'Can TAFM carry out Fire Risk Assessments and remedial works?',
        answer:
          'Yes. We coordinate annual Fire Risk Assessments under the Regulatory Reform (Fire Safety) Order 2005 and execute resulting remedial actions such as fire door repairs and compartmentation.',
      },
      {
        question: 'How are failed emergency light fittings handled?',
        answer:
          'Defective luminaires or batteries identified during monthly flick tests or annual 3-hour duration tests are logged directly for swift replacement and re-certification.',
      },
    ],
  },
  'building-maintenance': {
    editorialHeading: 'Commercial Building Fabric & Structural Maintenance',
    editorialParagraphs: [
      'Preserving the external envelope and internal finish of a commercial property prevents minor weather or wear defects from escalating into costly capital repairs. TAFM delivers planned fabric inspections and multi-trade reactive maintenance across roofs, glazing, cladding, joinery, and internal common parts.',
      'Whether maintaining multi-let office receptions, repairing warehouse dock levellers and roller shutters, or carrying out dilapidation make-good works, our SSIP and CHAS pre-qualified supply chain works cleanly around live building operations.',
    ],
    assetGroups: HARD_FM_ASSETS,
    faqs: [
      {
        question: 'What trades are covered under TAFM building fabric maintenance?',
        answer:
          'Fabric maintenance covers roofing and guttering, glazing, carpentry and joinery, suspended ceilings, commercial flooring, plastering, decorating, masonry, and industrial doors/shutters.',
      },
      {
        question: 'Do you handle pre-winter roof and gutter maintenance?',
        answer:
          'Yes. We combine scheduled gutter clearance with high-level drone roof surveys to identify membrane splits, ponding, and blocked outlets before heavy rainfall.',
      },
      {
        question: 'Can TAFM support tenant fit-outs and dilapidation works?',
        answer:
          'Yes. We undertake minor capital works, office reconfigurations, communal area refurbishments, and end-of-lease make-good programmes.',
      },
      {
        question: 'How are fabric works coordinated in occupied buildings?',
        answer:
          'Noisy or dusty works are scheduled outside core occupancy hours, backed by site-specific risk assessments, method statements, and dust/noise containment.',
      },
    ],
  },
  'hard-services': {
    editorialHeading: 'Single-Contract Hard Facilities Management Across the UK',
    editorialParagraphs: [
      'TAFM Hard FM consolidates mechanical, electrical, HVAC, commercial gas, water hygiene, life safety, and building fabric under a single, accountable contract. Instead of managing separate M&E, HVAC, and fabric vendors who each pass blame during a plant fault, your estate receives one named account manager and one unified compliance calendar.',
      'Built on physical asset condition surveys and SFG20 standards, our Hard FM model gives landlords, managing agents, and corporate occupiers transparent lifecycle visibility via the TAFM CAFM Portal.',
    ],
    assetGroups: HARD_FM_ASSETS,
    faqs: [
      {
        question: 'What is included in a TAFM Hard FM contract?',
        answer:
          'A Hard FM contract integrates M&E engineering, HVAC, boilers and plumbing, fixed-wire and statutory testing, fire and life safety systems, building fabric, and out-of-hours reactive support.',
      },
      {
        question: 'How does TAFM price a Hard FM contract?',
        answer:
          'Every proposal starts with a physical asset condition audit rather than guesswork, ensuring your fixed PPM fee and SLA structure reflect the actual equipment on site.',
      },
      {
        question: 'Do you support multi-site UK commercial portfolios?',
        answer:
          'Yes. TAFM operates nationally through regional engineering operations, delivering consistent standards and consolidated monthly CAFM reporting across all locations.',
      },
      {
        question: 'Can Hard FM be combined with Soft FM cleaning and security?',
        answer:
          'Yes. TAFM delivers Total Integrated FM combining both Hard and Soft services under one contract and one invoice.',
      },
    ],
  },
  'working-at-height-rope-access-bmu': {
    editorialHeading: 'IRATA Rope Access, BMU Operations & Difficult-Access Engineering',
    editorialParagraphs: [
      'High-rise glazing, facade cladding, atrium steelwork, and rooftop plant often require access methods where traditional scaffolding is prohibitively expensive or disruptive to public realm footfall. TAFM deploys IRATA-certified rope access technicians and Building Maintenance Unit (BMU) specialists across the UK.',
      'From emergency make-safe glazing and mastic resealing to structural banner rigging, eyebolt testing, and high-level facade cleaning, every operation is planned with comprehensive RAMS and rescue procedures.',
    ],
    assetGroups: SPECIALIST_ACCESS_ASSETS,
    faqs: [
      {
        question: 'Why choose IRATA rope access over scaffolding or MEWPs?',
        answer:
          'IRATA rope access sets up rapidly with minimal ground footprint, avoiding costly pavement licences, road closures, and prolonged visual obstruction to building entrances.',
      },
      {
        question: 'What tasks can TAFM rope access technicians perform?',
        answer:
          'Our teams carry out high-level facade and glazing cleaning, cladding repairs, sealant replacement, bird-proofing, gutter clearance, and structural inspections.',
      },
      {
        question: 'Do you manage BMU cradle operations and mansafe testing?',
        answer:
          'Yes. We coordinate Building Maintenance Unit operations alongside statutory LOLER inspections and annual eyebolt, mansafe, and fall-arrest anchor certification.',
      },
      {
        question: 'How is safety managed for working at height?',
        answer:
          'Every task is governed by site-specific risk assessments, method statements, exclusion zones, and dedicated IRATA Level 3 rescue supervision.',
      },
    ],
  },
  'cleaning-services': {
    editorialHeading: 'Commercial Office, Retail & Contract Cleaning',
    editorialParagraphs: [
      'Workplace presentation directly shapes occupant wellbeing, tenant retention, and client perception. TAFM provides vetted, COSHH-compliant contract cleaning teams for corporate offices, multi-let receptions, retail centres, and educational campuses.',
      'By coordinating Soft FM cleaning schedules alongside our Hard FM engineering teams, deep cleans, floor polishing, and washroom servicing happen quietly around maintenance access windows without interrupting daily business.',
    ],
    assetGroups: SOFT_FM_ASSETS,
    faqs: [
      {
        question: 'What commercial cleaning schedules does TAFM offer?',
        answer:
          'We deliver early-morning, evening, and daytime janitorial cleaning programmes tailored to building footfall, occupancy density, and client operating hours.',
      },
      {
        question: 'Are TAFM cleaning operatives vetted and COSHH trained?',
        answer:
          'Yes. All site operatives are vetted, trained in COSHH chemical safety and colour-coded hygiene zoning, and supervised by regional Soft FM managers.',
      },
      {
        question: 'Do you provide periodic floor care and carpet extraction?',
        answer:
          'Yes. Periodic deep cleans include hard floor stripping and sealing, rotary buffing, commercial carpet hot-water extraction, and high-level internal dusting.',
      },
      {
        question: 'Can cleaning be bundled with washroom and waste services?',
        answer:
          'Yes. TAFM integrates daily cleaning, washroom consumable replenishment, feminine hygiene, waste segregation, and pest control under one Soft FM scope.',
      },
    ],
  },
  'industrial-cleaning': {
    editorialHeading: 'Industrial Shutdowns, High-Level & Process Plant Cleaning',
    editorialParagraphs: [
      'Manufacturing plants, food-grade facilities, and high-bay warehouses accumulate airborne dust, oil mist, and process residues in areas ordinary office cleaners cannot reach. TAFM delivers specialist industrial cleaning during planned production shutdowns and changeover windows.',
      'Our trained operatives hold confined-space, IPAF, and PASMA certifications to safely clean high-level steelwork, racking, extraction ductwork, machinery bays, and oil-stained concrete floors.',
    ],
    assetGroups: SOFT_FM_ASSETS,
    faqs: [
      {
        question: 'What is included in an industrial shutdown clean?',
        answer:
          'Shutdown cleans cover high-level roof truss and lighting vacuuming, machinery degreasing, extraction duct cleaning, wall washing, and mechanical floor scrubbing.',
      },
      {
        question: 'Can TAFM work inside confined spaces such as tanks and sumps?',
        answer:
          'Yes. We deploy confined-space certified teams with gas monitoring, tripod/winch rescue equipment, and full permit-to-work governance.',
      },
      {
        question: 'Do you clean high-bay warehouse racking and cladding?',
        answer:
          'Yes. Using MEWPs and specialist HEPA industrial vacuums, we remove high-level dust and debris without contaminating stored inventory.',
      },
      {
        question: 'How do you schedule cleans around 24-hour production?',
        answer:
          'Our operations team aligns cleaning shifts precisely with planned maintenance shutdowns, weekend windows, or line-by-line changeover schedules.',
      },
    ],
  },
  'security-services': {
    editorialHeading: 'Commercial Security, Access Control & CCTV Systems',
    editorialParagraphs: [
      'Protecting commercial property requires both reliable electronic security infrastructure and disciplined physical presence. TAFM installs, maintains, and coordinates IP CCTV, biometric and keycard access control, ANPR perimeter barriers, and SIA-licensed guarding.',
      'Because electronic access control interfaces directly with building life safety systems, TAFM integrates mandatory fire-alarm door release testing into your unified compliance calendar.',
    ],
    assetGroups: SOFT_FM_ASSETS,
    faqs: [
      {
        question: 'What electronic security systems does TAFM maintain?',
        answer:
          'We install and maintain IP CCTV networks, door entry intercoms, keycard and biometric access control, turnstiles, intruder alarms, and automated car park barriers.',
      },
      {
        question: 'Do you provide SIA-licensed manned guarding and keyholding?',
        answer:
          'Yes. We coordinate SIA-licensed static guarding, front-of-house security concierge, mobile patrols, and alarm response keyholding across UK sites.',
      },
      {
        question: 'How are access control systems tested alongside fire alarms?',
        answer:
          'During scheduled fire alarm testing, our engineers verify that all fail-safe magnetic locks and turnstiles release automatically for safe emergency egress.',
      },
      {
        question: 'Can security systems be integrated across multi-site estates?',
        answer:
          'Yes. We support networked access control and CCTV architectures enabling centralised credential management across regional offices and warehouses.',
      },
    ],
  },
  'grounds-maintenance': {
    editorialHeading: 'Commercial Grounds Maintenance, Landscaping & Winter Gritting',
    editorialParagraphs: [
      'External business parks, logistics yards, and retail car parks are the first point of contact for visitors and the frontline for slip-and-trip liability. TAFM delivers year-round grounds maintenance, mechanical sweeping, gully clearance, and proactive winter gritting.',
      'Every winter gritting attendance is triggered by local road-surface temperature thresholds and logged with time-stamped digital records inside the TAFM CAFM Portal.',
    ],
    assetGroups: SOFT_FM_ASSETS,
    faqs: [
      {
        question: 'What does a TAFM grounds maintenance contract cover?',
        answer:
          'Schedules include grass cutting, shrub and hedge pruning, weed control, litter picking, leaf clearance, car park sweeping, and external drainage gully clearing.',
      },
      {
        question: 'How does TAFM manage winter gritting and snow clearance?',
        answer:
          'We monitor regional weather forecasts and deploy gritting teams automatically when road temperatures approach freezing, logging every visit digitally for liability records.',
      },
      {
        question: 'Do you maintain car park surfaces and external lighting?',
        answer:
          'Yes. Alongside soft landscaping, our teams handle pothole repairs, white-line remarking, barrier upkeep, and external bollard and floodlighting maintenance.',
      },
      {
        question: 'Can grounds care be combined with internal building services?',
        answer:
          'Yes. External estates are managed alongside internal Hard and Soft FM under one contract and one account manager.',
      },
    ],
  },
  'mobile-crane-hire': {
    editorialHeading: 'BS 7121 Contract Crane Lifts & Rooftop Plant Replacement',
    editorialParagraphs: [
      'Replacing rooftop chillers, air handling units, or standby generators on occupied commercial buildings requires precision lift engineering. TAFM manages complete BS 7121 contract lifts from initial site survey and structural ground-bearing checks to road closures and crane rigging.',
      'By combining crane lifting with our in-house HVAC and M&E engineering teams, decommissioning, lifting, re-piping, and commissioning happen in one tightly coordinated out-of-hours window.',
    ],
    assetGroups: SPECIALIST_ACCESS_ASSETS,
    faqs: [
      {
        question: 'What is a BS 7121 contract lift?',
        answer:
          'Under a contract lift, TAFM takes full responsibility for planning the lift, supplying the Appointed Person, crane, slinger/signallers, method statements, and lift insurance.',
      },
      {
        question: 'Can TAFM arrange city-centre road closures and permits?',
        answer:
          'Yes. We coordinate local authority road closures, pavement suspension permits, traffic management, and out-of-hours Sunday lift windows.',
      },
      {
        question: 'Do you handle the M&E disconnection and reconnection too?',
        answer:
          'Yes. Our HVAC and electrical engineers isolate, crane-lift, position, reconnect, pressure-test, and recommission replacement plant end to end.',
      },
      {
        question: 'What crane sizes and HIAB vehicles are available?',
        answer:
          'We deploy compact city cranes, all-terrain mobile cranes, spider cranes for tight courtyards, and lorry-mounted HIABs across the UK.',
      },
    ],
  },
  'washroom-management': {
    editorialHeading: 'Commercial Washroom Servicing, Hygiene & Waste Management',
    editorialParagraphs: [
      'High-footfall washrooms in corporate offices, retail centres, and hospitality venues demand discreet, reliable servicing. TAFM provides scheduled sanitary waste collection, air care, touch-free dispensers, consumable replenishment, and periodic pipework descaling.',
      'All sanitary and clinical waste collections are executed by licensed carriers with full digital Duty of Care waste transfer notes archived in the TAFM CAFM Portal.',
    ],
    assetGroups: SOFT_FM_ASSETS,
    faqs: [
      {
        question: 'What is included in a TAFM washroom management service?',
        answer:
          'Services include sanitary bin exchanges, nappy and clinical waste disposal, air-care units, soap and paper dispensers, urinal descaling, and deep sanitisation.',
      },
      {
        question: 'Do you provide Duty of Care waste transfer documentation?',
        answer:
          'Yes. Every collection generates compliant waste transfer notes archived digitally for environmental and statutory audits.',
      },
      {
        question: 'Can TAFM upgrade washrooms to touch-free fixtures?',
        answer:
          'Yes. Our plumbing and Soft FM teams supply and install sensor taps, automatic flush controls, and water-saving urinal management systems.',
      },
      {
        question: 'How often are washroom units serviced?',
        answer:
          'Service frequencies are tailored to building occupancy and footfall, ranging from weekly and fortnightly to monthly scheduled visits.',
      },
    ],
  },
  'soft-services': {
    editorialHeading: 'Integrated Soft Facilities Management for UK Estates',
    editorialParagraphs: [
      'TAFM Soft FM brings commercial cleaning, washroom hygiene, waste management, pest control, grounds maintenance, and security guarding into one coordinated operational plan. Rather than managing five separate local vendors, estate teams gain consistent service standards and a single point of contact.',
      'Our Soft FM managers work side by side with Hard FM engineering teams so cleaning, waste collections, and security patrols align smoothly with building maintenance schedules.',
    ],
    assetGroups: SOFT_FM_ASSETS,
    faqs: [
      {
        question: 'What services are covered by TAFM Soft FM?',
        answer:
          'Soft FM covers daily office and industrial cleaning, washroom hygiene, commercial waste and recycling, preventative pest control, grounds maintenance, and manned security.',
      },
      {
        question: 'How do you maintain consistent quality across multiple sites?',
        answer:
          'Regional Soft FM supervisors conduct scheduled quality audits logged with photographic scoring inside the TAFM CAFM Portal.',
      },
      {
        question: 'Does TAFM handle TUPE transfers for existing site staff?',
        answer:
          'Yes. During contract mobilisation, our HR and operations teams manage TUPE consultations smoothly to retain experienced site personnel.',
      },
      {
        question: 'Can we bundle Soft FM and Hard FM into one Total FM contract?',
        answer:
          'Yes. Combining both under TAFM Total Assured FM eliminates supplier friction and provides unified monthly reporting.',
      },
    ],
  },
};

export const DRONE_RICH_PROFILES: ServiceAssetGroup[] = SPECIALIST_ACCESS_ASSETS;
