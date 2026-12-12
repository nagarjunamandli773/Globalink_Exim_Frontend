import React from 'react';
import { MapPin, Ship } from 'lucide-react';
import { TRADE_FOOTPRINT_HUB, TRADE_FOOTPRINT_DESTINATIONS } from './adminData';

/**
 * Global Trade Footprint map card using existing dotted world map asset and glowing orange route arcs.
 */
export const GlobalTradeFootprintCard = () => (
  <section
    className="kpl-admin-card"
    style={{
      padding: '18px 20px 16px 20px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
    }}
  >
    {/* Header */}
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
      <MapPin size={18} color="#EA580C" strokeWidth={2.4} />
      <h3 style={{ fontSize: '15.5px', fontWeight: '700', color: '#1E293B', margin: 0 }}>
        Global Trade Footprint
      </h3>
    </div>

    {/* Map Container locked cleanly to 3840:1700 aspect ratio */}
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '396px',
        aspectRatio: '3840 / 1700',
        borderRadius: '12px',
        overflow: 'hidden',
        backgroundColor: '#F8FAFC',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: 'auto',
      }}
    >
      <img
        src="/KPL_Background_Fitted.png"
        alt="Global Trade Footprint Map"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          filter: 'grayscale(100%) contrast(1.22) brightness(0.95)',
          opacity: 0.56,
          pointerEvents: 'none',
        }}
      />

      {/* Trade Route Arcs & Hub Markers */}
      <svg
        viewBox="0 0 3840 1700"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
        }}
        role="img"
        aria-label="Global maritime trade routes radiating from KPL Network hub"
      >
        <defs>
          <radialGradient id="kplHubHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF7A00" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#FB923C" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#FB923C" stopOpacity="0" />
          </radialGradient>
        </defs>

        {TRADE_FOOTPRINT_DESTINATIONS.map((dest) => (
          <g key={dest.id}>
            <path
              d={`M ${TRADE_FOOTPRINT_HUB.x} ${TRADE_FOOTPRINT_HUB.y} Q ${dest.ctrlX} ${dest.ctrlY}, ${dest.x} ${dest.y}`}
              fill="none"
              stroke="#F59E0B"
              strokeOpacity="0.72"
              strokeWidth="12"
              strokeDasharray="24 18"
              strokeLinecap="round"
            />
            <circle cx={dest.x} cy={dest.y} r="58" fill="#FB923C" fillOpacity="0.22" />
            <circle cx={dest.x} cy={dest.y} r="28" fill="#F97316" stroke="#FFFFFF" strokeWidth="8" />
          </g>
        ))}

        {/* Radiating Primary KPL Hub */}
        <circle cx={TRADE_FOOTPRINT_HUB.x} cy={TRADE_FOOTPRINT_HUB.y} r="230" fill="url(#kplHubHalo)" />
        <circle
          cx={TRADE_FOOTPRINT_HUB.x}
          cy={TRADE_FOOTPRINT_HUB.y}
          r="118"
          fill="#FF8C1A"
          fillOpacity="0.34"
          stroke="#F97316"
          strokeOpacity="0.5"
          strokeWidth="6"
        />
        <circle
          cx={TRADE_FOOTPRINT_HUB.x}
          cy={TRADE_FOOTPRINT_HUB.y}
          r="66"
          fill="#EA580C"
          stroke="#FFFFFF"
          strokeWidth="10"
        />
      </svg>

      {/* Center Hub Ship Glyph + "KPL Global Network" Floating Callout */}
      <div
        style={{
          position: 'absolute',
          left: '71.5%',
          top: '49.2%',
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ship size={12} color="#FFFFFF" strokeWidth={2.4} />
      </div>

      <div
        style={{
          position: 'absolute',
          left: '75.5%',
          top: '34%',
          backgroundColor: 'rgba(255, 255, 255, 0.94)',
          border: '1px solid #F1F5F9',
          borderRadius: '10px',
          padding: '6px 10px',
          boxShadow: '0 6px 18px rgba(15, 23, 42, 0.08)',
          pointerEvents: 'none',
        }}
      >
        <div style={{ fontSize: '12.5px', fontWeight: '800', color: '#0F172A', lineHeight: 1.15 }}>
          {TRADE_FOOTPRINT_HUB.label}
        </div>
        <div style={{ fontSize: '10.5px', fontWeight: '500', color: '#475569', whiteSpace: 'nowrap' }}>
          {TRADE_FOOTPRINT_HUB.subtitle}
        </div>
      </div>
    </div>
  </section>
);
