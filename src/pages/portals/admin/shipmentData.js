import { countInclusiveDays, formatShortDate, MONTH_SHORT, parseIsoDate, toIsoDate } from './AdminDateRangePicker';

export const DEFAULT_SHIPMENT_CUSTOM_RANGE = { start: '2025-10-01', end: '2025-10-28' };

export const SHIPMENT_OVERVIEW_BASELINE = {
  total: 1248,
  delivered: 1092,
  inTransit: 104,
  delayed: 52,
};

export const SHIPMENT_STATUS_OPTIONS = ['Delivered', 'In Transit', 'Delayed', 'Booked'];
export const SHIPMENT_MODE_OPTIONS = ['Ocean Freight', 'Air Cargo', 'Inland Rail'];

export const SHIPMENT_STATUS_STYLES = {
  Delivered: { bg: '#DCFCE7', color: '#15803D', border: '#BBF7D0', dot: '#22C55E' },
  'In Transit': { bg: '#DBEAFE', color: '#1D4ED8', border: '#BFDBFE', dot: '#3B82F6' },
  Delayed: { bg: '#F3E8FF', color: '#7C3AED', border: '#DDD6FE', dot: '#8B5CF6' },
  Booked: { bg: '#FFF7ED', color: '#C2410C', border: '#FED7AA', dot: '#EA580C' },
};

export const SHIPMENT_OVERVIEW_DATASETS = {
  'Last 30 Days': {
    labels: ['Oct 01', 'Oct 07', 'Oct 11', 'Oct 14', 'Oct 18', 'Oct 21', 'Oct 25', 'Oct 28'],
    total: [860, 1040, 935, 1065, 1015, 1085, 1175, 1248],
    delivered: [680, 860, 765, 890, 845, 920, 1010, 1092],
    inTransit: [260, 380, 310, 395, 315, 365, 388, 104],
    delayed: [90, 200, 120, 200, 125, 195, 130, 52],
    maxY: 1280,
    ticks: [
      { label: '1.2K', value: 1200 },
      { label: '900', value: 900 },
      { label: '600', value: 600 },
      { label: '300', value: 300 },
      { label: '0', value: 0 },
    ],
  },
  'Last 3 Months': {
    labels: ['Aug 01', 'Aug 15', 'Sep 01', 'Sep 15', 'Oct 01', 'Oct 15', 'Oct 28'],
    total: [2480, 2790, 3040, 3290, 3510, 3840, 4120],
    delivered: [2110, 2390, 2615, 2850, 3060, 3380, 3625],
    inTransit: [260, 285, 305, 315, 330, 340, 355],
    delayed: [110, 115, 120, 125, 120, 120, 140],
    maxY: 4400,
    ticks: [
      { label: '4K', value: 4000 },
      { label: '3K', value: 3000 },
      { label: '2K', value: 2000 },
      { label: '1K', value: 1000 },
      { label: '0', value: 0 },
    ],
  },
  'Last 6 Months': {
    labels: ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
    total: [5120, 5680, 6240, 6780, 7290, 7860],
    delivered: [4420, 4920, 5430, 5910, 6380, 6890],
    inTransit: [480, 525, 565, 610, 645, 690],
    delayed: [220, 235, 245, 260, 265, 280],
    maxY: 8200,
    ticks: [
      { label: '8K', value: 8000 },
      { label: '6K', value: 6000 },
      { label: '4K', value: 4000 },
      { label: '2K', value: 2000 },
      { label: '0', value: 0 },
    ],
  },
};

export function buildCustomShipmentDataset(range) {
  const startIso = range?.start || DEFAULT_SHIPMENT_CUSTOM_RANGE.start;
  const endIso = range?.end || DEFAULT_SHIPMENT_CUSTOM_RANGE.end;
  const safeStart = startIso <= endIso ? startIso : endIso;
  const safeEnd = startIso <= endIso ? endIso : startIso;
  const totalDays = countInclusiveDays(safeStart, safeEnd);

  let labels = [];
  let total = [];
  let delivered = [];
  let inTransit = [];
  let delayed = [];

  if (totalDays === 1) {
    const dt = parseIsoDate(safeStart);
    const seed = dt.getDate() * 17 + (dt.getMonth() + 1) * 13;
    const base = 180 + (seed % 90);
    labels = ['09:00', '11:00', '13:00', '15:00', '17:00', '19:00'];
    const factors = [0.65, 0.85, 1.0, 0.92, 1.12, 1.04];
    total = factors.map((f) => Math.round(base * f));
    delivered = total.map((v) => Math.round(v * 0.84));
    inTransit = total.map((v) => Math.round(v * 0.11));
    delayed = total.map((v, i) => Math.max(4, v - delivered[i] - inTransit[i]));
  } else {
    const maxPts = Math.min(8, totalDays);
    const startDt = parseIsoDate(safeStart);
    const endDt = parseIsoDate(safeEnd);
    const crossYear = safeStart.slice(0, 4) !== safeEnd.slice(0, 4) || endDt.getTime() - startDt.getTime() > 366 * 86400000;
    const scale = totalDays > 45 ? Math.min(3.5, 1.3 + totalDays / 95) : 1;

    const sampled = Array.from({ length: maxPts }, (_, idx) => {
      const offsetDays = Math.round((idx / Math.max(maxPts - 1, 1)) * (totalDays - 1));
      const d = new Date(startDt.getTime());
      d.setDate(d.getDate() + offsetDays);
      return toIsoDate(d);
    });

    labels = sampled.map((iso) => {
      if (!crossYear) return formatShortDate(iso);
      const dt = parseIsoDate(iso);
      return `${MONTH_SHORT[dt.getMonth()]} '${String(dt.getFullYear()).slice(-2)}`;
    });

    total = sampled.map((iso, i) => {
      const dt = parseIsoDate(iso);
      const wave = Math.sin(dt.getDate() * 0.6 + i) * 110;
      return Math.round((920 + i * 44 + wave) * scale);
    });
    delivered = total.map((v, i) => Math.round(v * (0.83 + (i % 3) * 0.018)));
    inTransit = total.map((v) => Math.round(v * 0.095));
    delayed = total.map((v, i) => Math.max(12, v - delivered[i] - inTransit[i]));
  }

  const peak = Math.max(...total, 400);
  const maxY =
    peak <= 400
      ? 400
      : peak <= 1200
        ? 1280
        : peak <= 2400
          ? 2400
          : peak <= 4400
            ? 4400
            : 8200;
  const tickTop = maxY === 1280 ? 1200 : maxY === 4400 ? 4000 : maxY === 8200 ? 8000 : maxY;
  const step = tickTop / 4;
  const fmt = (val) =>
    val === 0
      ? '0'
      : val >= 1000
        ? `${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}K`
        : `${val}`;
  const ticks = [4, 3, 2, 1, 0].map((m) => {
    const val = Math.round(m * step);
    return { label: fmt(val), value: val };
  });

  return { labels, total, delivered, inTransit, delayed, maxY, ticks };
}

export const SHIPMENTS_SEED = [
  {
    id: 'shp-1',
    shipmentNo: 'SHP-2025-1028-001',
    consignee: 'ABC Traders',
    shipper: 'KPL Exports Ltd',
    origin: 'Shanghai',
    originCountry: 'China',
    originCode: 'CN',
    destination: 'New York',
    destinationCountry: 'USA',
    destinationCode: 'US',
    mode: 'Ocean Freight',
    carrier: 'Maersk Alliance · MV Pacific Star',
    containerNo: 'MSKU-482910-4',
    billOfLading: 'BOL-789456',
    weight: '12,500 KG · 2x 40ft HC',
    totalVolume: '28.5 CBM',
    goodsType: 'Electronics',
    distanceKm: '11,345 km',
    incoterms: 'CIF',
    status: 'Delivered',
    eta: 'Oct 25, 2025',
    etd: 'Oct 08, 2025',
    currentStageIndex: 3,
    customsStatus: 'Cleared · Port Newark',
    milestones: [
      { label: 'Picked Up', date: 'Oct 08, 2025', time: '09:30 AM', detail: 'Cargo gated in at Shanghai Yangshan Terminal' },
      { label: 'In Transit', date: 'Oct 14, 2025', time: '04:15 PM', detail: 'En route via Panama Canal Maritime Corridor' },
      { label: 'At Port', date: 'Oct 23, 2025', time: '08:10 AM', detail: 'Berthed at Port Elizabeth & customs cleared' },
      { label: 'Delivered', date: 'Oct 25, 2025', time: '02:45 PM', detail: 'Signed POD received by ABC Traders warehouse' },
    ],
  },
  {
    id: 'shp-2',
    shipmentNo: 'SHP-2025-1028-002',
    consignee: 'Global Imports Ltd',
    shipper: 'KPL Exports Ltd',
    origin: 'Mumbai',
    originCountry: 'India',
    originCode: 'IN',
    destination: 'Rotterdam',
    destinationCountry: 'Netherlands',
    destinationCode: 'NL',
    mode: 'Ocean Freight',
    carrier: 'KPL Global Line · MV Meridian',
    containerNo: 'KPLU-774120-9',
    billOfLading: 'BOL-789512',
    weight: '22,150 KG · 3x 20ft GP',
    totalVolume: '42.0 CBM',
    goodsType: 'Industrial Valves',
    distanceKm: '11,640 km',
    incoterms: 'FOB',
    status: 'In Transit',
    eta: 'Oct 30, 2025',
    etd: 'Oct 24, 2025',
    currentStageIndex: 1,
    customsStatus: 'Pre-Arrival Manifest Filed',
    milestones: [
      { label: 'Picked Up', date: 'Oct 24, 2025', time: '10:00 AM', detail: 'Loaded onto MV Meridian at JNPT Nhava Sheva' },
      { label: 'In Transit', date: 'Oct 25, 2025', time: '02:30 PM', detail: 'Cleared Red Sea lane toward Rotterdam Europort' },
      { label: 'At Port', date: 'Oct 26, 2025', time: '09:15 AM', detail: 'Scheduled berth window confirmed at Maasvlakte II' },
      { label: 'Delivered', date: 'Expected', time: 'Oct 28, 2025', detail: 'Final drayage dispatch to Global Imports Ltd' },
    ],
  },
  {
    id: 'shp-3',
    shipmentNo: 'SHP-2025-1028-003',
    consignee: 'Trade Corp',
    shipper: 'Emirates Industrial LLC',
    origin: 'Dubai',
    originCountry: 'UAE',
    originCode: 'AE',
    destination: 'London',
    destinationCountry: 'UK',
    destinationCode: 'GB',
    mode: 'Air Cargo',
    carrier: 'Emirates SkyCargo · EK-942',
    containerNo: 'AWB-176-55098122',
    billOfLading: 'BOL-789604',
    weight: '4,620 KG · 6 ULD Pallets',
    totalVolume: '14.2 CBM',
    goodsType: 'Precision Instruments',
    distanceKm: '5,490 km',
    incoterms: 'DAP',
    status: 'Delayed',
    eta: 'Oct 29, 2025',
    etd: 'Oct 24, 2025',
    currentStageIndex: 2,
    customsStatus: 'Secondary Customs Inspection',
    milestones: [
      { label: 'Picked Up', date: 'Oct 24, 2025', time: '11:20 AM', detail: 'Accepted at Dubai Al Maktoum Cargo Hub' },
      { label: 'In Transit', date: 'Oct 25, 2025', time: '06:40 AM', detail: 'Arrived via EK-942 into London Heathrow' },
      { label: 'At Port', date: 'Oct 26, 2025', time: '01:15 PM', detail: 'Held for HM Revenue documentary inspection' },
      { label: 'Delivered', date: 'Expected', time: 'Oct 29, 2025', detail: 'Priority courier assigned post release' },
    ],
  },
  {
    id: 'shp-4',
    shipmentNo: 'SHP-2025-1028-004',
    consignee: 'Skyline Exports',
    shipper: 'ASEAN Logistics Hub',
    origin: 'Singapore',
    originCountry: 'Singapore',
    originCode: 'SG',
    destination: 'Los Angeles',
    destinationCountry: 'USA',
    destinationCode: 'US',
    mode: 'Ocean Freight',
    carrier: 'COSCO Maritime · MV Horizon',
    containerNo: 'COSU-912304-7',
    billOfLading: 'BOL-789688',
    weight: '16,900 KG · 2x 40ft GP',
    totalVolume: '36.4 CBM',
    goodsType: 'Consumer Electronics',
    distanceKm: '14,120 km',
    incoterms: 'CIF',
    status: 'In Transit',
    eta: 'Nov 02, 2025',
    etd: 'Oct 21, 2025',
    currentStageIndex: 1,
    customsStatus: 'ISF 10+2 Approved',
    milestones: [
      { label: 'Picked Up', date: 'Oct 21, 2025', time: '08:45 AM', detail: 'Dispatched from PSA Pasir Panjang Terminal' },
      { label: 'In Transit', date: 'Oct 25, 2025', time: '04:05 PM', detail: 'Trans-Pacific crossing on schedule (19 kn)' },
      { label: 'At Port', date: 'Oct 30, 2025', time: '11:00 AM', detail: 'Projected San Pedro Bay berth arrival' },
      { label: 'Delivered', date: 'Expected', time: 'Nov 02, 2025', detail: 'Distribution center handoff in Downtown LA' },
    ],
  },
  {
    id: 'shp-5',
    shipmentNo: 'SHP-2025-1028-005',
    consignee: 'Oceanic Freight',
    shipper: 'EuroCold GmbH',
    origin: 'Hamburg',
    originCountry: 'Germany',
    originCode: 'DE',
    destination: 'Sydney',
    destinationCountry: 'Australia',
    destinationCode: 'AU',
    mode: 'Ocean Freight',
    carrier: 'MSC Cargo · MV Southern Cross',
    containerNo: 'MSCU-304882-1',
    billOfLading: 'BOL-789734',
    weight: '19,800 KG · 1x 40ft Reefer',
    totalVolume: '31.0 CBM',
    goodsType: 'Medical Cold Chain',
    distanceKm: '16,520 km',
    incoterms: 'FOB',
    status: 'Delivered',
    eta: 'Oct 26, 2025',
    etd: 'Oct 02, 2025',
    currentStageIndex: 3,
    customsStatus: 'Cleared · Port Botany',
    milestones: [
      { label: 'Picked Up', date: 'Oct 02, 2025', time: '07:50 AM', detail: 'Gate-in at HHLA Container Terminal Burchardkai' },
      { label: 'In Transit', date: 'Oct 12, 2025', time: '03:20 PM', detail: 'Completed Suez transit on schedule' },
      { label: 'At Port', date: 'Oct 24, 2025', time: '10:30 AM', detail: 'Unloaded & biosecurity cleared at Port Botany' },
      { label: 'Delivered', date: 'Oct 26, 2025', time: '01:10 PM', detail: 'POD signed by Oceanic Freight Cold Chain' },
    ],
  },
  {
    id: 'shp-6',
    shipmentNo: 'SHP-2025-1027-006',
    consignee: 'Nexus Industrial Co.',
    shipper: 'Korea Heavy Industries',
    origin: 'Busan',
    originCountry: 'South Korea',
    originCode: 'KR',
    destination: 'Vancouver',
    destinationCountry: 'Canada',
    destinationCode: 'CA',
    mode: 'Ocean Freight',
    carrier: 'ONE Line · MV Magenta',
    containerNo: 'ONEU-654210-3',
    billOfLading: 'BOL-789801',
    weight: '24,100 KG · 2x 40ft HC',
    totalVolume: '48.2 CBM',
    goodsType: 'Steel Fabrication Units',
    distanceKm: '8,290 km',
    incoterms: 'DDP',
    status: 'Delivered',
    eta: 'Oct 24, 2025',
    etd: 'Oct 10, 2025',
    currentStageIndex: 3,
    customsStatus: 'Cleared · Deltaport',
    milestones: [
      { label: 'Picked Up', date: 'Oct 10, 2025', time: '09:00 AM', detail: 'Container sealed at Busan New Port' },
      { label: 'In Transit', date: 'Oct 16, 2025', time: '05:45 PM', detail: 'Mid-Pacific crossing complete' },
      { label: 'At Port', date: 'Oct 22, 2025', time: '11:20 AM', detail: 'Discharged at Vancouver Deltaport' },
      { label: 'Delivered', date: 'Oct 24, 2025', time: '03:35 PM', detail: 'Delivered to Nexus Burnaby facility' },
    ],
  },
  {
    id: 'shp-7',
    shipmentNo: 'SHP-2025-1027-007',
    consignee: 'Apex Pharmaceuticals',
    shipper: 'SwissBio Health AG',
    origin: 'Zurich',
    originCountry: 'Switzerland',
    originCode: 'CH',
    destination: 'Chicago',
    destinationCountry: 'USA',
    destinationCode: 'US',
    mode: 'Air Cargo',
    carrier: 'Lufthansa Cargo · LH-8214',
    containerNo: 'AWB-020-88341290',
    billOfLading: 'BOL-789845',
    weight: '1,950 KG · Temp-Controlled',
    totalVolume: '8.4 CBM',
    goodsType: 'Biopharma Reagents',
    distanceKm: '7,140 km',
    incoterms: 'CIP',
    status: 'In Transit',
    eta: 'Oct 29, 2025',
    etd: 'Oct 26, 2025',
    currentStageIndex: 1,
    customsStatus: 'FDA Prior Notice Filed',
    milestones: [
      { label: 'Picked Up', date: 'Oct 26, 2025', time: '06:30 AM', detail: 'Active Envirotainer pickup in Zurich' },
      { label: 'In Transit', date: 'Oct 27, 2025', time: '01:20 PM', detail: 'In flight via Frankfurt Freighter Hub' },
      { label: 'At Port', date: 'Oct 28, 2025', time: '09:00 AM', detail: 'Scheduled arrival at O’Hare Cold Center' },
      { label: 'Delivered', date: 'Expected', time: 'Oct 29, 2025', detail: 'Dedicated pharma van dispatch' },
    ],
  },
  {
    id: 'shp-8',
    shipmentNo: 'SHP-2025-1026-008',
    consignee: 'Atlas Engineering',
    shipper: 'KPL Exports Ltd',
    origin: 'Chennai',
    originCountry: 'India',
    originCode: 'IN',
    destination: 'Felixstowe',
    destinationCountry: 'UK',
    destinationCode: 'GB',
    mode: 'Ocean Freight',
    carrier: 'CMA CGM · MV Normandy',
    containerNo: 'CMAU-119042-8',
    billOfLading: 'BOL-789912',
    weight: '21,300 KG · 2x 20ft OT',
    totalVolume: '32.6 CBM',
    goodsType: 'CNC Tooling Modules',
    distanceKm: '12,480 km',
    incoterms: 'FOB',
    status: 'Delayed',
    eta: 'Nov 03, 2025',
    etd: 'Oct 15, 2025',
    currentStageIndex: 2,
    customsStatus: 'Port Congestion Hold',
    milestones: [
      { label: 'Picked Up', date: 'Oct 15, 2025', time: '10:15 AM', detail: 'Cleared gate at Kattupalli Port Terminal' },
      { label: 'In Transit', date: 'Oct 21, 2025', time: '03:50 PM', detail: 'Weather re-route off Iberian Coast' },
      { label: 'At Port', date: 'Oct 27, 2025', time: '12:00 PM', detail: 'Waiting for crane berth reallocation' },
      { label: 'Delivered', date: 'Expected', time: 'Nov 03, 2025', detail: 'UK rail transfer booked to Midlands' },
    ],
  },
  {
    id: 'shp-9',
    shipmentNo: 'SHP-2025-1026-009',
    consignee: 'Nordic Retail Group',
    shipper: 'Benelux Supply SA',
    origin: 'Antwerp',
    originCountry: 'Belgium',
    originCode: 'BE',
    destination: 'Gothenburg',
    destinationCountry: 'Sweden',
    destinationCode: 'SE',
    mode: 'Inland Rail',
    carrier: 'EuroRail Freight · ER-408',
    containerNo: 'EURU-552190-6',
    billOfLading: 'BOL-789970',
    weight: '14,800 KG · 1x 45ft PW',
    totalVolume: '29.0 CBM',
    goodsType: 'Apparel & Footwear',
    distanceKm: '1,180 km',
    incoterms: 'DAP',
    status: 'Delivered',
    eta: 'Oct 25, 2025',
    etd: 'Oct 22, 2025',
    currentStageIndex: 3,
    customsStatus: 'Intra-EU Transit T2',
    milestones: [
      { label: 'Picked Up', date: 'Oct 22, 2025', time: '08:00 AM', detail: 'Loaded onto Intermodal Shuttle at Antwerp' },
      { label: 'In Transit', date: 'Oct 23, 2025', time: '07:45 PM', detail: 'Passed Hamburg rail corridor checkpoint' },
      { label: 'At Port', date: 'Oct 24, 2025', time: '02:10 PM', detail: 'Arrived at Gothenburg Skandiahamnen' },
      { label: 'Delivered', date: 'Oct 25, 2025', time: '09:50 AM', detail: 'Received at Nordic Retail Logistics Hub' },
    ],
  },
  {
    id: 'shp-10',
    shipmentNo: 'SHP-2025-1025-010',
    consignee: 'Vanguard Auto Parts',
    shipper: 'Nippon Drivetrain KK',
    origin: 'Tokyo',
    originCountry: 'Japan',
    originCode: 'JP',
    destination: 'Seattle',
    destinationCountry: 'USA',
    destinationCode: 'US',
    mode: 'Ocean Freight',
    carrier: 'KPL Pacific Line · MV Rising Sun',
    containerNo: 'KPLU-908311-2',
    billOfLading: 'BOL-790014',
    weight: '17,600 KG · 2x 40ft GP',
    totalVolume: '38.8 CBM',
    goodsType: 'EV Battery Assemblies',
    distanceKm: '7,710 km',
    incoterms: 'CIF',
    status: 'In Transit',
    eta: 'Nov 04, 2025',
    etd: 'Oct 24, 2025',
    currentStageIndex: 1,
    customsStatus: 'AES Export Cleared',
    milestones: [
      { label: 'Picked Up', date: 'Oct 24, 2025', time: '09:20 AM', detail: 'Loaded at Tokyo Oi Container Wharf' },
      { label: 'In Transit', date: 'Oct 27, 2025', time: '11:40 AM', detail: 'North Pacific Eastbound lane on time' },
      { label: 'At Port', date: 'Nov 02, 2025', time: '07:30 AM', detail: 'Expected berth Seattle Terminal 18' },
      { label: 'Delivered', date: 'Expected', time: 'Nov 04, 2025', detail: 'Last-mile drayage to Auburn Depot' },
    ],
  },
  {
    id: 'shp-11',
    shipmentNo: 'SHP-2025-1025-011',
    consignee: 'Meridian Textiles',
    shipper: 'KPL Exports Ltd',
    origin: 'Nhava Sheva',
    originCountry: 'India',
    originCode: 'IN',
    destination: 'Jebel Ali',
    destinationCountry: 'UAE',
    destinationCode: 'AE',
    mode: 'Ocean Freight',
    carrier: 'Hapag-Lloyd · MV Arabian Gulf',
    containerNo: 'HLCU-228419-5',
    billOfLading: 'BOL-790098',
    weight: '12,450 KG · 1x 40ft GP',
    totalVolume: '26.2 CBM',
    goodsType: 'Organic Cotton Fabrics',
    distanceKm: '1,930 km',
    incoterms: 'FOB',
    status: 'Delivered',
    eta: 'Oct 23, 2025',
    etd: 'Oct 18, 2025',
    currentStageIndex: 3,
    customsStatus: 'Cleared · Dubai Customs',
    milestones: [
      { label: 'Picked Up', date: 'Oct 18, 2025', time: '10:05 AM', detail: 'Export seal verified at JNPT Gate 4' },
      { label: 'In Transit', date: 'Oct 20, 2025', time: '04:30 PM', detail: 'Cruising Arabian Sea corridor' },
      { label: 'At Port', date: 'Oct 22, 2025', time: '08:20 AM', detail: 'Berthed at Jebel Ali Terminal 2' },
      { label: 'Delivered', date: 'Oct 23, 2025', time: '01:55 PM', detail: 'POD signed at Free Zone Warehouse 9' },
    ],
  },
  {
    id: 'shp-12',
    shipmentNo: 'SHP-2025-1024-012',
    consignee: 'Pacific Agri Goods',
    shipper: 'Siam Cold Logistics',
    origin: 'Bangkok',
    originCountry: 'Thailand',
    originCode: 'TH',
    destination: 'Melbourne',
    destinationCountry: 'Australia',
    destinationCode: 'AU',
    mode: 'Air Cargo',
    carrier: 'Qantas Freight · QF-7518',
    containerNo: 'AWB-081-44021988',
    billOfLading: 'BOL-790145',
    weight: '3,280 KG · 4 Perishable ULDs',
    totalVolume: '11.4 CBM',
    goodsType: 'Specialty Botanicals',
    distanceKm: '7,350 km',
    incoterms: 'CIP',
    status: 'Booked',
    eta: 'Nov 01, 2025',
    etd: 'Oct 29, 2025',
    currentStageIndex: 0,
    customsStatus: 'Awaiting Gate-In',
    milestones: [
      { label: 'Picked Up', date: 'Oct 28, 2025', time: '04:15 PM', detail: 'Pre-cooled pickup scheduled from warehouse' },
      { label: 'In Transit', date: 'Oct 29, 2025', time: '11:30 PM', detail: 'Booked onto QF-7518 freighter departure' },
      { label: 'At Port', date: 'Oct 31, 2025', time: '08:00 AM', detail: 'Projected Tullamarine Perishable Hub' },
      { label: 'Delivered', date: 'Expected', time: 'Nov 01, 2025', detail: 'Scheduled wholesale market delivery' },
    ],
  },
];

export const PORT_GEO_COORDS = {
  shanghai: { lat: 31.23, lon: 121.47, country: 'China', code: 'CN', portCode: 'CNSHA' },
  'new york': { lat: 40.71, lon: -74.01, country: 'USA', code: 'US', portCode: 'USNYC' },
  mumbai: { lat: 19.07, lon: 72.88, country: 'India', code: 'IN', portCode: 'INBOM' },
  'nhava sheva': { lat: 18.95, lon: 72.95, country: 'India', code: 'IN', portCode: 'INNSA' },
  rotterdam: { lat: 51.92, lon: 4.48, country: 'Netherlands', code: 'NL', portCode: 'NLRTM' },
  dubai: { lat: 25.2, lon: 55.27, country: 'UAE', code: 'AE', portCode: 'AEDXB' },
  'jebel ali': { lat: 25.01, lon: 55.06, country: 'UAE', code: 'AE', portCode: 'AEJEA' },
  london: { lat: 51.51, lon: -0.13, country: 'UK', code: 'GB', portCode: 'GBLON' },
  felixstowe: { lat: 51.96, lon: 1.35, country: 'UK', code: 'GB', portCode: 'GBFXT' },
  singapore: { lat: 1.35, lon: 103.82, country: 'Singapore', code: 'SG', portCode: 'SGSIN' },
  'los angeles': { lat: 33.74, lon: -118.27, country: 'USA', code: 'US', portCode: 'USLAX' },
  hamburg: { lat: 53.55, lon: 9.99, country: 'Germany', code: 'DE', portCode: 'DEHAM' },
  frankfurt: { lat: 50.11, lon: 8.68, country: 'Germany', code: 'DE', portCode: 'DEFRA' },
  sydney: { lat: -33.87, lon: 151.21, country: 'Australia', code: 'AU', portCode: 'AUSYD' },
  melbourne: { lat: -37.81, lon: 144.96, country: 'Australia', code: 'AU', portCode: 'AUMEL' },
  busan: { lat: 35.18, lon: 129.08, country: 'South Korea', code: 'KR', portCode: 'KRPUS' },
  vancouver: { lat: 49.28, lon: -123.12, country: 'Canada', code: 'CA', portCode: 'CAVAN' },
  zurich: { lat: 47.37, lon: 8.54, country: 'Switzerland', code: 'CH', portCode: 'CHZRH' },
  chicago: { lat: 41.88, lon: -87.63, country: 'USA', code: 'US', portCode: 'USORD' },
  chennai: { lat: 13.08, lon: 80.27, country: 'India', code: 'IN', portCode: 'INMAA' },
  antwerp: { lat: 51.22, lon: 4.4, country: 'Belgium', code: 'BE', portCode: 'BEANR' },
  gothenburg: { lat: 57.71, lon: 11.97, country: 'Sweden', code: 'SE', portCode: 'SEGOT' },
  tokyo: { lat: 35.68, lon: 139.77, country: 'Japan', code: 'JP', portCode: 'JPTYO' },
  seattle: { lat: 47.61, lon: -122.33, country: 'USA', code: 'US', portCode: 'USSEA' },
  bangkok: { lat: 13.76, lon: 100.5, country: 'Thailand', code: 'TH', portCode: 'THBKK' },
};

/**
 * Projects lat/lon onto our Pacific-centered 1000x420 Natural Earth map canvas (Atlantic split at -25 deg W)
 * so Asia-to-Americas and Europe-to-Asia maritime routes draw continuously without wrapping edges.
 */
export function projectLatLonPacific(lat, lon) {
  const shifted = lon < -25 ? lon + 360 : lon;
  const x = ((shifted + 25) / 360) * 940 + 30;
  const clampedLat = Math.max(-62, Math.min(78, lat));
  const y = ((82 - clampedLat) / 150) * 392 + 16;
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}

export function resolvePortMeta(cityName, fallbackCountry = '', fallbackCode = '') {
  const key = String(cityName || '').trim().toLowerCase();
  const known = PORT_GEO_COORDS[key];
  if (known) return { ...known, ...projectLatLonPacific(known.lat, known.lon) };
  // Deterministic fallback coordinate over Atlantic-Eurasia corridor for custom cities
  const hash = Array.from(key).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const lat = 15 + (hash % 40);
  const lon = ((hash * 17) % 240) - 90;
  return {
    lat,
    lon,
    country: fallbackCountry || 'Global Hub',
    code: fallbackCode || 'GL',
    portCode: (cityName || 'KPL').slice(0, 5).toUpperCase(),
    ...projectLatLonPacific(lat, lon),
  };
}

export const SCHEDULE_BASELINE = {
  totalSchedules: 124,
  upcomingDepartures: 48,
  onTimeRatePct: 96.2,
  delayedSchedules: 8,
};

export const SHIPPING_SCHEDULES_SEED = [
  {
    id: 'sch-1',
    voyageNo: 'SCH-2025-1101',
    carrier: 'KPL Pacific Line',
    vessel: 'MV Ocean Star',
    mode: 'Ocean Freight',
    origin: 'Shanghai',
    destination: 'New York',
    etd: 'Oct 20, 2025',
    etdTime: '14:00 UTC',
    eta: 'Oct 28, 2025',
    etaTime: '08:00 UTC',
    transitDays: '8 Days',
    cutoffDate: 'Oct 18, 2025 · 05:00 PM',
    capacityPct: 84,
    status: 'On Time',
    bucket: 'upcoming',
  },
  {
    id: 'sch-2',
    voyageNo: 'SCH-2025-1102',
    carrier: 'Maersk Alliance',
    vessel: 'MV Global Express',
    mode: 'Ocean Freight',
    origin: 'Mumbai',
    destination: 'Rotterdam',
    etd: 'Oct 21, 2025',
    etdTime: '10:00 UTC',
    eta: 'Oct 30, 2025',
    etaTime: '06:30 UTC',
    transitDays: '9 Days',
    cutoffDate: 'Oct 19, 2025 · 04:00 PM',
    capacityPct: 72,
    status: 'Scheduled',
    bucket: 'upcoming',
  },
  {
    id: 'sch-3',
    voyageNo: 'SCH-2025-1103',
    carrier: 'DP Maritime Line',
    vessel: 'MV Pacific Trader',
    mode: 'Ocean Freight',
    origin: 'Dubai',
    destination: 'London',
    etd: 'Oct 19, 2025',
    etdTime: '12:00 UTC',
    eta: 'Oct 29, 2025',
    etaTime: '12:00 UTC',
    transitDays: '10 Days',
    cutoffDate: 'Oct 17, 2025 · 03:00 PM',
    capacityPct: 78,
    status: 'Delayed',
    bucket: 'upcoming',
  },
  {
    id: 'sch-4',
    voyageNo: 'SCH-2025-1104',
    carrier: 'HMM Pacific Cargo',
    vessel: 'MV Sunrise',
    mode: 'Ocean Freight',
    origin: 'Busan',
    destination: 'Los Angeles',
    etd: 'Oct 22, 2025',
    etdTime: '09:00 UTC',
    eta: 'Nov 02, 2025',
    etaTime: '05:30 UTC',
    transitDays: '11 Days',
    cutoffDate: 'Oct 20, 2025 · 06:00 PM',
    capacityPct: 64,
    status: 'Scheduled',
    bucket: 'upcoming',
  },
  {
    id: 'sch-5',
    voyageNo: 'SCH-2025-1105',
    carrier: 'Hapag-Lloyd Global',
    vessel: 'MV Horizon',
    mode: 'Ocean Freight',
    origin: 'Hamburg',
    destination: 'Singapore',
    etd: 'Oct 21, 2025',
    etdTime: '11:00 UTC',
    eta: 'Nov 04, 2025',
    etaTime: '06:00 UTC',
    transitDays: '14 Days',
    cutoffDate: 'Oct 19, 2025 · 05:00 PM',
    capacityPct: 81,
    status: 'On Time',
    bucket: 'upcoming',
  },
  {
    id: 'sch-6',
    voyageNo: 'SCH-2025-1106',
    carrier: 'Emirates SkyCargo',
    vessel: 'Boeing 777F',
    mode: 'Air Cargo',
    origin: 'Dubai',
    destination: 'Frankfurt',
    etd: 'Oct 24, 2025',
    etdTime: '18:00 UTC',
    eta: 'Oct 25, 2025',
    etaTime: '02:30 UTC',
    transitDays: '8.5 Hours',
    cutoffDate: 'Oct 24, 2025 · 01:00 PM',
    capacityPct: 89,
    status: 'On Time',
    bucket: 'upcoming',
  },
  {
    id: 'sch-7',
    voyageNo: 'SCH-2025-1107',
    carrier: 'Lufthansa Cargo',
    vessel: 'MD-11F Express',
    mode: 'Air Cargo',
    origin: 'Frankfurt',
    destination: 'Chicago',
    etd: 'Oct 26, 2025',
    etdTime: '07:45 UTC',
    eta: 'Oct 26, 2025',
    etaTime: '17:15 UTC',
    transitDays: '9.5 Hours',
    cutoffDate: 'Oct 26, 2025 · 03:00 AM',
    capacityPct: 76,
    status: 'Scheduled',
    bucket: 'upcoming',
  },
  {
    id: 'sch-8',
    voyageNo: 'SCH-2025-1108',
    carrier: 'EuroRail Freight',
    vessel: 'Intermodal Electric #14',
    mode: 'Inland Rail',
    origin: 'Antwerp',
    destination: 'Gothenburg',
    etd: 'Oct 27, 2025',
    etdTime: '06:00 UTC',
    eta: 'Oct 30, 2025',
    etaTime: '14:00 UTC',
    transitDays: '3 Days',
    cutoffDate: 'Oct 26, 2025 · 06:00 PM',
    capacityPct: 58,
    status: 'On Time',
    bucket: 'upcoming',
  },
  {
    id: 'sch-9',
    voyageNo: 'SCH-2025-1109',
    carrier: 'COSCO Maritime',
    vessel: 'MV Star Harbor',
    mode: 'Ocean Freight',
    origin: 'Singapore',
    destination: 'New York',
    etd: 'Oct 29, 2025',
    etdTime: '15:00 UTC',
    eta: 'Nov 14, 2025',
    etaTime: '09:00 UTC',
    transitDays: '16 Days',
    cutoffDate: 'Oct 27, 2025 · 05:00 PM',
    capacityPct: 69,
    status: 'Scheduled',
    bucket: 'upcoming',
  },
  {
    id: 'sch-10',
    voyageNo: 'SCH-2025-1110',
    carrier: 'MSC Cargo',
    vessel: 'MV Southern Cross',
    mode: 'Ocean Freight',
    origin: 'Hamburg',
    destination: 'Sydney',
    etd: 'Oct 30, 2025',
    etdTime: '08:30 UTC',
    eta: 'Nov 20, 2025',
    etaTime: '10:00 UTC',
    transitDays: '21 Days',
    cutoffDate: 'Oct 28, 2025 · 05:00 PM',
    capacityPct: 68,
    status: 'Delayed',
    bucket: 'upcoming',
  },
  {
    id: 'sch-11',
    voyageNo: 'SCH-2025-1042',
    carrier: 'ONE Line',
    vessel: 'MV Coral Victory',
    mode: 'Ocean Freight',
    origin: 'Busan',
    destination: 'Vancouver',
    etd: 'Oct 08, 2025',
    etdTime: '07:00 UTC',
    eta: 'Oct 18, 2025',
    etaTime: '11:30 UTC',
    transitDays: '10 Days',
    cutoffDate: 'Oct 06, 2025 · 03:00 PM',
    capacityPct: 95,
    status: 'Departed',
    bucket: 'past',
  },
  {
    id: 'sch-12',
    voyageNo: 'SCH-2025-1039',
    carrier: 'Maersk Alliance',
    vessel: 'MV Nordic Sovereign',
    mode: 'Ocean Freight',
    origin: 'Mumbai',
    destination: 'Felixstowe',
    etd: 'Oct 05, 2025',
    etdTime: '16:00 UTC',
    eta: 'Oct 17, 2025',
    etaTime: '07:00 UTC',
    transitDays: '12 Days',
    cutoffDate: 'Oct 03, 2025 · 04:00 PM',
    capacityPct: 92,
    status: 'Departed',
    bucket: 'past',
  },
  {
    id: 'sch-13',
    voyageNo: 'SCH-2025-1035',
    carrier: 'KPL Global Line',
    vessel: 'MV Emerald Wave',
    mode: 'Ocean Freight',
    origin: 'Tokyo',
    destination: 'Los Angeles',
    etd: 'Oct 02, 2025',
    etdTime: '13:00 UTC',
    eta: 'Oct 14, 2025',
    etaTime: '08:00 UTC',
    transitDays: '12 Days',
    cutoffDate: 'Oct 01, 2025 · 12:00 PM',
    capacityPct: 100,
    status: 'On Time',
    bucket: 'past',
  },
  {
    id: 'sch-14',
    voyageNo: 'SCH-2025-1031',
    carrier: 'Evergreen Marine',
    vessel: 'MV Evergreen Pride',
    mode: 'Ocean Freight',
    origin: 'Chennai',
    destination: 'Rotterdam',
    etd: 'Oct 01, 2025',
    etdTime: '10:30 UTC',
    eta: 'Oct 15, 2025',
    etaTime: '15:00 UTC',
    transitDays: '14 Days',
    cutoffDate: 'Sep 29, 2025 · 04:00 PM',
    capacityPct: 88,
    status: 'Delayed',
    bucket: 'past',
  },
];

export const SCHEDULE_STATUS_STYLES = {
  'On Time': { bg: '#ECFDF5', color: '#15803D', border: '#BBF7D0' },
  Scheduled: { bg: '#EFF6FF', color: '#1D4ED8', border: '#BFDBFE' },
  Delayed: { bg: '#FFF7ED', color: '#C2410C', border: '#FED7AA' },
  Departed: { bg: '#F8FAFC', color: '#475569', border: '#CBD5E1' },
  'On Schedule': { bg: '#ECFDF5', color: '#15803D', border: '#BBF7D0' },
  Loading: { bg: '#EFF6FF', color: '#1D4ED8', border: '#BFDBFE' },
  'Weather Hold': { bg: '#F3E8FF', color: '#7C3AED', border: '#DDD6FE' },
};

export const BOOK_PORT_DIRECTORY = [
  { label: 'Shanghai, China', city: 'Shanghai', country: 'China', iso2: 'CN', code: 'CNSHA' },
  { label: 'New York, USA', city: 'New York', country: 'USA', iso2: 'US', code: 'USNYC' },
  { label: 'Mumbai, India', city: 'Mumbai', country: 'India', iso2: 'IN', code: 'INBOM' },
  { label: 'Rotterdam, Netherlands', city: 'Rotterdam', country: 'Netherlands', iso2: 'NL', code: 'NLRTM' },
  { label: 'Dubai, UAE', city: 'Dubai', country: 'UAE', iso2: 'AE', code: 'AEDXB' },
  { label: 'London, UK', city: 'London', country: 'UK', iso2: 'GB', code: 'GBLON' },
  { label: 'Singapore', city: 'Singapore', country: 'Singapore', iso2: 'SG', code: 'SGSIN' },
  { label: 'Los Angeles, USA', city: 'Los Angeles', country: 'USA', iso2: 'US', code: 'USLAX' },
  { label: 'Busan, South Korea', city: 'Busan', country: 'South Korea', iso2: 'KR', code: 'KRPUS' },
  { label: 'Hamburg, Germany', city: 'Hamburg', country: 'Germany', iso2: 'DE', code: 'DEHAM' },
  { label: 'Tokyo, Japan', city: 'Tokyo', country: 'Japan', iso2: 'JP', code: 'JPTYO' },
  { label: 'Sydney, Australia', city: 'Sydney', country: 'Australia', iso2: 'AU', code: 'AUSYD' },
  { label: 'Vancouver, Canada', city: 'Vancouver', country: 'Canada', iso2: 'CA', code: 'CAVAN' },
  { label: 'Antwerp, Belgium', city: 'Antwerp', country: 'Belgium', iso2: 'BE', code: 'BEANR' },
  { label: 'Gothenburg, Sweden', city: 'Gothenburg', country: 'Sweden', iso2: 'SE', code: 'SEGOT' },
  { label: 'Chennai, India', city: 'Chennai', country: 'India', iso2: 'IN', code: 'INMAA' },
];

export const BOOK_CONTAINER_TYPES_BY_MODE = {
  Ocean: [
    { id: '20ft-gp', label: '20ft Container', multiplier: 1.0, maxPayloadKg: 24000 },
    { id: '40ft-gp', label: '40ft Container', multiplier: 1.65, maxPayloadKg: 28500 },
    { id: '40ft-hc', label: '40ft High Cube', multiplier: 1.8, maxPayloadKg: 29000 },
    { id: '40ft-rf', label: '40ft Reefer', multiplier: 2.1, maxPayloadKg: 27000 },
  ],
  Air: [
    { id: 'ld3-uld', label: 'LD3 Air Container', multiplier: 1.0, maxPayloadKg: 1588 },
    { id: 'pmc-pallet', label: 'PMC Air Pallet', multiplier: 1.45, maxPayloadKg: 4625 },
    { id: 'env-pharma', label: 'Pharma Cold ULD', multiplier: 1.9, maxPayloadKg: 2500 },
  ],
  Land: [
    { id: '20ft-rail', label: '20ft Intermodal Box', multiplier: 1.0, maxPayloadKg: 22000 },
    { id: '40ft-rail', label: '40ft Rail Container', multiplier: 1.55, maxPayloadKg: 27000 },
    { id: '53ft-trailer', label: '53ft Freight Trailer', multiplier: 1.75, maxPayloadKg: 25000 },
  ],
};

export const BOOK_COMMODITY_TYPES = [
  'General Cargo',
  'Electronics & Semiconductors',
  'Industrial Machinery',
  'Pharmaceuticals (Cold Chain)',
  'Textiles & Apparel',
  'Automotive Components',
  'Chemicals (Non-Hazmat)',
  'Fresh Produce & Agri',
];

export const BOOK_WEIGHT_PRESETS = ['5,000', '10,000', '15,000', '20,000', '25,000'];

export const BOOK_DEFAULT_OCEAN_SCHEDULES = [
  {
    id: 'bk-shg-ny-1',
    voyageNo: 'SCH-2025-1210',
    vessel: 'MV Ocean Dream',
    carrier: 'KPL Maritime Line',
    origin: 'Shanghai',
    destination: 'New York',
    mode: 'Ocean',
    etd: 'Dec 10, 2025',
    eta: 'Dec 28, 2025',
    transitLabel: '18 – 22 Days',
    capacityLabel: '1,200 TEU',
    rateUsd: 2450,
  },
  {
    id: 'bk-shg-ny-2',
    voyageNo: 'SCH-2025-1214',
    vessel: 'MV Global Star',
    carrier: 'Maersk Alliance',
    origin: 'Shanghai',
    destination: 'New York',
    mode: 'Ocean',
    etd: 'Dec 14, 2025',
    eta: 'Jan 01, 2026',
    transitLabel: '18 – 21 Days',
    capacityLabel: '1,200 TEU',
    rateUsd: 2480,
  },
  {
    id: 'bk-shg-ny-3',
    voyageNo: 'SCH-2025-1217',
    vessel: 'MV Pacific Trader',
    carrier: 'COSCO Maritime',
    origin: 'Shanghai',
    destination: 'New York',
    mode: 'Ocean',
    etd: 'Dec 17, 2025',
    eta: 'Jan 04, 2026',
    transitLabel: '18 – 22 Days',
    capacityLabel: '1,100 TEU',
    rateUsd: 2470,
  },
  {
    id: 'bk-shg-ny-4',
    voyageNo: 'SCH-2025-1220',
    vessel: 'MV Sunrise',
    carrier: 'ONE Alliance',
    origin: 'Shanghai',
    destination: 'New York',
    mode: 'Ocean',
    etd: 'Dec 20, 2025',
    eta: 'Jan 07, 2026',
    transitLabel: '18 – 22 Days',
    capacityLabel: '1,100 TEU',
    rateUsd: 2460,
  },
];
