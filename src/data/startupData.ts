export interface ValuePillar {
  id: string;
  title: string;
  description: string;
  iconName: 'globe' | 'trending' | 'shield' | 'clock';
}

export interface StartupFunction {
  id: string;
  title: string;
  summary: string;
  iconName: 'compass' | 'layers' | 'cpu' | 'users' | 'landmark' | 'plane';
  regionCoverage: string;
  deliverables: string[];
  slaMetric: string;
}

export interface AirportHub {
  code: string;
  city: string;
  country: string;
  region: string;
  timezoneOffset: number;
  hubName: string;
}

export type CabinClass = 'Business' | 'Premium Economy' | 'Economy';

export interface FlightOption {
  id: string;
  flightNumber: string;
  airline: string;
  originCode: string;
  destinationCode: string;
  departureMinutes: number; // minutes from 00:00 local origin time
  durationMinutes: number;
  stops: number;
  terminal: string;
  gate: string;
  aircraft: string;
  seatsByCabin: Record<CabinClass, number>;
  priceByCabin: Record<CabinClass, number>;
  cutoffMinutesBefore: number;
}

export interface RegionSector {
  id: string;
  name: string;
  hubsCount: string;
  airportCode: string;
  iconName: 'north-america' | 'europe' | 'apac' | 'mena' | 'latam' | 'africa' | 'nordics' | 'more';
}

export interface CaseStudy {
  id: string;
  sector: string;
  headline: string;
  summary: string;
  metricBadge: string;
  region: string;
  challenge: string;
  execution: string;
  outcome: string;
  visualTheme: 'supply' | 'fintech' | 'mobility';
}

export interface Testimonial {
  id: string;
  quote: string;
  name: string;
  role: string;
  company: string;
  initials: string;
}

export interface StartupEvent {
  id: string;
  title: string;
  city: string;
  country: string;
  region: 'North America' | 'Europe' | 'Asia-Pacific' | 'Middle East';
  venue: string;
  dateLabel: string;
  track: string;
  expectedFounders: string;
  summary: string;
  hubCode: string;
  recommendedOriginCode: string;
  recommendedDestCode: string;
}

export interface FlightCorridor {
  origin: string;
  destination: string;
  label: string;
}

export const CORRIDORS: FlightCorridor[] = [
  { origin: 'SFO', destination: 'IAD', label: 'SFO → IAD' },
  { origin: 'LHR', destination: 'IAD', label: 'LHR → IAD' },
  { origin: 'SFO', destination: 'LHR', label: 'SFO → LHR' },
  { origin: 'NYC', destination: 'SIN', label: 'NYC → SIN' },
  { origin: 'BLR', destination: 'DXB', label: 'BLR → DXB' },
  { origin: 'LHR', destination: 'FRA', label: 'LHR → FRA' },
  { origin: 'SIN', destination: 'NRT', label: 'SIN → NRT' },
  { origin: 'DXB', destination: 'SFO', label: 'DXB → SFO' },
];

export const VALUE_PILLARS: ValuePillar[] = [
  {
    id: 'global-reach',
    title: 'Global-First Execution',
    description: 'Synchronized startup operations across 24 international innovation hubs.',
    iconName: 'globe',
  },
  {
    id: 'measured-growth',
    title: 'Measured Scale',
    description: 'Data-backed expansion playbooks built for cross-border unit economics.',
    iconName: 'trending',
  },
  {
    id: 'compliant-ops',
    title: 'Compliant Infrastructure',
    description: 'Local entity setup, tax treaties, and employment compliance in every corridor.',
    iconName: 'shield',
  },
  {
    id: 'live-dispatch',
    title: 'Real-Time Flight Dispatch',
    description: 'Direct founder and engineering travel scheduling with next-flight standby.',
    iconName: 'clock',
  },
];

export const STARTUP_FUNCTIONS: StartupFunction[] = [
  {
    id: 'market-entry',
    title: 'Global Market Expansion',
    summary: 'Launch regional subsidiaries, localize pricing, and establish commercial pipelines across new continents.',
    iconName: 'compass',
    regionCoverage: 'North America · Europe · APAC',
    slaMetric: '21-Day Entity Launch',
    deliverables: [
      'Cross-border entity incorporation and local banking rails',
      'Regional go-to-market localization and enterprise compliance audits',
      'Local leadership recruiting and initial customer advisory boards',
    ],
  },
  {
    id: 'distributed-eng',
    title: 'Distributed Engineering Hubs',
    summary: 'Stand up follow-the-sun R&D centers with unified architecture standards and security governance.',
    iconName: 'cpu',
    regionCoverage: 'San Francisco · London · Bengaluru',
    slaMetric: '24/7 Sprint Handoff',
    deliverables: [
      'Follow-the-sun engineering pod topology across 3 timezones',
      'Zero-trust workstation provisioning and SOC 2 access controls',
      'Cross-hub release orchestration and incident command routing',
    ],
  },
  {
    id: 'supply-chain',
    title: 'Cross-Border Supply Chain',
    summary: 'Coordinate hardware manufacturing, customs clearance, and multi-port fulfillment without bottlenecks.',
    iconName: 'layers',
    regionCoverage: 'Shenzhen · Rotterdam · Austin',
    slaMetric: '38% Faster Customs Turnaround',
    deliverables: [
      'Dual-source vendor qualification and quality audit schedules',
      'Automated bonded warehouse inventory and tariff optimization',
      'Priority air-freight fallback routing during port congestion',
    ],
  },
  {
    id: 'talent-mobility',
    title: 'Global Talent & Visa Mobility',
    summary: 'Move technical founders, specialists, and leadership teams swiftly with streamlined visa sponsorship.',
    iconName: 'users',
    regionCoverage: '32 Partner Jurisdictions',
    slaMetric: '14-Day Visa Filing SLA',
    deliverables: [
      'Fast-track founder and O-1 / Global Talent visa petitions',
      'International payroll, equity tax equalization, and benefits',
      'Relocation logistics and executive housing coordination',
    ],
  },
  {
    id: 'treasury-capital',
    title: 'Multi-Currency Treasury',
    summary: 'Manage FX exposure, intercompany billing, and global investor reporting from one unified ledger.',
    iconName: 'landmark',
    regionCoverage: 'USD · EUR · GBP · SGD · AED',
    slaMetric: '99.4% FX Hedge Accuracy',
    deliverables: [
      'Automated multi-currency sweeping and intercompany transfer pricing',
      'Real-time runway modeling across regional operating entities',
      'Series A-D due-diligence data room and audit preparation',
    ],
  },
  {
    id: 'executive-aviation',
    title: 'Executive Flight Dispatch',
    summary: 'Track live ticket availability, departure countdowns, and automatic next-flight backup routes worldwide.',
    iconName: 'plane',
    regionCoverage: '8 Core Innovation Corridors',
    slaMetric: 'Next-Flight Auto-Rebooking',
    deliverables: [
      'Real-time seat inventory and booking cutoff countdowns',
      'Immediate next-available flight calculation across partner carriers',
      'Confirmed multi-leg team itineraries with mobile boarding passes',
    ],
  },
];

export const AIRPORT_HUBS: AirportHub[] = [
  { code: 'IAD', city: 'Washington, D.C.', country: 'United States', region: 'North America', timezoneOffset: -5, hubName: 'US Capital Policy & Tech Hub' },
  { code: 'SFO', city: 'San Francisco', country: 'United States', region: 'North America', timezoneOffset: -8, hubName: 'Silicon Valley Hub' },
  { code: 'NYC', city: 'New York', country: 'United States', region: 'North America', timezoneOffset: -5, hubName: 'Atlantic Capital Desk' },
  { code: 'LHR', city: 'London', country: 'United Kingdom', region: 'Europe', timezoneOffset: 0, hubName: 'EMEA Headquarters' },
  { code: 'FRA', city: 'Frankfurt', country: 'Germany', region: 'Europe', timezoneOffset: 1, hubName: 'DACH Industrial Hub' },
  { code: 'DXB', city: 'Dubai', country: 'UAE', region: 'Middle East', timezoneOffset: 4, hubName: 'MENA Venture Corridor' },
  { code: 'BLR', city: 'Bengaluru', country: 'India', region: 'Asia-Pacific', timezoneOffset: 5.5, hubName: 'South Asia Engineering' },
  { code: 'SIN', city: 'Singapore', country: 'Singapore', region: 'Asia-Pacific', timezoneOffset: 8, hubName: 'ASEAN FinTech Hub' },
  { code: 'NRT', city: 'Tokyo', country: 'Japan', region: 'Asia-Pacific', timezoneOffset: 9, hubName: 'East Asia Robotics' },
];

export const STARTUP_EVENTS: StartupEvent[] = [
  {
    id: 'evt-dc-summit',
    title: 'US Capital Tech & Policy Startup Summit',
    city: 'Washington, D.C.',
    country: 'United States',
    region: 'North America',
    venue: 'Walter E. Washington Convention Center',
    dateLabel: 'Dec 18 – Dec 20, 2026',
    track: 'GovTech · Dual-Use AI · Infrastructure',
    expectedFounders: '1,400+ Founders & VCs',
    summary: 'Flagship United States startup gathering in Washington connecting venture-backed AI, climate, and enterprise founders with federal and institutional partners.',
    hubCode: 'IAD',
    recommendedOriginCode: 'SFO',
    recommendedDestCode: 'IAD',
  },
  {
    id: 'evt-lhr-fintech',
    title: 'London Global FinTech & Scale Week',
    city: 'London',
    country: 'United Kingdom',
    region: 'Europe',
    venue: 'ExCeL London & Canary Wharf',
    dateLabel: 'Dec 21 – Dec 23, 2026',
    track: 'Cross-Border Payments · Treasury AI',
    expectedFounders: '2,100+ Delegates',
    summary: 'Europe’s premier cross-border startup expansion forum bringing Series A–D founders together with UK regulators and European capital syndicates.',
    hubCode: 'LHR',
    recommendedOriginCode: 'SFO',
    recommendedDestCode: 'LHR',
  },
  {
    id: 'evt-sin-deeptech',
    title: 'Singapore ASEAN DeepTech Venture Congress',
    city: 'Singapore',
    country: 'Singapore',
    region: 'Asia-Pacific',
    venue: 'Marina Bay Sands Expo Center',
    dateLabel: 'Jan 06 – Jan 08, 2027',
    track: 'Semiconductors · BioCompute · Robotics',
    expectedFounders: '1,850+ Builders',
    summary: 'APAC deep-tech showcase pairing Southeast Asian supply-chain partners and sovereign funds with US and global hardware startups.',
    hubCode: 'SIN',
    recommendedOriginCode: 'NYC',
    recommendedDestCode: 'SIN',
  },
  {
    id: 'evt-dxb-venture',
    title: 'Dubai MENA Sovereign Capital & Mobility Forum',
    city: 'Dubai',
    country: 'UAE',
    region: 'Middle East',
    venue: 'DIFC Gate Village Conference Hall',
    dateLabel: 'Jan 12 – Jan 14, 2027',
    track: 'Autonomous Mobility · Energy · Capital',
    expectedFounders: '1,200+ Executives',
    summary: 'High-velocity venture summit linking South Asian and European founders with Middle East institutional capital and regional headquarters programs.',
    hubCode: 'DXB',
    recommendedOriginCode: 'BLR',
    recommendedDestCode: 'DXB',
  },
  {
    id: 'evt-fra-industrial',
    title: 'Frankfurt European Industrial AI Summit',
    city: 'Frankfurt',
    country: 'Germany',
    region: 'Europe',
    venue: 'Messe Frankfurt Forum',
    dateLabel: 'Jan 19 – Jan 21, 2027',
    track: 'Manufacturing OEM · Edge Robotics',
    expectedFounders: '950+ Industrial Startups',
    summary: 'DACH industrial startup summit uniting precision manufacturing leaders with enterprise robotics and supply-chain automation teams.',
    hubCode: 'FRA',
    recommendedOriginCode: 'LHR',
    recommendedDestCode: 'FRA',
  },
  {
    id: 'evt-nrt-robotics',
    title: 'Tokyo East Asia Autonomous Systems Expo',
    city: 'Tokyo',
    country: 'Japan',
    region: 'Asia-Pacific',
    venue: 'Tokyo Big Sight International Hall',
    dateLabel: 'Jan 27 – Jan 29, 2027',
    track: 'Embodied AI · Humanoid Hardware',
    expectedFounders: '1,600+ Engineers',
    summary: 'East Asia hardware and embodied-AI startup summit featuring live robotics demonstrations, OEM supplier matching, and cross-Pacific investor pitch tracks.',
    hubCode: 'NRT',
    recommendedOriginCode: 'SIN',
    recommendedDestCode: 'NRT',
  },
  {
    id: 'evt-sfo-founders',
    title: 'San Francisco Frontier AI Founders Forum',
    city: 'San Francisco',
    country: 'United States',
    region: 'North America',
    venue: 'Pier 27 Embarcadero Pavilion',
    dateLabel: 'Feb 03 – Feb 05, 2027',
    track: 'Foundation Models · Enterprise SaaS',
    expectedFounders: '2,400+ Founders',
    summary: 'Silicon Valley startup showcase connecting international founders flying into SFO with Tier-1 seed investors and global enterprise design partners.',
    hubCode: 'SFO',
    recommendedOriginCode: 'DXB',
    recommendedDestCode: 'SFO',
  },
];

export const FLIGHT_SCHEDULES: FlightOption[] = [
  // SFO -> IAD (Washington, D.C.)
  {
    id: 'sfo-iad-1',
    flightNumber: 'UA-418',
    airline: 'United Airlines',
    originCode: 'SFO',
    destinationCode: 'IAD',
    departureMinutes: 7 * 60 + 15,
    durationMinutes: 315,
    stops: 0,
    terminal: 'T-3',
    gate: 'F12',
    aircraft: 'Boeing 777-200',
    seatsByCabin: { Business: 4, 'Premium Economy': 8, Economy: 19 },
    priceByCabin: { Business: 1480, 'Premium Economy': 760, Economy: 410 },
    cutoffMinutesBefore: 45,
  },
  {
    id: 'sfo-iad-2',
    flightNumber: 'AA-204',
    airline: 'American Airlines',
    originCode: 'SFO',
    destinationCode: 'IAD',
    departureMinutes: 10 * 60 + 45,
    durationMinutes: 325,
    stops: 0,
    terminal: 'T-1',
    gate: 'B14',
    aircraft: 'Airbus A321neo',
    seatsByCabin: { Business: 0, 'Premium Economy': 5, Economy: 14 },
    priceByCabin: { Business: 1540, 'Premium Economy': 790, Economy: 435 },
    cutoffMinutesBefore: 45,
  },
  {
    id: 'sfo-iad-3',
    flightNumber: 'UA-652',
    airline: 'United Airlines',
    originCode: 'SFO',
    destinationCode: 'IAD',
    departureMinutes: 14 * 60 + 20,
    durationMinutes: 310,
    stops: 0,
    terminal: 'T-3',
    gate: 'F18',
    aircraft: 'Boeing 787-9',
    seatsByCabin: { Business: 6, 'Premium Economy': 11, Economy: 27 },
    priceByCabin: { Business: 1420, 'Premium Economy': 720, Economy: 390 },
    cutoffMinutesBefore: 45,
  },
  {
    id: 'sfo-iad-4',
    flightNumber: 'AS-312',
    airline: 'Alaska Airlines',
    originCode: 'SFO',
    destinationCode: 'IAD',
    departureMinutes: 18 * 60 + 10,
    durationMinutes: 320,
    stops: 0,
    terminal: 'T-2',
    gate: 'D9',
    aircraft: 'Boeing 737 MAX 9',
    seatsByCabin: { Business: 5, 'Premium Economy': 9, Economy: 22 },
    priceByCabin: { Business: 1360, 'Premium Economy': 695, Economy: 375 },
    cutoffMinutesBefore: 45,
  },
  {
    id: 'sfo-iad-5',
    flightNumber: 'UA-890',
    airline: 'United Airlines',
    originCode: 'SFO',
    destinationCode: 'IAD',
    departureMinutes: 22 * 60 + 5,
    durationMinutes: 305,
    stops: 0,
    terminal: 'T-3',
    gate: 'F4',
    aircraft: 'Boeing 757-300',
    seatsByCabin: { Business: 8, 'Premium Economy': 14, Economy: 36 },
    priceByCabin: { Business: 1290, 'Premium Economy': 650, Economy: 345 },
    cutoffMinutesBefore: 45,
  },

  // LHR -> IAD (Washington, D.C.)
  {
    id: 'lhr-iad-1',
    flightNumber: 'BA-217',
    airline: 'British Airways',
    originCode: 'LHR',
    destinationCode: 'IAD',
    departureMinutes: 9 * 60 + 40,
    durationMinutes: 500,
    stops: 0,
    terminal: 'T-5',
    gate: 'B38',
    aircraft: 'Airbus A380',
    seatsByCabin: { Business: 5, 'Premium Economy': 12, Economy: 31 },
    priceByCabin: { Business: 3190, 'Premium Economy': 1480, Economy: 780 },
    cutoffMinutesBefore: 60,
  },
  {
    id: 'lhr-iad-2',
    flightNumber: 'UA-919',
    airline: 'United Airlines',
    originCode: 'LHR',
    destinationCode: 'IAD',
    departureMinutes: 13 * 60 + 15,
    durationMinutes: 495,
    stops: 0,
    terminal: 'T-2',
    gate: 'B44',
    aircraft: 'Boeing 777-200ER',
    seatsByCabin: { Business: 3, 'Premium Economy': 7, Economy: 18 },
    priceByCabin: { Business: 3080, 'Premium Economy': 1420, Economy: 745 },
    cutoffMinutesBefore: 60,
  },
  {
    id: 'lhr-iad-3',
    flightNumber: 'VS-021',
    airline: 'Virgin Atlantic',
    originCode: 'LHR',
    destinationCode: 'IAD',
    departureMinutes: 17 * 60 + 5,
    durationMinutes: 490,
    stops: 0,
    terminal: 'T-3',
    gate: 'G16',
    aircraft: 'Airbus A330-900neo',
    seatsByCabin: { Business: 7, 'Premium Economy': 15, Economy: 29 },
    priceByCabin: { Business: 2990, 'Premium Economy': 1390, Economy: 720 },
    cutoffMinutesBefore: 60,
  },

  // SFO -> LHR
  {
    id: 'sfo-lhr-1',
    flightNumber: 'BA-284',
    airline: 'British Airways',
    originCode: 'SFO',
    destinationCode: 'LHR',
    departureMinutes: 6 * 60 + 45,
    durationMinutes: 615,
    stops: 0,
    terminal: 'T-I',
    gate: 'G4',
    aircraft: 'Boeing 777-300ER',
    seatsByCabin: { Business: 4, 'Premium Economy': 9, Economy: 22 },
    priceByCabin: { Business: 3420, 'Premium Economy': 1680, Economy: 890 },
    cutoffMinutesBefore: 60,
  },
  {
    id: 'sfo-lhr-2',
    flightNumber: 'VS-020',
    airline: 'Virgin Atlantic',
    originCode: 'SFO',
    destinationCode: 'LHR',
    departureMinutes: 11 * 60 + 20,
    durationMinutes: 625,
    stops: 0,
    terminal: 'T-I',
    gate: 'A9',
    aircraft: 'Airbus A350-1000',
    seatsByCabin: { Business: 0, 'Premium Economy': 3, Economy: 11 },
    priceByCabin: { Business: 3590, 'Premium Economy': 1740, Economy: 920 },
    cutoffMinutesBefore: 60,
  },
  {
    id: 'sfo-lhr-3',
    flightNumber: 'UA-901',
    airline: 'United Airlines',
    originCode: 'SFO',
    destinationCode: 'LHR',
    departureMinutes: 14 * 60 + 50,
    durationMinutes: 610,
    stops: 0,
    terminal: 'T-I',
    gate: 'G12',
    aircraft: 'Boeing 787-9',
    seatsByCabin: { Business: 6, 'Premium Economy': 12, Economy: 34 },
    priceByCabin: { Business: 3290, 'Premium Economy': 1590, Economy: 845 },
    cutoffMinutesBefore: 55,
  },
  {
    id: 'sfo-lhr-4',
    flightNumber: 'BA-286',
    airline: 'British Airways',
    originCode: 'SFO',
    destinationCode: 'LHR',
    departureMinutes: 19 * 60 + 15,
    durationMinutes: 605,
    stops: 0,
    terminal: 'T-I',
    gate: 'G7',
    aircraft: 'Airbus A380',
    seatsByCabin: { Business: 9, 'Premium Economy': 18, Economy: 41 },
    priceByCabin: { Business: 3380, 'Premium Economy': 1620, Economy: 860 },
    cutoffMinutesBefore: 60,
  },
  {
    id: 'sfo-lhr-5',
    flightNumber: 'UA-930',
    airline: 'United Airlines',
    originCode: 'SFO',
    destinationCode: 'LHR',
    departureMinutes: 22 * 60 + 40,
    durationMinutes: 620,
    stops: 0,
    terminal: 'T-I',
    gate: 'G2',
    aircraft: 'Boeing 777-200ER',
    seatsByCabin: { Business: 7, 'Premium Economy': 14, Economy: 28 },
    priceByCabin: { Business: 3180, 'Premium Economy': 1520, Economy: 810 },
    cutoffMinutesBefore: 60,
  },

  // NYC -> SIN
  {
    id: 'nyc-sin-1',
    flightNumber: 'SQ-023',
    airline: 'Singapore Airlines',
    originCode: 'NYC',
    destinationCode: 'SIN',
    departureMinutes: 9 * 60 + 30,
    durationMinutes: 1110,
    stops: 0,
    terminal: 'T-4',
    gate: 'B26',
    aircraft: 'Airbus A350-900ULR',
    seatsByCabin: { Business: 5, 'Premium Economy': 11, Economy: 0 },
    priceByCabin: { Business: 4850, 'Premium Economy': 2190, Economy: 1350 },
    cutoffMinutesBefore: 75,
  },
  {
    id: 'nyc-sin-2',
    flightNumber: 'EK-204',
    airline: 'Emirates',
    originCode: 'NYC',
    destinationCode: 'SIN',
    departureMinutes: 13 * 60 + 10,
    durationMinutes: 1245,
    stops: 1,
    terminal: 'T-4',
    gate: 'A6',
    aircraft: 'Boeing 777-300ER',
    seatsByCabin: { Business: 0, 'Premium Economy': 0, Economy: 16 },
    priceByCabin: { Business: 4620, 'Premium Economy': 2050, Economy: 1180 },
    cutoffMinutesBefore: 60,
  },
  {
    id: 'nyc-sin-3',
    flightNumber: 'SQ-021',
    airline: 'Singapore Airlines',
    originCode: 'NYC',
    destinationCode: 'SIN',
    departureMinutes: 17 * 60 + 45,
    durationMinutes: 1125,
    stops: 0,
    terminal: 'T-B',
    gate: '62',
    aircraft: 'Airbus A350-900ULR',
    seatsByCabin: { Business: 8, 'Premium Economy': 15, Economy: 0 },
    priceByCabin: { Business: 4920, 'Premium Economy': 2240, Economy: 1380 },
    cutoffMinutesBefore: 75,
  },
  {
    id: 'nyc-sin-4',
    flightNumber: 'SQ-025',
    airline: 'Singapore Airlines',
    originCode: 'NYC',
    destinationCode: 'SIN',
    departureMinutes: 22 * 60 + 15,
    durationMinutes: 1135,
    stops: 1,
    terminal: 'T-4',
    gate: 'B31',
    aircraft: 'Boeing 777-300ER',
    seatsByCabin: { Business: 10, 'Premium Economy': 19, Economy: 38 },
    priceByCabin: { Business: 4480, 'Premium Economy': 1980, Economy: 1140 },
    cutoffMinutesBefore: 60,
  },

  // BLR -> DXB
  {
    id: 'blr-dxb-1',
    flightNumber: 'EK-565',
    airline: 'Emirates',
    originCode: 'BLR',
    destinationCode: 'DXB',
    departureMinutes: 4 * 60 + 30,
    durationMinutes: 235,
    stops: 0,
    terminal: 'T-2',
    gate: 'I8',
    aircraft: 'Boeing 777-300ER',
    seatsByCabin: { Business: 6, 'Premium Economy': 10, Economy: 29 },
    priceByCabin: { Business: 1120, 'Premium Economy': 640, Economy: 365 },
    cutoffMinutesBefore: 50,
  },
  {
    id: 'blr-dxb-2',
    flightNumber: 'AI-909',
    airline: 'Air India',
    originCode: 'BLR',
    destinationCode: 'DXB',
    departureMinutes: 10 * 60 + 15,
    durationMinutes: 245,
    stops: 0,
    terminal: 'T-2',
    gate: 'I4',
    aircraft: 'Airbus A321neo',
    seatsByCabin: { Business: 2, 'Premium Economy': 6, Economy: 14 },
    priceByCabin: { Business: 980, 'Premium Economy': 580, Economy: 330 },
    cutoffMinutesBefore: 50,
  },
  {
    id: 'blr-dxb-3',
    flightNumber: 'EK-567',
    airline: 'Emirates',
    originCode: 'BLR',
    destinationCode: 'DXB',
    departureMinutes: 16 * 60 + 5,
    durationMinutes: 230,
    stops: 0,
    terminal: 'T-2',
    gate: 'I11',
    aircraft: 'Airbus A350-900',
    seatsByCabin: { Business: 0, 'Premium Economy': 4, Economy: 19 },
    priceByCabin: { Business: 1190, 'Premium Economy': 670, Economy: 385 },
    cutoffMinutesBefore: 50,
  },
  {
    id: 'blr-dxb-4',
    flightNumber: 'EK-569',
    airline: 'Emirates',
    originCode: 'BLR',
    destinationCode: 'DXB',
    departureMinutes: 20 * 60 + 40,
    durationMinutes: 235,
    stops: 0,
    terminal: 'T-2',
    gate: 'I14',
    aircraft: 'Boeing 777-300ER',
    seatsByCabin: { Business: 9, 'Premium Economy': 16, Economy: 44 },
    priceByCabin: { Business: 1090, 'Premium Economy': 615, Economy: 350 },
    cutoffMinutesBefore: 50,
  },

  // LHR -> FRA
  {
    id: 'lhr-fra-1',
    flightNumber: 'LH-901',
    airline: 'Lufthansa',
    originCode: 'LHR',
    destinationCode: 'FRA',
    departureMinutes: 7 * 60 + 30,
    durationMinutes: 100,
    stops: 0,
    terminal: 'T-2',
    gate: 'A18',
    aircraft: 'Airbus A320neo',
    seatsByCabin: { Business: 5, 'Premium Economy': 8, Economy: 26 },
    priceByCabin: { Business: 540, 'Premium Economy': 340, Economy: 195 },
    cutoffMinutesBefore: 40,
  },
  {
    id: 'lhr-fra-2',
    flightNumber: 'BA-904',
    airline: 'British Airways',
    originCode: 'LHR',
    destinationCode: 'FRA',
    departureMinutes: 11 * 60 + 50,
    durationMinutes: 95,
    stops: 0,
    terminal: 'T-5',
    gate: 'A11',
    aircraft: 'Airbus A320neo',
    seatsByCabin: { Business: 3, 'Premium Economy': 7, Economy: 18 },
    priceByCabin: { Business: 560, 'Premium Economy': 355, Economy: 210 },
    cutoffMinutesBefore: 40,
  },
  {
    id: 'lhr-fra-3',
    flightNumber: 'LH-907',
    airline: 'Lufthansa',
    originCode: 'LHR',
    destinationCode: 'FRA',
    departureMinutes: 15 * 60 + 40,
    durationMinutes: 100,
    stops: 0,
    terminal: 'T-2',
    gate: 'A22',
    aircraft: 'Airbus A321neo',
    seatsByCabin: { Business: 8, 'Premium Economy': 14, Economy: 31 },
    priceByCabin: { Business: 520, 'Premium Economy': 325, Economy: 185 },
    cutoffMinutesBefore: 40,
  },
  {
    id: 'lhr-fra-4',
    flightNumber: 'BA-912',
    airline: 'British Airways',
    originCode: 'LHR',
    destinationCode: 'FRA',
    departureMinutes: 19 * 60 + 25,
    durationMinutes: 100,
    stops: 0,
    terminal: 'T-5',
    gate: 'A4',
    aircraft: 'Airbus A320',
    seatsByCabin: { Business: 6, 'Premium Economy': 11, Economy: 24 },
    priceByCabin: { Business: 550, 'Premium Economy': 345, Economy: 205 },
    cutoffMinutesBefore: 40,
  },

  // SIN -> NRT
  {
    id: 'sin-nrt-1',
    flightNumber: 'SQ-638',
    airline: 'Singapore Airlines',
    originCode: 'SIN',
    destinationCode: 'NRT',
    departureMinutes: 8 * 60 + 10,
    durationMinutes: 420,
    stops: 0,
    terminal: 'T-3',
    gate: 'B6',
    aircraft: 'Boeing 787-10',
    seatsByCabin: { Business: 4, 'Premium Economy': 10, Economy: 21 },
    priceByCabin: { Business: 2150, 'Premium Economy': 1120, Economy: 640 },
    cutoffMinutesBefore: 55,
  },
  {
    id: 'sin-nrt-2',
    flightNumber: 'NH-802',
    airline: 'ANA All Nippon',
    originCode: 'SIN',
    destinationCode: 'NRT',
    departureMinutes: 13 * 60 + 55,
    durationMinutes: 415,
    stops: 0,
    terminal: 'T-2',
    gate: 'E14',
    aircraft: 'Boeing 787-9',
    seatsByCabin: { Business: 0, 'Premium Economy': 5, Economy: 15 },
    priceByCabin: { Business: 2240, 'Premium Economy': 1180, Economy: 670 },
    cutoffMinutesBefore: 55,
  },
  {
    id: 'sin-nrt-3',
    flightNumber: 'JL-712',
    airline: 'Japan Airlines',
    originCode: 'SIN',
    destinationCode: 'NRT',
    departureMinutes: 18 * 60 + 30,
    durationMinutes: 425,
    stops: 0,
    terminal: 'T-1',
    gate: 'C19',
    aircraft: 'Boeing 767-300ER',
    seatsByCabin: { Business: 7, 'Premium Economy': 12, Economy: 33 },
    priceByCabin: { Business: 2090, 'Premium Economy': 1090, Economy: 615 },
    cutoffMinutesBefore: 55,
  },
  {
    id: 'sin-nrt-4',
    flightNumber: 'SQ-636',
    airline: 'Singapore Airlines',
    originCode: 'SIN',
    destinationCode: 'NRT',
    departureMinutes: 23 * 60 + 10,
    durationMinutes: 410,
    stops: 0,
    terminal: 'T-3',
    gate: 'B9',
    aircraft: 'Airbus A350-900',
    seatsByCabin: { Business: 9, 'Premium Economy': 15, Economy: 39 },
    priceByCabin: { Business: 2040, 'Premium Economy': 1060, Economy: 590 },
    cutoffMinutesBefore: 55,
  },

  // DXB -> SFO
  {
    id: 'dxb-sfo-1',
    flightNumber: 'EK-225',
    airline: 'Emirates',
    originCode: 'DXB',
    destinationCode: 'SFO',
    departureMinutes: 8 * 60 + 50,
    durationMinutes: 945,
    stops: 0,
    terminal: 'T-3',
    gate: 'B14',
    aircraft: 'Airbus A380',
    seatsByCabin: { Business: 6, 'Premium Economy': 13, Economy: 27 },
    priceByCabin: { Business: 4150, 'Premium Economy': 1940, Economy: 1080 },
    cutoffMinutesBefore: 60,
  },
  {
    id: 'dxb-sfo-2',
    flightNumber: 'UA-163',
    airline: 'United Airlines',
    originCode: 'DXB',
    destinationCode: 'SFO',
    departureMinutes: 14 * 60 + 25,
    durationMinutes: 1030,
    stops: 1,
    terminal: 'T-3',
    gate: 'C8',
    aircraft: 'Boeing 777-200LR',
    seatsByCabin: { Business: 3, 'Premium Economy': 7, Economy: 19 },
    priceByCabin: { Business: 3890, 'Premium Economy': 1790, Economy: 985 },
    cutoffMinutesBefore: 60,
  },
  {
    id: 'dxb-sfo-3',
    flightNumber: 'EK-227',
    airline: 'Emirates',
    originCode: 'DXB',
    destinationCode: 'SFO',
    departureMinutes: 21 * 60 + 5,
    durationMinutes: 950,
    stops: 0,
    terminal: 'T-3',
    gate: 'B22',
    aircraft: 'Boeing 777-300ER',
    seatsByCabin: { Business: 8, 'Premium Economy': 17, Economy: 35 },
    priceByCabin: { Business: 4050, 'Premium Economy': 1890, Economy: 1040 },
    cutoffMinutesBefore: 60,
  },
];

export const REGION_SECTORS: RegionSector[] = [
  { id: 'dc', name: 'US Capital (D.C.)', hubsCount: 'IAD Hub', airportCode: 'IAD', iconName: 'north-america' },
  { id: 'na', name: 'US West Coast', hubsCount: '6 Hubs', airportCode: 'SFO', iconName: 'north-america' },
  { id: 'eu', name: 'Europe & UK', hubsCount: '7 Hubs', airportCode: 'LHR', iconName: 'europe' },
  { id: 'apac', name: 'Asia-Pacific', hubsCount: '6 Hubs', airportCode: 'SIN', iconName: 'apac' },
  { id: 'mena', name: 'Middle East', hubsCount: '3 Hubs', airportCode: 'DXB', iconName: 'mena' },
  { id: 'india', name: 'South Asia', hubsCount: '4 Hubs', airportCode: 'BLR', iconName: 'latam' },
  { id: 'dach', name: 'Central Europe', hubsCount: '3 Hubs', airportCode: 'FRA', iconName: 'africa' },
  { id: 'east-asia', name: 'East Asia', hubsCount: '4 Hubs', airportCode: 'NRT', iconName: 'nordics' },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'case-supply',
    sector: 'HARDWARE & LOGISTICS',
    headline: 'Reduced Transit Delays by 35%',
    summary: 'Synchronized multi-port air freight and engineer dispatch across Shenzhen, Rotterdam, and Austin.',
    metricBadge: '-35% Lead Time',
    region: 'APAC ↔ North America',
    challenge: 'A Series B robotics startup faced recurring 11-day component bottlenecks during hardware validation sprints.',
    execution: 'Meridian established bonded buffer inventory in Rotterdam and automated next-flight technician dispatch between SFO and Shenzhen.',
    outcome: 'Cut hardware iteration cycles by 35% and avoided $1.8M in delayed enterprise contract penalties over 9 months.',
    visualTheme: 'supply',
  },
  {
    id: 'case-fintech',
    sector: 'CROSS-BORDER FINTECH',
    headline: 'Market Entry Growth of 42%',
    summary: 'Launched compliant Singapore and London operating entities with real-time treasury and team mobility.',
    metricBadge: '+42% ARR Expansion',
    region: 'New York ↔ Singapore',
    challenge: 'An enterprise payments startup needed simultaneous regulatory clearance and executive presence in London and Singapore.',
    execution: 'Deployed local entity incorporation, multi-currency treasury rails, and standing executive flight corridors with 2-hour backup standby.',
    outcome: 'Achieved 42% international ARR growth within two quarters of market entry with zero missed board or regulator reviews.',
    visualTheme: 'fintech',
  },
  {
    id: 'case-mobility',
    sector: 'GLOBAL MOBILITY',
    headline: 'Travel Overhead Down by 28%',
    summary: 'Consolidated multi-hub flight ticketing and automatic next-flight rerouting for 140 traveling engineers.',
    metricBadge: '-28% Travel Spend',
    region: 'Bengaluru ↔ Dubai ↔ London',
    challenge: 'Last-minute fare spikes and missed connections across 3 continents eroded quarterly R&D travel budgets.',
    execution: 'Implemented corridor fare locks, real-time seat cutoff monitoring, and instant next-flight ticket holding across partner airlines.',
    outcome: 'Lowered per-trip travel expenditure by 28% while improving on-site client deployment punctuality to 98.6%.',
    visualTheme: 'mobility',
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    quote: 'Meridian Global unified our London and San Francisco engineering hubs and gave our travel desk instant visibility into next available flights whenever schedules shifted.',
    name: 'James R.',
    role: 'CEO, Autonomous Logistics Co.',
    company: 'San Francisco & Rotterdam',
    initials: 'JR',
  },
  {
    id: 't2',
    quote: 'Having regional entity setup alongside live flight availability in one platform cut our Singapore launch timeline from four months to three weeks.',
    name: 'Sarah L.',
    role: 'COO, ClearLedger Systems',
    company: 'New York & Singapore',
    initials: 'SL',
  },
  {
    id: 't3',
    quote: 'Whenever a client workshop runs late in Dubai, we see the exact next flight departure, seat count, and terminal gate in seconds. Truly built for global teams.',
    name: 'Michael T.',
    role: 'Founder, GridScale Energy',
    company: 'London & Dubai',
    initials: 'MT',
  },
];
