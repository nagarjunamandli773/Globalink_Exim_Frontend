export const REPORTS_KPI_BASELINE = {
  totalShipments: 1248,
  totalTradeValueUsd: 12500000,
  exportShipments: 612,
  importShipments: 636,
};

export const GLOBAL_TRADE_REGIONS = [
  { key: 'Asia', label: 'Asia', pct: 38.5, shipments: 480, value: '$4.81M', color: '#2563EB', xPct: 74, yPct: 48 },
  { key: 'Europe', label: 'Europe', pct: 32.0, shipments: 399, value: '$4.00M', color: '#EA580C', xPct: 53, yPct: 33 },
  { key: 'North America', label: 'North America', pct: 18.5, shipments: 231, value: '$2.31M', color: '#16A34A', xPct: 24, yPct: 38 },
  { key: 'Others', label: 'Others', pct: 10.0, shipments: 138, value: '$1.38M', color: '#7C3AED', xPct: 80, yPct: 74 },
];

export const SHIPMENT_TREND_SERIES = {
  '6 Months': [
    { label: 'Jul', exports: 455, imports: 325 },
    { label: 'Aug', exports: 590, imports: 470 },
    { label: 'Sep', exports: 685, imports: 550 },
    { label: 'Oct', exports: 675, imports: 530 },
    { label: 'Nov', exports: 840, imports: 670 },
    { label: 'Dec', exports: 860, imports: 665 },
  ],
  '1 Year': [
    { label: 'Jan', exports: 310, imports: 245 },
    { label: 'Mar', exports: 390, imports: 305 },
    { label: 'May', exports: 440, imports: 340 },
    { label: 'Jul', exports: 455, imports: 325 },
    { label: 'Sep', exports: 685, imports: 550 },
    { label: 'Dec', exports: 860, imports: 665 },
  ],
  Custom: [
    { label: 'W1', exports: 510, imports: 390 },
    { label: 'W2', exports: 580, imports: 445 },
    { label: 'W3', exports: 660, imports: 515 },
    { label: 'W4', exports: 790, imports: 610 },
  ],
};

export const TRADE_BY_MODE_DATA = [
  { key: 'Ocean Freight', label: 'Ocean Freight', pct: 52.0, count: 649, color: '#2563EB' },
  { key: 'Air Freight', label: 'Air Freight', pct: 28.0, count: 349, color: '#EA580C' },
  { key: 'Land Freight', label: 'Land Freight', pct: 12.0, count: 150, color: '#16A34A' },
  { key: 'Others', label: 'Others', pct: 8.0, count: 100, color: '#7C3AED' },
];

export const TOP_TRADING_COUNTRIES = [
  { rank: 1, country: 'United States', region: 'North America', pct: 22.5, barPct: 86, color: '#2563EB', value: '$2.81M', topLane: 'JNPT / Shanghai -> Los Angeles' },
  { rank: 2, country: 'China', region: 'Asia', pct: 18.0, barPct: 72, color: '#EA580C', value: '$2.25M', topLane: 'Shenzhen -> Rotterdam / JNPT' },
  { rank: 3, country: 'Germany', region: 'Europe', pct: 15.0, barPct: 60, color: '#22C55E', value: '$1.88M', topLane: 'Hamburg -> Chennai / Singapore' },
  { rank: 4, country: 'United Kingdom', region: 'Europe', pct: 12.5, barPct: 50, color: '#8B5CF6', value: '$1.56M', topLane: 'Southampton -> Mumbai' },
  { rank: 5, country: 'Singapore', region: 'Asia', pct: 10.0, barPct: 40, color: '#0EA5E9', value: '$1.25M', topLane: 'PSA Hub -> Jebel Ali / HK' },
];

export const REPORT_RECENT_ACTIVITIES = [
  {
    id: 'r-act-1',
    ref: 'KPL-2025-1048',
    text: 'Shipment #KPL-2025-1048 dispatched to USA',
    time: '2 hours ago',
    category: 'Shipment',
    detail: '40ft High-Cube FCL departure verified from Nhava Sheva Terminal to Los Angeles.',
  },
  {
    id: 'r-act-2',
    ref: 'DOC-2025-882',
    text: 'Import documentation approved',
    time: '3 hours ago',
    category: 'Customs',
    detail: 'Commercial invoice & HS Chapter 84 customs manifest cleared with zero discrepancy.',
  },
  {
    id: 'r-act-3',
    ref: 'CUST-1014',
    text: 'New customer registered',
    time: '5 hours ago',
    category: 'Account',
    detail: 'KYB trade compliance check completed for new Corporate Exporter onboarding.',
  },
  {
    id: 'r-act-4',
    ref: 'KPL-2025-1047',
    text: 'Shipment #KPL-2025-1047 arrived in port',
    time: '1 day ago',
    category: 'Shipment',
    detail: 'Ocean vessel berthing confirmed at Rotterdam Europort Terminal ahead of SLA.',
  },
];

export const SHIPMENT_REPORTS_SEED = [
  { id: 'sr-1', shipmentId: 'KPL-2025-1048', direction: 'Export', mode: 'Ocean Freight', corridor: 'Mumbai -> Los Angeles', region: 'North America', cargoValueUsd: 184000, marginPct: '14.8%', transitDays: '19 days', status: 'In Transit', date: 'Dec 11, 2025' },
  { id: 'sr-2', shipmentId: 'KPL-2025-1047', direction: 'Import', mode: 'Ocean Freight', corridor: 'Hamburg -> JNPT', region: 'Europe', cargoValueUsd: 242500, marginPct: '16.2%', transitDays: '21 days', status: 'Cleared', date: 'Dec 10, 2025' },
  { id: 'sr-3', shipmentId: 'KPL-2025-1046', direction: 'Export', mode: 'Air Freight', corridor: 'Delhi -> London LHR', region: 'Europe', cargoValueUsd: 118000, marginPct: '18.5%', transitDays: '2 days', status: 'Delivered', date: 'Dec 09, 2025' },
  { id: 'sr-4', shipmentId: 'KPL-2025-1045', direction: 'Import', mode: 'Ocean Freight', corridor: 'Shenzhen -> Chennai', region: 'Asia', cargoValueUsd: 315000, marginPct: '13.4%', transitDays: '11 days', status: 'Delivered', date: 'Dec 08, 2025' },
  { id: 'sr-5', shipmentId: 'KPL-2025-1044', direction: 'Export', mode: 'Land Freight', corridor: 'Bangalore -> Nhava Sheva', region: 'Asia', cargoValueUsd: 76000, marginPct: '11.9%', transitDays: '3 days', status: 'Delivered', date: 'Dec 07, 2025' },
  { id: 'sr-6', shipmentId: 'KPL-2025-1043', direction: 'Import', mode: 'Air Freight', corridor: 'Singapore -> Mumbai', region: 'Asia', cargoValueUsd: 192000, marginPct: '17.1%', transitDays: '1 day', status: 'Pending Customs', date: 'Dec 06, 2025' },
  { id: 'sr-7', shipmentId: 'KPL-2025-1042', direction: 'Export', mode: 'Ocean Freight', corridor: 'Mundra -> Jebel Ali', region: 'Others', cargoValueUsd: 149000, marginPct: '15.0%', transitDays: '6 days', status: 'Cleared', date: 'Dec 05, 2025' },
];

export const COMMODITY_ANALYTICS_MIX = [
  { name: 'Industrial Machinery & Equipment', hsCode: 'HS-84', share: 31.4, value: '$3.92M', yoy: '+11.2%', color: '#EA580C' },
  { name: 'Electronics & Semiconductors', hsCode: 'HS-85', share: 24.8, value: '$3.10M', yoy: '+14.6%', color: '#2563EB' },
  { name: 'Pharmaceuticals & Cold-Chain', hsCode: 'HS-30', share: 19.2, value: '$2.40M', yoy: '+9.4%', color: '#16A34A' },
  { name: 'Automotive & EV Components', hsCode: 'HS-87', share: 13.6, value: '$1.70M', yoy: '+6.8%', color: '#7C3AED' },
  { name: 'Apparel & Engineered Textiles', hsCode: 'HS-62', share: 11.0, value: '$1.38M', yoy: '+4.5%', color: '#0EA5E9' },
];

export const PERFORMANCE_REPORTS_CARRIERS = [
  { carrier: 'DHL Global Forwarding', corridor: 'APAC – Europe', onTimePct: 98.5, dwellHrs: '11.2 hrs', claimsRate: '0.2%', rating: 'Grade A+' },
  { carrier: 'FedEx Express', corridor: 'Transpacific Air', onTimePct: 97.8, dwellHrs: '9.4 hrs', claimsRate: '0.3%', rating: 'Grade A+' },
  { carrier: 'Maersk Line', corridor: 'JNPT – Rotterdam', onTimePct: 95.2, dwellHrs: '14.8 hrs', claimsRate: '0.6%', rating: 'Grade A' },
  { carrier: 'Expeditors India', corridor: 'South Asia Customs', onTimePct: 96.4, dwellHrs: '12.5 hrs', claimsRate: '0.4%', rating: 'Grade A' },
  { carrier: 'Kuehne + Nagel', corridor: 'EU – North America', onTimePct: 92.1, dwellHrs: '17.1 hrs', claimsRate: '1.1%', rating: 'Review' },
];
