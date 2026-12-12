import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import adminDashboardHeroBg from '../../../../Images/admin-dashboard-hero-bg.png';
import {
  PARTNER_DIRECTORY_SEED,
  PARTNER_ACTIVITY_SEED,
  DEFAULT_PARTNER_SEGMENTS_META,
} from './partnerData';
import { AdminFloatingToast } from './AdminFloatingToast';
import { AdminPartnerViewPage } from './AdminPartnerViewPage';
import {
  PartnerActionModal,
  AdminAddPartnerView,
  AdminPartnerSegmentsView,
} from './AdminPartnerSubViews';
import { AdminPartnerAnalyticsView } from './AdminPartnerAnalyticsView';

const PARTNER_STORAGE_KEY = 'kpl_admin_partners_v1';
const PARTNER_SEGMENTS_STORAGE_KEY = 'kpl_admin_partner_segments_v2';
const PARTNER_LOGS_STORAGE_KEY = 'kpl_admin_partner_logs_v1';

const PARTNER_HERO_COPY = {
  'partners-view': {
    title: 'Partner Management',
    subtitle: 'Manage and monitor your partners, agents and freight forwarders.',
  },
  'partners-add': {
    title: 'Add Partner',
    subtitle: 'Register a new business partner to collaborate with KPL Exim.',
  },
  'partners-segments': {
    title: 'Partner Segments',
    subtitle: 'Categorize and analyze your partners for better collaboration.',
  },
  'partners-analytics': {
    title: 'Partner Performance Analytics',
    subtitle: 'Track and analyze partner performance metrics for better collaboration.',
  },
};

function loadInitialPartnerList(cachedList) {
  if (Array.isArray(cachedList) && cachedList.length > 0) return cachedList;
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage?.getItem(PARTNER_STORAGE_KEY) : null;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback cleanly to seed list
  }
  return PARTNER_DIRECTORY_SEED;
}

function loadInitialPartnerSegments(cachedSegments) {
  if (Array.isArray(cachedSegments) && cachedSegments.length > 0) return cachedSegments;
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage?.getItem(PARTNER_SEGMENTS_STORAGE_KEY) : null;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback cleanly to default partner segments
  }
  return DEFAULT_PARTNER_SEGMENTS_META;
}

function loadInitialPartnerLogs(cachedLogs) {
  if (Array.isArray(cachedLogs) && cachedLogs.length > 0) return cachedLogs;
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage?.getItem(PARTNER_LOGS_STORAGE_KEY) : null;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback cleanly to seed logs
  }
  return PARTNER_ACTIVITY_SEED;
}

function escapeCsvCell(val) {
  return `"${String(val ?? '').replace(/"/g, '""')}"`;
}

const PartnerHeroBanner = ({ subTab }) => {
  const copy = PARTNER_HERO_COPY[subTab] || PARTNER_HERO_COPY['partners-view'];
  return (
    <section
      className="kpl-admin-card"
      style={{
        position: 'relative',
        minHeight: 'clamp(118px, 10vw, 168px)',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        background: 'linear-gradient(90deg, #FBF6F1 0%, #FAF2EA 42%, #FFF6EC 100%)',
        border: '1px solid #F3E2D2',
      }}
    >
      <img
        src={adminDashboardHeroBg}
        alt="KPL container vessel and port gantry cranes at sunset"
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          width: 'min(100%, 1140px)',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center 22%',
          maskImage: 'linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.88) 7%, #000000 18%)',
          WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.88) 7%, #000000 18%)',
          pointerEvents: 'none',
        }}
      />
      <div
        aria-hidden="true"
        className="kpl-admin-hero-scrim"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(90deg, rgba(255, 248, 240, 0.56) 0%, rgba(255, 248, 240, 0.28) 36%, rgba(255, 248, 240, 0) 56%)',
          pointerEvents: 'none',
        }}
      />

      <div
        className="kpl-admin-hero-inner"
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          padding: '22px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <span
            aria-hidden="true"
            style={{
              width: '4px',
              height: '50px',
              borderRadius: '9999px',
              background: 'linear-gradient(180deg, #FF7A00 0%, #EA580C 100%)',
              flexShrink: 0,
            }}
          />

          <div>
            <h1
              style={{
                fontSize: '27px',
                fontWeight: '800',
                color: '#0F172A',
                letterSpacing: '-0.02em',
                margin: 0,
                lineHeight: 1.18,
              }}
            >
              {copy.title}
            </h1>
            <p
              style={{
                fontSize: '13.5px',
                fontWeight: '500',
                color: '#475569',
                margin: '4px 0 0',
                lineHeight: 1.4,
              }}
            >
              {copy.subtitle}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export const AdminPartnerManagementSection = ({
  activeSubTab,
  onSelectSection,
  sessionCacheRef,
}) => {
  const cached = sessionCacheRef?.current || {};
  const [partners, setPartners] = useState(() => loadInitialPartnerList(cached.partners));
  const [segmentDefinitions, setSegmentDefinitions] = useState(() =>
    loadInitialPartnerSegments(cached.segmentDefinitions)
  );
  const [partnerLogs, setPartnerLogs] = useState(() => loadInitialPartnerLogs(cached.partnerLogs));
  const [segmentRedirectFilter, setSegmentRedirectFilter] = useState('');
  const [modalState, setModalState] = useState({ mode: null, partner: null });
  const [toastMessage, setToastMessage] = useState('');
  const toastTimerRef = useRef(null);

  const normalizedSubTab = PARTNER_HERO_COPY[activeSubTab] ? activeSubTab : 'partners-view';

  useEffect(() => {
    if (sessionCacheRef) {
      sessionCacheRef.current = {
        partners,
        segmentDefinitions,
        partnerLogs,
      };
    }
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(PARTNER_STORAGE_KEY, JSON.stringify(partners));
        window.localStorage.setItem(PARTNER_SEGMENTS_STORAGE_KEY, JSON.stringify(segmentDefinitions));
        window.localStorage.setItem(PARTNER_LOGS_STORAGE_KEY, JSON.stringify(partnerLogs));
      }
    } catch {
      // Ignore quota restriction gracefully
    }
  }, [partners, segmentDefinitions, partnerLogs, sessionCacheRef]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(''), 3400);
  };

  const appendPartnerLog = ({ partnerId, partnerName, category, iconType = 'profile', action, details, status = 'Success' }) => {
    const nowLabel = new Date().toLocaleString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).replace(',', ' ·');

    setPartnerLogs((prev) => [
      {
        id: `pact-${Date.now()}`,
        eventId: `PRT-EVT-${Math.floor(100 + Math.random() * 899)}`,
        partnerId,
        partnerName,
        category,
        iconType,
        action,
        details: details || action,
        actor: 'System Administrator',
        timestamp: nowLabel,
        status,
      },
      ...prev,
    ]);
  };

  const handleCreatePartner = (newPartnerInput) => {
    const nextNum =
      partners.reduce((mx, p) => {
        const parsed = parseInt(String(p.partnerId || '').replace(/\D/g, ''), 10);
        return Number.isFinite(parsed) && parsed > mx ? parsed : mx;
      }, 1012) + 1;
    const partnerObj = {
      ...newPartnerInput,
      id: `prt-${nextNum}`,
      partnerId: `PRT-${nextNum}`,
    };
    setPartners((prev) => [partnerObj, ...prev]);
    appendPartnerLog({
      partnerId: partnerObj.partnerId,
      partnerName: partnerObj.name,
      category: 'Partner Profile',
      iconType: 'profile',
      action: `${partnerObj.name} onboarded as ${partnerObj.type}`,
      details: `${partnerObj.location} (${partnerObj.region}) · Committed SLA ${partnerObj.onTimeSla}`,
      status: 'Success',
    });
    showToast(`${partnerObj.name} (${partnerObj.partnerId}) onboarded successfully.`);
    return partnerObj;
  };

  const handleSaveEditedPartner = (updated) => {
    setPartners((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setModalState({ mode: null, partner: null });
    appendPartnerLog({
      partnerId: updated.partnerId,
      partnerName: updated.name,
      category: 'Partner Profile',
      iconType: 'profile',
      action: `${updated.name} profile & SLA updated`,
      details: `Updated SLA to ${updated.onTimeSla} across ${updated.activeLanes} active lanes`,
      status: 'Success',
    });
    showToast(`Saved updates for ${updated.name}.`);
  };

  const handleToggleStatus = (partnerId) => {
    let toggledPartner = null;
    setPartners((prev) =>
      prev.map((p) => {
        if (p.id !== partnerId) return p;
        const nextStatus = p.status === 'Active' ? 'Inactive' : 'Active';
        toggledPartner = { ...p, status: nextStatus };
        return toggledPartner;
      })
    );
    if (toggledPartner) {
      setModalState((prev) => (prev.partner?.id === partnerId ? { ...prev, partner: toggledPartner } : prev));
      appendPartnerLog({
        partnerId: toggledPartner.partnerId,
        partnerName: toggledPartner.name,
        category: 'SLA & Status',
        iconType: toggledPartner.status === 'Inactive' ? 'alert' : 'profile',
        action: `${toggledPartner.name} status set to ${toggledPartner.status}`,
        details: `Admin updated partner operational state to ${toggledPartner.status}`,
        status: toggledPartner.status === 'Inactive' ? 'Flagged' : 'Success',
      });
      showToast(`${toggledPartner.name} marked ${toggledPartner.status}.`);
    }
  };

  const handleBulkUpdateStatus = (ids, nextStatus) => {
    setPartners((prev) => prev.map((p) => (ids.includes(p.id) ? { ...p, status: nextStatus } : p)));
    appendPartnerLog({
      partnerId: `${ids.length} Partners`,
      partnerName: 'Bulk Partner Update',
      category: 'SLA & Status',
      iconType: 'segment',
      action: `Bulk updated ${ids.length} partners to ${nextStatus}`,
      details: `Applied status ${nextStatus} across ${ids.length} selected Partner Directory records`,
      status: 'Success',
    });
    showToast(`Updated ${ids.length} partner record(s) to ${nextStatus}.`);
  };

  const handleDeletePartner = (id) => {
    const target = partners.find((p) => p.id === id);
    setPartners((prev) => prev.filter((p) => p.id !== id));
    setModalState({ mode: null, partner: null });
    if (target) {
      appendPartnerLog({
        partnerId: target.partnerId,
        partnerName: target.name,
        category: 'SLA & Status',
        iconType: 'alert',
        action: `${target.name} removed from active directory`,
        details: `Archived partner ${target.partnerId} (${target.type})`,
        status: 'Flagged',
      });
      showToast(`Removed ${target.name} from Partner Directory.`);
    }
  };

  const handleExportPartnersCsv = (rows, label) => {
    const list = Array.isArray(rows) ? rows : partners;
    const lines = [
      ['Partner ID', 'Partner Name', 'Partner Type', 'Region', 'Status', 'Performance %', 'Active Lanes', 'Annual Volume USD']
        .map(escapeCsvCell)
        .join(','),
      ...list.map((p) =>
        [
          p.partnerId,
          p.name,
          p.type,
          p.region,
          p.status,
          p.performanceScore,
          p.activeLanes,
          p.annualVolumeUsd,
        ]
          .map(escapeCsvCell)
          .join(',')
      ),
    ];
    try {
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kpl-partners-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Fallback gracefully
    }
    appendPartnerLog({
      partnerId: 'PRT-EXPORT',
      partnerName: 'Partner Directory Export',
      category: 'Operations',
      iconType: 'rate',
      action: `Exported ${list.length} partner records (${label || 'All'})`,
      details: `Generated Partner Directory CSV for ${label || 'All Partners'}`,
      status: 'Success',
    });
    showToast(`Exported ${list.length} partner record(s) to CSV.`);
  };

  const handleCreateCustomSegment = (newSeg) => {
    setSegmentDefinitions((prev) => [...prev, newSeg]);
    appendPartnerLog({
      partnerId: 'SEG-NEW',
      partnerName: newSeg.name,
      category: 'Segments',
      iconType: 'segment',
      action: `Created custom partner segment "${newSeg.name}"`,
      details: `${newSeg.description} (${newSeg.growthRate} target growth)`,
      status: 'Success',
    });
    showToast(`Custom partner segment "${newSeg.name}" added.`);
  };

  const handleDeleteCustomSegment = (segName) => {
    setSegmentDefinitions((prev) => prev.filter((s) => !(s.isCustom && s.name === segName)));
    appendPartnerLog({
      partnerId: 'SEG-DEL',
      partnerName: segName,
      category: 'Segments',
      iconType: 'alert',
      action: `Removed custom partner segment "${segName}"`,
      details: `Deleted custom tier definition "${segName}"`,
      status: 'Success',
    });
    showToast(`Deleted custom partner segment "${segName}".`);
  };

  const handlePromotePartnersSegment = (ids) => {
    if (!ids?.length) {
      showToast('All qualifying partners are already on Strategic Carrier tier.');
      return;
    }
    setPartners((prev) =>
      prev.map((p) => (ids.includes(p.id) ? { ...p, type: 'Carrier', contractTier: 'Strategic', isTopPerformer: true } : p))
    );
    appendPartnerLog({
      partnerId: `${ids.length} Partners`,
      partnerName: 'Partner Segment Promotion',
      category: 'Segments',
      iconType: 'segment',
      action: `Promoted ${ids.length} qualifying partner(s) to Carrier tier`,
      details: 'Elevated high-SLA partners into Strategic Carrier allocation tier',
      status: 'Success',
    });
    showToast(`Promoted ${ids.length} partner(s) to Strategic Carrier tier.`);
  };

  const handleInspectPartnerById = (partnerId) => {
    const match = partners.find((p) => p.partnerId === partnerId || p.id === partnerId);
    if (match) {
      setModalState({ mode: 'view', partner: match });
    } else {
      onSelectSection?.('partners', 'partners-view');
    }
  };

  const handleResolveLogFlag = (logId) => {
    setPartnerLogs((prev) =>
      prev.map((l) => (l.id === logId ? { ...l, status: 'Success' } : l))
    );
    showToast('Partner SLA alert marked resolved.');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <PartnerHeroBanner subTab={normalizedSubTab} />

      <AnimatePresence mode="wait">
        <motion.div
          key={normalizedSubTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          {normalizedSubTab === 'partners-view' && (
            <AdminPartnerViewPage
              partners={partners}
              partnerLogs={partnerLogs}
              initialSegmentFilter={segmentRedirectFilter}
              onClearInitialSegmentFilter={() => setSegmentRedirectFilter('')}
              onNavigateAddPartner={() => onSelectSection?.('partners', 'partners-add')}
              onNavigateAnalytics={() => onSelectSection?.('partners', 'partners-analytics')}
              onInspectPartner={(partner) => setModalState({ mode: 'view', partner })}
              onEditPartner={(partner) => setModalState({ mode: 'edit', partner })}
              onToggleStatus={handleToggleStatus}
              onBulkUpdateStatus={handleBulkUpdateStatus}
              onRequestDeletePartner={(partner) => setModalState({ mode: 'delete', partner })}
              onExportPartnersCsv={handleExportPartnersCsv}
              onNotify={showToast}
            />
          )}

          {normalizedSubTab === 'partners-add' && (
            <AdminAddPartnerView
              segmentDefinitions={segmentDefinitions}
              onCreatePartner={handleCreatePartner}
              onCancel={() => onSelectSection?.('partners', 'partners-view')}
              onNavigateViewPartners={() => onSelectSection?.('partners', 'partners-view')}
              onNavigateAnalytics={() => onSelectSection?.('partners', 'partners-analytics')}
              onNotify={showToast}
            />
          )}

          {normalizedSubTab === 'partners-segments' && (
            <AdminPartnerSegmentsView
              partners={partners}
              segmentDefinitions={segmentDefinitions}
              onCreateCustomSegment={handleCreateCustomSegment}
              onDeleteCustomSegment={handleDeleteCustomSegment}
              onPromotePartnersSegment={handlePromotePartnersSegment}
              onRefreshSegments={() => {
                appendPartnerLog({
                  partnerId: 'SEG-SYNC',
                  partnerName: 'Partner Segments Sync',
                  category: 'Segments',
                  iconType: 'segment',
                  action: 'Refreshed Partner Segments metrics',
                  details: `Reconciled ${segmentDefinitions.length} partner segment tiers`,
                  status: 'Success',
                });
                showToast('Partner segment metrics refreshed.');
              }}
              onInspectSegmentInView={(segName) => {
                setSegmentRedirectFilter(segName);
                onSelectSection?.('partners', 'partners-view');
              }}
              onNotify={showToast}
            />
          )}

          {normalizedSubTab === 'partners-analytics' && (
            <AdminPartnerAnalyticsView
              partners={partners}
              partnerLogs={partnerLogs}
              onInspectPartnerById={handleInspectPartnerById}
              onResolveLogFlag={handleResolveLogFlag}
              onNotify={showToast}
            />
          )}
        </motion.div>
      </AnimatePresence>

      <PartnerActionModal
        mode={modalState.mode}
        partner={modalState.partner}
        onClose={() => setModalState({ mode: null, partner: null })}
        onSwitchToEdit={() => setModalState((p) => ({ ...p, mode: 'edit' }))}
        onSaveEdit={handleSaveEditedPartner}
        onToggleStatus={handleToggleStatus}
        onConfirmDelete={handleDeletePartner}
      />

      <AdminFloatingToast message={toastMessage} onDismiss={() => setToastMessage('')} />
    </div>
  );
};
