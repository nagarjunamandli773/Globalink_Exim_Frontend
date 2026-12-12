import React from 'react';
import countriesAtlas from 'world-atlas/countries-110m.json';
import { feature } from 'topojson-client';

const COUNTRY_ISO2_TO_NUM = {
  CN: '156',
  US: '840',
  IN: '356',
  NL: '528',
  AE: '784',
  GB: '826',
  SG: '702',
  DE: '276',
  AU: '036',
  KR: '410',
  CA: '124',
  CH: '756',
  BE: '056',
  SE: '752',
  JP: '392',
  TH: '764',
};

function projectRawLonLat(lon, lat, countryId) {
  let safeLon = lon;
  // Keep Greenland cleanly on west Atlantic frame so no ring segment crosses -25 deg seam
  if (countryId === '304' && safeLon > -25.1) {
    safeLon = -25.1;
  }
  const shifted = safeLon < -25 ? safeLon + 360 : safeLon;
  const x = ((shifted + 25) / 360) * 940 + 30;
  const clampedLat = Math.max(-62, Math.min(78, lat));
  const y = ((82 - clampedLat) / 150) * 392 + 16;
  return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
}

function buildRingPath(ring, countryId) {
  if (!ring || ring.length < 3) return '';
  let d = '';
  let prevX = null;
  for (let i = 0; i < ring.length; i += 1) {
    const [x, y] = projectRawLonLat(ring[i][0], ring[i][1], countryId);
    if (i === 0 || (prevX !== null && Math.abs(x - prevX) > 260)) {
      d += `M ${x} ${y} `;
    } else {
      d += `L ${x} ${y} `;
    }
    prevX = x;
  }
  return `${d}Z `;
}

function geometryToSvgPath(geometry, countryId) {
  if (!geometry) return '';
  if (geometry.type === 'Polygon') {
    return geometry.coordinates.map((r) => buildRingPath(r, countryId)).join('');
  }
  if (geometry.type === 'MultiPolygon') {
    return geometry.coordinates
      .map((poly) => poly.map((r) => buildRingPath(r, countryId)).join(''))
      .join('');
  }
  return '';
}

// Precompute Natural Earth 110m country paths & shoreline once at module load
const WORLD_COUNTRY_PATHS = (() => {
  const fc = feature(countriesAtlas, countriesAtlas.objects.countries);
  return fc.features
    .filter((f) => f.id !== '010') // Omit Antarctica band for maritime route focus
    .map((f) => ({
      id: String(f.id || ''),
      name: f.properties?.name || '',
      d: geometryToSvgPath(f.geometry, String(f.id || '')),
    }))
    .filter((item) => item.d.length > 0);
})();

const OCEAN_LABELS = [
  { label: 'NORTH ATLANTIC', x: 64, y: 120 },
  { label: 'INDIAN OCEAN', x: 262, y: 274 },
  { label: 'ARABIAN SEA', x: 235, y: 196 },
  { label: 'NORTH PACIFIC', x: 562, y: 138 },
  { label: 'SOUTH PACIFIC', x: 604, y: 312 },
];

/**
 * Renders high-precision Natural Earth vector cartography with origin/destination country fills,
 * coastal halo, subtle maritime grid, and ocean typography.
 */
export const WorldBaseMapLayer = ({ originCode, destCode, routeMode = 'live' }) => {
  const originNumId = COUNTRY_ISO2_TO_NUM[String(originCode || '').toUpperCase()];
  const destNumId = COUNTRY_ISO2_TO_NUM[String(destCode || '').toUpperCase()];

  return (
    <>
      <defs>
        <radialGradient id="kplSeaDepth" cx="50%" cy="46%" r="64%">
          <stop offset="0%" stopColor="#E6F4FE" />
          <stop offset="56%" stopColor="#CCE8FE" />
          <stop offset="100%" stopColor="#B6DCFC" />
        </radialGradient>
        <linearGradient id="kplLandBase" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#A2CBF4" />
          <stop offset="100%" stopColor="#8DBDEF" />
        </linearGradient>
        <linearGradient id="kplRouteGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="55%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#C2410C" />
        </linearGradient>
        <filter id="kplCoastShelf" x="-5%" y="-5%" width="110%" height="110%">
          <feDropShadow dx="0" dy="0" stdDeviation="2.6" floodColor="#FFFFFF" floodOpacity="0.65" />
        </filter>
        <filter id="kplPinGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#0F172A" floodOpacity="0.22" />
        </filter>
        <filter id="kplRouteGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#EA580C" floodOpacity="0.34" />
        </filter>
      </defs>

      {/* Ocean backdrop */}
      <rect x="0" y="0" width="1000" height="420" fill="url(#kplSeaDepth)" />

      {/* Crisp Maritime Graticule */}
      <g
        stroke={routeMode === 'route' ? 'rgba(30, 64, 175, 0.16)' : 'rgba(255, 255, 255, 0.42)'}
        strokeWidth={routeMode === 'route' ? '0.75' : '0.6'}
        strokeDasharray={routeMode === 'route' ? '3 3' : 'none'}
      >
        {[82, 146, 210, 274, 338].map((y) => (
          <line key={y} x1="0" y1={y} x2="1000" y2={y} />
        ))}
        {[95, 210, 325, 440, 555, 670, 785, 900].map((x) => (
          <line key={x} x1={x} y1="0" x2={x} y2="420" />
        ))}
      </g>

      {/* Natural Earth Country Silhouettes + Coastal Halo */}
      <g filter="url(#kplCoastShelf)">
        {WORLD_COUNTRY_PATHS.map((country) => {
          const isOrigin = originNumId && country.id === originNumId;
          const isDest = destNumId && country.id === destNumId;
          const fill = isOrigin
            ? '#FDBA74'
            : isDest
              ? '#93C5FD'
              : 'url(#kplLandBase)';
          const stroke = isOrigin
            ? '#EA580C'
            : isDest
              ? '#2563EB'
              : '#E2F1FE';
          const strokeWidth = isOrigin || isDest ? '0.95' : '0.55';
          const fillOpacity = isOrigin || isDest ? 0.88 : 0.94;
          return (
            <path
              key={country.id || country.name}
              d={country.d}
              fill={fill}
              fillOpacity={fillOpacity}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
          );
        })}
      </g>

      {/* Subtle Ocean Region Watermarks */}
      <g
        fontSize="7.2"
        fontWeight="700"
        letterSpacing="1.6px"
        fill="rgba(59, 111, 165, 0.55)"
        style={{ pointerEvents: 'none', userSelect: 'none' }}
      >
        {OCEAN_LABELS.map((item) => (
          <text key={item.label} x={item.x} y={item.y}>
            {item.label}
          </text>
        ))}
      </g>
    </>
  );
};
