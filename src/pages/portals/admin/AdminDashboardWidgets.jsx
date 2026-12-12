import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock,
  ArrowRight,
  Zap,
  Activity,
  CheckCircle2,
  ArrowDownLeft,
  ArrowUpRight,
  X,
} from 'lucide-react';
import {
  RECENT_ACTIVITIES,
  QUICK_ACTIONS,
  SYSTEM_STATUS_ITEMS,
} from './adminData';

/**
 * Generates a smooth cubic-spline SVG wave curve + area polygon for KPI sparkline visuals.
 */
export function buildSmoothSparkPaths(values) {
  const width = 114;
  const height = 44;
  const padY = 6;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(max - min, 1);

  const coords = values.map((val, idx) => {
    const x = 4 + (idx / Math.max(values.length - 1, 1)) * (width - 8);
    const y = height - padY - ((val - min) / span) * (height - padY * 2);
    return { x, y };
  });

  let line = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[Math.max(i - 1, 0)];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[Math.min(i + 2, coords.length - 1)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    line += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }

  const last = coords[coords.length - 1];
  const area = `${line} L ${last.x.toFixed(1)} ${height} L ${coords[0].x.toFixed(1)} ${height} Z`;

  return { line, area, coords, width, height };
}

/**
 * Animated count-up formatter preserving comma grouping cleanly on mount.
 */
function useCountUp(target, durationMs = 550) {
  const [displayValue, setDisplayValue] = useState(target);

  useEffect(() => {
    let frameId;
    const startVal = Math.round(target * 0.82);
    const startTime = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - startTime) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(startVal + (target - startVal) * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, durationMs]);

  return displayValue.toLocaleString();
}

/**
 * Interactive KPI Summary Card with glossy 3D orange medallion, smooth Bezier sparkline scrubber,
 * trend pill, and click-to-inspect breakdown support.
 */
export const AdminKpiCard = ({ card, isSelected, onSelect }) => {
  const Icon = card.icon;
  const spark = buildSmoothSparkPaths(card.sparkPoints);
  const animatedValue = useCountUp(card.numericValue);

  const [hovered, setHovered] = useState(false);
  const [scrubIndex, setScrubIndex] = useState(null);

  const historyLen = card.monthlyHistory?.length || 1;
  const activeHistory =
    scrubIndex !== null ? card.monthlyHistory?.[scrubIndex] : null;
  const mappedCoordIdx =
    scrubIndex !== null
      ? Math.round((scrubIndex / Math.max(historyLen - 1, 1)) * (spark.coords.length - 1))
      : spark.coords.length - 1;
  const activeDot = spark.coords[mappedCoordIdx];

  const handleSparkMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 0.999);
    const totalSteps = card.monthlyHistory?.length || 0;
    if (totalSteps > 0) {
      setScrubIndex(Math.floor(ratio * totalSteps));
    }
  };

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(card.id)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setScrubIndex(null);
      }}
      whileTap={{ scale: 0.992 }}
      aria-pressed={isSelected}
      aria-label={`${card.title}: ${card.value}, up ${card.change}. Click for operational breakdown.`}
      className="kpl-admin-card"
      style={{
        width: '100%',
        padding: '17px 18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        position: 'relative',
        overflow: 'hidden',
        minHeight: '104px',
        textAlign: 'left',
        background: isSelected
          ? 'linear-gradient(180deg, #FFFBF6 0%, #FFF7EE 100%)'
          : 'linear-gradient(180deg, #FFFFFF 0%, #FFFCFA 100%)',
        border: isSelected
          ? '1.5px solid #FF7A00'
          : hovered
          ? '1.5px solid #FDBA74'
          : '1px solid #EFECE8',
        boxShadow: isSelected
          ? '0 10px 26px rgba(255, 122, 0, 0.16), inset 0 1px 0 #FFFFFF'
          : hovered
          ? '0 12px 26px rgba(234, 88, 12, 0.11), inset 0 1px 0 #FFFFFF'
          : '0 4px 20px rgba(15, 23, 42, 0.04), inset 0 1px 0 #FFFFFF',
        transition:
          'border-color 0.18s ease, box-shadow 0.2s ease, background 0.2s ease',
      }}
    >
      {/* Top Edge Accent Bar (fades in smoothly in-place without sliding) */}
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          background: 'linear-gradient(90deg, #FF7300 0%, #FFA238 100%)',
          opacity: isSelected || hovered ? 1 : 0,
          transition: 'opacity 0.2s ease',
        }}
      />

      {/* Subtle Interactive Corner Affordance / Live Sparkline Scrub Pill */}
      <div
        style={{
          position: 'absolute',
          top: '10px',
          right: '12px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          zIndex: 2,
          pointerEvents: 'none',
        }}
      >
        {activeHistory ? (
          <span
            style={{
              fontSize: '10px',
              fontWeight: '700',
              color: '#9A3412',
              backgroundColor: '#FFF3E6',
              border: '1px solid #FCD9BA',
              borderRadius: '9999px',
              padding: '2px 7px',
              whiteSpace: 'nowrap',
            }}
          >
            {activeHistory.label.split(' ')[0]} · {activeHistory.value}
          </span>
        ) : (
          <span
            style={{
              fontSize: '10px',
              fontWeight: '700',
              color: isSelected ? '#FFFFFF' : '#EA580C',
              backgroundColor: isSelected ? '#FF7A00' : '#FFF7ED',
              border: isSelected ? '1px solid #FF7A00' : '1px solid #FED7AA',
              borderRadius: '9999px',
              padding: '2px 7px',
              opacity: isSelected || hovered ? 1 : 0,
              transition: 'opacity 0.18s ease',
            }}
          >
            {isSelected ? 'Selected' : 'Inspect'}
          </span>
        )}
      </div>

      {/* Left Medallion + Primary Values */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', zIndex: 1 }}>
        <div
          style={{
            position: 'relative',
            width: '52px',
            height: '52px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #FFA229 0%, #FF6B00 65%, #EA580C 100%)',
            boxShadow: hovered || isSelected
              ? 'inset 0 2px 3px rgba(255, 255, 255, 0.45), 0 0 0 5px rgba(255, 138, 36, 0.18), 0 8px 18px rgba(255, 115, 0, 0.34)'
              : 'inset 0 2px 3px rgba(255, 255, 255, 0.4), 0 0 0 3px rgba(255, 138, 36, 0.1), 0 6px 14px rgba(255, 115, 0, 0.24)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            overflow: 'hidden',
            transform: hovered || isSelected ? 'scale(1.05)' : 'scale(1)',
            transition: 'transform 0.2s ease, box-shadow 0.2s ease',
          }}
        >
          <AnimatePresence>
            {hovered && (
              <motion.span
                initial={{ x: '-120%', opacity: 0 }}
                animate={{ x: '160%', opacity: [0, 0.6, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: 'easeInOut' }}
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '65%',
                  background:
                    'linear-gradient(105deg, transparent 20%, rgba(255, 255, 255, 0.7) 50%, transparent 80%)',
                  pointerEvents: 'none',
                }}
              />
            )}
          </AnimatePresence>

          <Icon
            size={23}
            color="#FFFFFF"
            strokeWidth={2.05}
            style={{
              position: 'relative',
              zIndex: 1,
              filter: 'drop-shadow(0 1px 2px rgba(154, 52, 18, 0.28))',
            }}
          />

          {card.badgeArrow && (
            <span
              style={{
                position: 'absolute',
                bottom: '5px',
                right: '5px',
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                backgroundColor: '#FFFFFF',
                border: '1.5px solid #FF7A00',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.16)',
                zIndex: 2,
              }}
            >
              {card.badgeArrow === 'in' ? (
                <ArrowDownLeft size={10} color="#EA580C" strokeWidth={2.8} />
              ) : (
                <ArrowUpRight size={10} color="#EA580C" strokeWidth={2.8} />
              )}
            </span>
          )}
        </div>

        <div>
          <div
            style={{
              fontSize: '12.5px',
              fontWeight: '600',
              color: hovered || isSelected ? '#9A3412' : '#475569',
              transition: 'color 0.18s ease',
            }}
          >
            {card.title}
          </div>
          <div
            style={{
              fontSize: '24.5px',
              fontWeight: '800',
              color: '#0F172A',
              letterSpacing: '-0.025em',
              lineHeight: 1.15,
              marginTop: '2px',
            }}
          >
            {animatedValue}
          </div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              marginTop: '4px',
            }}
          >
            <span
              style={{
                fontSize: '11.5px',
                fontWeight: '700',
                color: '#15803D',
                backgroundColor: '#ECFDF5',
                border: '1px solid #BBF7D0',
                borderRadius: '9999px',
                padding: '1px 7px',
                lineHeight: 1.45,
              }}
            >
              ↑ {card.change}
            </span>
            <span style={{ fontSize: '10.5px', fontWeight: '500', color: '#94A3B8' }}>
              {card.comparison}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom-Right Interactive Smooth Sparkline Scrubber */}
      <div
        onMouseMove={handleSparkMove}
        onMouseLeave={() => setScrubIndex(null)}
        style={{
          position: 'absolute',
          right: '2px',
          bottom: '0',
          width: `${spark.width}px`,
          height: `${spark.height}px`,
          zIndex: 2,
        }}
      >
        <svg
          width={spark.width}
          height={spark.height}
          viewBox={`0 0 ${spark.width} ${spark.height}`}
          aria-hidden="true"
          style={{ display: 'block', overflow: 'visible' }}
        >
          <defs>
            <linearGradient id={`spark-${card.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor="#FB923C"
                stopOpacity={hovered || isSelected ? 0.42 : 0.28}
              />
              <stop offset="100%" stopColor="#FB923C" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d={spark.area} fill={`url(#spark-${card.id})`} />
          <path
            d={spark.line}
            fill="none"
            stroke={hovered || isSelected ? '#EA580C' : '#FDBA74'}
            strokeWidth={hovered || isSelected ? '2.2' : '1.9'}
            strokeLinecap="round"
            style={{ transition: 'stroke 0.2s ease, stroke-width 0.2s ease' }}
          />
          {activeDot && (
            <>
              <circle
                cx={activeDot.x}
                cy={activeDot.y}
                r={hovered || isSelected ? 6 : 4.5}
                fill="#FF7A00"
                fillOpacity="0.22"
              />
              <circle
                cx={activeDot.x}
                cy={activeDot.y}
                r={hovered || isSelected ? 3.2 : 2.5}
                fill={hovered || isSelected ? '#EA580C' : '#F97316'}
                stroke="#FFFFFF"
                strokeWidth="1.2"
              />
            </>
          )}
        </svg>
      </div>
    </motion.button>
  );
};

/**
 * Expandable 1-line Operational Breakdown Drawer rendered below the KPI grid when a KPI card is clicked.
 */
export const AdminKpiBreakdownBar = ({ card, onClose, onNavigateModule }) => {
  const Icon = card.icon;
  return (
    <motion.section
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      style={{ overflow: 'hidden' }}
    >
      <div
        className="kpl-admin-card"
        style={{
          padding: '12px 18px',
          background: 'linear-gradient(90deg, #FFFBF6 0%, #FFFFFF 45%, #FFFDFB 100%)',
          border: '1px solid #FCD9BA',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '14px',
        }}
      >
        {/* Summary Label */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #FF8C1A 0%, #EA580C 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Icon size={15} color="#FFFFFF" />
          </span>
          <div>
            <div style={{ fontSize: '13px', fontWeight: '700', color: '#0F172A' }}>
              {card.title} Breakdown
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B' }}>{card.deltaSummary}</div>
          </div>
        </div>

        {/* Sub-Metrics */}
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          {card.breakdown.map((sub) => (
            <div
              key={sub.label}
              style={{
                padding: '6px 12px',
                borderRadius: '10px',
                backgroundColor: '#FFF7ED',
                border: '1px solid #FFEDD5',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span style={{ fontSize: '11.5px', fontWeight: '500', color: '#475569' }}>
                {sub.label}:
              </span>
              <span style={{ fontSize: '12.5px', fontWeight: '800', color: '#0F172A' }}>
                {sub.value}
              </span>
              <span
                style={{
                  fontSize: '10.5px',
                  fontWeight: '700',
                  color: '#EA580C',
                  backgroundColor: '#FFFFFF',
                  padding: '1px 6px',
                  borderRadius: '9999px',
                  border: '1px solid #FED7AA',
                }}
              >
                {sub.share}
              </span>
            </div>
          ))}
        </div>

        {/* CTA + Close */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={() => onNavigateModule(card.targetTab, card.targetSubTab || null)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 13px',
              borderRadius: '9px',
              background: 'linear-gradient(135deg, #FF7300 0%, #EA580C 100%)',
              color: '#FFFFFF',
              fontSize: '12px',
              fontWeight: '700',
              boxShadow: '0 4px 12px rgba(234, 88, 12, 0.25)',
            }}
          >
            <span>{card.targetLabel}</span>
            <ArrowRight size={13} />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close breakdown"
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#64748B',
            }}
          >
            <X size={14} />
          </button>
        </div>
      </div>
    </motion.section>
  );
};

export const RecentActivitiesCard = ({ onViewAll }) => (
  <section className="kpl-admin-card" style={{ padding: '18px 20px' }}>
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '16px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Clock size={18} color="#EA580C" strokeWidth={2.2} />
        <h3 style={{ fontSize: '15.5px', fontWeight: '700', color: '#1E293B', margin: 0 }}>
          Recent Activities
        </h3>
      </div>

      <button
        type="button"
        onClick={onViewAll}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          fontSize: '12.5px',
          fontWeight: '600',
          color: '#EA580C',
        }}
      >
        <span>View All</span>
        <ArrowRight size={13} />
      </button>
    </div>

    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '15px' }}>
      {/* Timeline Vertical Connector */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: '16px',
          top: '18px',
          bottom: '18px',
          width: '2px',
          backgroundColor: '#FED7AA',
        }}
      />

      {RECENT_ACTIVITIES.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.id}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px',
              position: 'relative',
              zIndex: 1,
            }}
          >
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                backgroundColor: '#FFF7ED',
                border: '1px solid #FED7AA',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Icon size={15} color="#EA580C" strokeWidth={2} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: '12.5px',
                  fontWeight: '600',
                  color: '#1E293B',
                  lineHeight: 1.35,
                }}
              >
                {item.text}
              </div>
              <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                {item.timestamp}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  </section>
);

export const QuickActionsCard = ({ onActionClick }) => (
  <section className="kpl-admin-card" style={{ padding: '18px 20px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
      <Zap size={18} color="#EA580C" fill="#EA580C" strokeWidth={1.6} />
      <h3 style={{ fontSize: '15.5px', fontWeight: '700', color: '#1E293B', margin: 0 }}>
        Quick Actions
      </h3>
    </div>

    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
        gap: '10px',
      }}
      className="kpl-admin-actions-grid"
    >
      {QUICK_ACTIONS.map((action) => {
        const Icon = action.icon;
        return (
          <button
            key={action.id}
            type="button"
            onClick={() => onActionClick(action.targetTab)}
            className="kpl-admin-action-tile"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '9px',
              minHeight: '60px',
              padding: '11px 10px',
              borderRadius: '12px',
              backgroundColor: '#FFF9F2',
              border: '1px solid #FFEDD5',
              textAlign: 'left',
            }}
          >
            <span
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: '#FFEDD5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Icon size={15} color="#EA580C" strokeWidth={2.1} />
            </span>
            <span
              style={{
                fontSize: '12px',
                fontWeight: '700',
                color: '#1E293B',
                lineHeight: 1.25,
              }}
            >
              {action.label}
            </span>
          </button>
        );
      })}
    </div>
  </section>
);

export const SystemStatusCard = () => (
  <section className="kpl-admin-card" style={{ padding: '18px 20px' }}>
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8px',
        marginBottom: '16px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Activity size={18} color="#EA580C" strokeWidth={2.2} />
        <h3 style={{ fontSize: '15.5px', fontWeight: '700', color: '#1E293B', margin: 0 }}>
          System Status
        </h3>
      </div>

      <span
        style={{
          fontSize: '11px',
          fontWeight: '600',
          color: '#15803D',
          backgroundColor: '#DCFCE7',
          border: '1px solid #BBF7D0',
          padding: '4px 10px',
          borderRadius: '9999px',
          whiteSpace: 'nowrap',
        }}
      >
        All Systems Operational
      </span>
    </div>

    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {SYSTEM_STATUS_ITEMS.map((service) => (
        <div
          key={service.id}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '13px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
            <CheckCircle2 size={17} color="#FFFFFF" fill="#16A34A" strokeWidth={2.2} />
            <span style={{ fontWeight: '500', color: '#334155' }}>{service.label}</span>
          </div>
          <span style={{ fontSize: '12.5px', fontWeight: '600', color: '#16A34A' }}>
            {service.status}
          </span>
        </div>
      ))}
    </div>
  </section>
);
