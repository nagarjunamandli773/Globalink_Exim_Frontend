import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import adminDashboardHeroBg from '../../../../Images/admin-dashboard-hero-bg.png';
import {
  CUSTOMER_KPI_BASELINE,
  CUSTOMER_DIRECTORY_SEED,
  CUSTOMER_ACTIVITY_SEED,
} from './customerData';
import { AdminFloatingToast } from './AdminFloatingToast';
import { AdminCustomerViewPage } from './AdminCustomerViewPage';
import {
  DEFAULT_SEGMENTS_META,
  CustomerActionModal,
  DeleteCustomerConfirmModal,
  CustomerSummaryPrintModal,
  AdminAddCustomerView,
  AdminCustomerSegmentsView,
  AdminCustomerActivityLogsView,
} from './AdminCustomerSubViews';

const CUSTOM_SEGMENTS_STORAGE_KEY = 'kpl_admin_customer_segments_v1';
const CUSTOMER_LOGS_STORAGE_KEY = 'kpl_admin_customer_activity_logs_v1';

const loadInitialCustomerLogs = (cachedLogs) => {
  if (Array.isArray(cachedLogs) && cachedLogs.length > 0) return cachedLogs;
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage?.getItem(CUSTOMER_LOGS_STORAGE_KEY) : null;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback cleanly to seed logs
  }
  return CUSTOMER_ACTIVITY_SEED;
};

const loadInitialSegmentDefinitions = (cachedSegments) => {
  if (Array.isArray(cachedSegments) && cachedSegments.length > 0) return cachedSegments;
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage?.getItem(CUSTOM_SEGMENTS_STORAGE_KEY) : null;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const coreIds = new Set(DEFAULT_SEGMENTS_META.map((d) => d.id));
        const customRows = parsed.filter((s) => s && s.isCustom && s.name && !coreIds.has(s.id));
        const mergedCore = DEFAULT_SEGMENTS_META.map((def) => {
          const saved = parsed.find((p) => p && p.id === def.id);
          return saved ? { ...def, description: saved.description || def.description, isCustom: false } : def;
        });
        return [...mergedCore, ...customRows];
      }
    }
  } catch {
    // Fallback cleanly to seed segments
  }
  return DEFAULT_SEGMENTS_META;
};

const CUSTOMER_HERO_COPY = {
  'customers-view': {
    title: 'Customer Management',
    subtitle: 'Manage your customers efficiently with detailed insights and easy controls.',
  },
  'customers-add': {
    title: 'Add Customer',
    subtitle: 'Register a new customer to manage their shipments and services.',
  },
  'customers-segments': {
    title: 'Customer Segments',
    subtitle: 'Analyze and manage customer segments for better business insights.',
  },
  'customers-activity': {
    title: 'Activity Logs',
    subtitle: 'Track customer activities and system events.',
  },
};

const SEED_STATS = (() => ({
  total: CUSTOMER_DIRECTORY_SEED.length,
  active: CUSTOMER_DIRECTORY_SEED.filter((c) => c.status === 'Active').length,
  inactive: CUSTOMER_DIRECTORY_SEED.filter((c) => c.status === 'Inactive').length,
  premium: CUSTOMER_DIRECTORY_SEED.filter((c) => c.isPremium).length,
}))();

function formatCurrentLogTimestamp() {
  const d = new Date();
  const datePart = d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
  const timePart = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  return `${datePart} · ${timePart}`;
}

function escapeCsvCell(val) {
  const s = String(val ?? '');
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

const CustomerHeroBanner = ({ subTab }) => {
  const copy = CUSTOMER_HERO_COPY[subTab] || CUSTOMER_HERO_COPY['customers-view'];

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
                margin: '4px 0 0 0',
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

export const AdminCustomerManagementSection = ({
  activeSubTab = 'customers-view',
  onSelectSection,
  sessionCacheRef,
}) => {
  const cached = sessionCacheRef?.current;

  const [customers, setCustomers] = useState(
    () => (Array.isArray(cached?.customers) ? cached.customers : CUSTOMER_DIRECTORY_SEED)
  );
  const [selectedCustomerId, setSelectedCustomerId] = useState(
    () => cached?.selectedCustomerId || CUSTOMER_DIRECTORY_SEED[0]?.id || null
  );
  const [customerLogs, setCustomerLogs] = useState(
    () => loadInitialCustomerLogs(cached?.customerLogs)
  );
  const [segmentDefinitions, setSegmentDefinitions] = useState(
    () => loadInitialSegmentDefinitions(cached?.segmentDefinitions)
  );
  const [modalState, setModalState] = useState(null); // { mode: 'view' | 'edit' | 'create', customer }
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [summaryPrintData, setSummaryPrintData] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);
  const toastTimerRef = useRef(null);

  const normalizedSubTab = CUSTOMER_HERO_COPY[activeSubTab] ? activeSubTab : 'customers-view';

  useEffect(() => {
    if (sessionCacheRef) {
      sessionCacheRef.current = {
        customers,
        selectedCustomerId,
        customerLogs,
        segmentDefinitions,
      };
    }
  }, [sessionCacheRef, customers, selectedCustomerId, customerLogs, segmentDefinitions]);

  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(CUSTOM_SEGMENTS_STORAGE_KEY, JSON.stringify(segmentDefinitions));
        window.localStorage.setItem(CUSTOMER_LOGS_STORAGE_KEY, JSON.stringify(customerLogs.slice(0, 80)));
      }
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [segmentDefinitions, customerLogs]);

  useEffect(() => () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
  }, []);

  const showToast = (message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMsg(message);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 3200);
  };

  const appendActivityLog = ({
    customerId,
    customerName,
    category,
    action,
    actionType,
    targetKind = 'customer',
    status = 'Success',
  }) => {
    const nextEvtNum = 4109 + customerLogs.length;
    const todayIso = new Date().toISOString().slice(0, 10);
    setCustomerLogs((prev) => [
      {
        id: `clg-${Date.now()}-${prev.length}`,
        eventId: `EVT-${nextEvtNum}`,
        customerId,
        customerName,
        category,
        action,
        actionType,
        targetKind,
        isoDate: todayIso,
        actor: 'Admin User',
        timestamp: formatCurrentLogTimestamp(),
        status,
      },
      ...prev,
    ]);
  };

  const nextCustomerCode = useMemo(() => {
    const maxNum = customers.reduce((max, c) => {
      const m = String(c.customerId || '').match(/(\d+)$/);
      const num = m ? Number(m[1]) : 1000;
      return Math.max(max, num);
    }, 1012);
    return `CUST-${maxNum + 1}`;
  }, [customers]);

  const kpiMetrics = useMemo(() => {
    const liveActive = customers.filter((c) => c.status === 'Active').length;
    const liveInactive = customers.filter((c) => c.status === 'Inactive').length;
    const livePremium = customers.filter((c) => c.isPremium).length;
    return {
      totalCustomers: Math.max(0, CUSTOMER_KPI_BASELINE.totalCustomers + (customers.length - SEED_STATS.total)),
      activeCustomers: Math.max(0, CUSTOMER_KPI_BASELINE.activeCustomers + (liveActive - SEED_STATS.active)),
      inactiveCustomers: Math.max(0, CUSTOMER_KPI_BASELINE.inactiveCustomers + (liveInactive - SEED_STATS.inactive)),
      premiumCustomers: Math.max(0, CUSTOMER_KPI_BASELINE.premiumCustomers + (livePremium - SEED_STATS.premium)),
    };
  }, [customers]);

  const liveModalCustomer = useMemo(() => {
    if (!modalState?.customer?.id) return null;
    return customers.find((c) => c.id === modalState.customer.id) || modalState.customer;
  }, [customers, modalState]);

  const handleCopyEmail = (email) => {
    if (!email) return;
    navigator.clipboard?.writeText?.(email).catch(() => { });
    showToast(`Copied ${email} to clipboard.`);
  };

  const handleSaveCustomerFromModal = (payload) => {
    if (modalState?.mode === 'create') {
      const created = {
        ...payload,
        id: `cust-${Date.now()}`,
        customerId: nextCustomerCode,
        totalShipments: 0,
        totalSpendUsd: 0,
        lastShipment: 'Pending',
      };
      setCustomers((prev) => [created, ...prev]);
      setSelectedCustomerId(created.id);
      appendActivityLog({
        customerId: created.customerId,
        customerName: created.name,
        category: 'Onboarding',
        action: `Created ${created.type} account in ${created.region} (${created.isPremium ? 'VIP Tier' : 'Standard'})`,
      });
      setModalState(null);
      showToast(`Added ${created.name} (${created.customerId}) to customer directory.`);
      return;
    }

    setCustomers((prev) =>
      prev.map((c) => (c.id === payload.id ? { ...c, ...payload } : c))
    );
    setSelectedCustomerId(payload.id);
    appendActivityLog({
      customerId: payload.customerId,
      customerName: payload.name,
      category: 'Profile Updates',
      action: `Updated contact details, ${payload.type} segment, and $${Number(payload.creditLimitUsd).toLocaleString('en-US')} credit limit`,
    });
    setModalState(null);
    showToast(`Saved profile updates for ${payload.name} (${payload.customerId}).`);
  };

  const handleCreateFromAddPage = (payload) => {
    const created = {
      ...payload,
      id: `cust-${Date.now()}`,
      customerId: nextCustomerCode,
      totalShipments: 0,
      totalSpendUsd: 0,
      lastShipment: 'Pending',
      accountManager: payload.accountManager || 'Admin User',
    };
    setCustomers((prev) => [created, ...prev]);
    setSelectedCustomerId(created.id);
    appendActivityLog({
      customerId: created.customerId,
      customerName: created.name,
      category: 'Onboarding',
      action: `Onboarded ${created.type} trade account in ${created.location} (${created.region})`,
    });
    showToast(`Customer ${created.customerId} (${created.name}) created successfully.`);
    return created;
  };

  const handleToggleStatus = (cust) => {
    const nextStatus = cust.status === 'Active' ? 'Inactive' : 'Active';
    setCustomers((prev) => prev.map((c) => (c.id === cust.id ? { ...c, status: nextStatus } : c)));
    appendActivityLog({
      customerId: cust.customerId,
      customerName: cust.name,
      category: 'Tier & Status',
      action: `Changed account status from ${cust.status} to ${nextStatus}`,
      status: nextStatus === 'Inactive' ? 'Flagged' : 'Success',
    });
    showToast(`${cust.name} marked ${nextStatus}.`);
  };

  const handleTogglePremium = (cust) => {
    const nextPremium = !cust.isPremium;
    setCustomers((prev) => prev.map((c) => (c.id === cust.id ? { ...c, isPremium: nextPremium } : c)));
    appendActivityLog({
      customerId: cust.customerId,
      customerName: cust.name,
      category: 'Tier & Status',
      actionType: nextPremium ? 'VIP Upgrade' : 'Tier Standard',
      targetKind: 'customer',
      action: nextPremium ? 'Upgraded account to Premium VIP Tier' : 'Reverted account to Standard Tier',
    });
    showToast(`${cust.name} ${nextPremium ? 'upgraded to Premium VIP' : 'moved to Standard tier'}.`);
  };

  const handleChangeCustomerType = (cust, nextType) => {
    if (!nextType || cust.type === nextType) return;
    setCustomers((prev) => prev.map((c) => (c.id === cust.id ? { ...c, type: nextType } : c)));
    appendActivityLog({
      customerId: cust.customerId,
      customerName: cust.name,
      category: 'Customer Segment',
      actionType: 'Moved Tier',
      targetKind: 'segment',
      action: `Moved ${cust.name} from ${cust.type} to ${nextType} segment`,
    });
    showToast(`${cust.customerId} switched to ${nextType} segment.`);
  };

  const handleBulkUpdateStatus = (ids, nextStatus) => {
    if (!ids.length) return;
    const idSet = new Set(ids);
    setCustomers((prev) => prev.map((c) => (idSet.has(c.id) ? { ...c, status: nextStatus } : c)));
    appendActivityLog({
      customerId: `${ids.length} Accounts`,
      customerName: 'Bulk Directory Update',
      category: 'Tier & Status',
      action: `Bulk updated ${ids.length} selected customer accounts to ${nextStatus}`,
      status: nextStatus === 'Inactive' ? 'Flagged' : 'Success',
    });
    showToast(`Updated ${ids.length} selected customer(s) to ${nextStatus}.`);
  };

  const handleConfirmDelete = (cust) => {
    setCustomers((prev) => {
      const next = prev.filter((c) => c.id !== cust.id);
      if (selectedCustomerId === cust.id) {
        setSelectedCustomerId(next[0]?.id || null);
      }
      return next;
    });
    appendActivityLog({
      customerId: cust.customerId,
      customerName: cust.name,
      category: 'Profile Updates',
      action: `Removed customer profile (${cust.location}) from active directory`,
      status: 'Flagged',
    });
    setDeleteTarget(null);
    showToast(`Removed ${cust.name} (${cust.customerId}) from active directory.`);
  };

  const handleExportCsv = (rows) => {
    const header = ['Customer ID', 'Customer Name', 'Email', 'Phone', 'Location', 'Region', 'Type', 'Status', 'VIP Tier', 'Shipments', 'Total Spend (USD)'];
    const lines = [
      header.map(escapeCsvCell).join(','),
      ...rows.map((c) =>
        [
          c.customerId,
          c.name,
          c.email,
          c.phone,
          c.location,
          c.region,
          c.type,
          c.status,
          c.isPremium ? 'Premium' : 'Standard',
          c.totalShipments,
          c.totalSpendUsd,
        ]
          .map(escapeCsvCell)
          .join(',')
      ),
    ];
    try {
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `kpl-customers-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      // Clipboard/sandbox fallback still records export activity & displays toast
    }
    appendActivityLog({
      customerId: `${rows.length} Records`,
      customerName: 'Customer Directory Export',
      category: 'Exports',
      action: `Exported ${rows.length} customer accounts to CSV ledger`,
    });
    showToast(`Exported ${rows.length} customer record(s) to CSV.`);
  };

  const handleOpenPrintSummary = ({ rows, filterSummary }) => {
    const generatedAt = new Date().toLocaleString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    setSummaryPrintData({
      rows: Array.isArray(rows) ? rows : [],
      filterSummary: filterSummary || 'All Customer Directory Records',
      generatedAt,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <CustomerHeroBanner subTab={normalizedSubTab} />

      <AnimatePresence mode="wait">
        <motion.div
          key={normalizedSubTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          {normalizedSubTab === 'customers-view' && (
            <AdminCustomerViewPage
              customers={customers}
              kpiMetrics={kpiMetrics}
              selectedCustomerId={selectedCustomerId}
              onSelectCustomer={setSelectedCustomerId}
              onOpenModal={(mode, customer) => setModalState({ mode, customer })}
              onNavigateAddCustomer={() => onSelectSection?.('customers', 'customers-add')}
              onRequestDelete={(customer) => setDeleteTarget(customer)}
              onToggleStatus={handleToggleStatus}
              onTogglePremium={handleTogglePremium}
              onBulkUpdateStatus={handleBulkUpdateStatus}
              onExportCsv={handleExportCsv}
              onOpenPrintSummary={handleOpenPrintSummary}
              onCopyEmail={handleCopyEmail}
              showToast={showToast}
            />
          )}

          {normalizedSubTab === 'customers-add' && (
            <AdminAddCustomerView
              nextCustomerCode={nextCustomerCode}
              onCreateCustomer={handleCreateFromAddPage}
              onViewCustomers={() => onSelectSection?.('customers', 'customers-view')}
              showToast={showToast}
            />
          )}

          {normalizedSubTab === 'customers-segments' && (
            <AdminCustomerSegmentsView
              customers={customers}
              segmentDefinitions={segmentDefinitions}
              onChangeSegmentDefinitions={setSegmentDefinitions}
              onTogglePremium={handleTogglePremium}
              onChangeType={handleChangeCustomerType}
              onInspectCustomer={(customer) => {
                setSelectedCustomerId(customer.id);
                setModalState({ mode: 'view', customer });
              }}
              onRecordSegmentActivity={appendActivityLog}
              onShowToast={showToast}
              onOpenViewCustomers={() => onSelectSection?.('customers', 'customers-view')}
            />
          )}

          {normalizedSubTab === 'customers-activity' && (
            <AdminCustomerActivityLogsView
              logs={customerLogs}
              customers={customers}
              segmentDefinitions={segmentDefinitions}
              onInspectCustomer={(customer) => {
                setSelectedCustomerId(customer.id);
                setModalState({ mode: 'view', customer });
              }}
              onOpenCustomerSegments={() => onSelectSection?.('customers', 'customers-segments')}
              onRecordActivity={appendActivityLog}
              onShowToast={showToast}
              onOpenViewCustomers={() => onSelectSection?.('customers', 'customers-view')}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Shared View / Edit / Create Modal */}
      <CustomerActionModal
        modalState={modalState}
        liveCustomer={liveModalCustomer}
        onClose={() => setModalState(null)}
        onSave={handleSaveCustomerFromModal}
        onSwitchToEdit={(cust) => setModalState({ mode: 'edit', customer: cust })}
        onTogglePremium={handleTogglePremium}
        onToggleStatus={handleToggleStatus}
        onCopyEmail={handleCopyEmail}
      />

      {/* Confirm Delete Dialog */}
      <DeleteCustomerConfirmModal
        customer={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Print Summary Sheet Preview & PDF Modal */}
      <CustomerSummaryPrintModal
        summaryData={summaryPrintData}
        onClose={() => setSummaryPrintData(null)}
        onExportCsv={handleExportCsv}
        onPrintTriggered={(count, kind = 'printed') => {
          appendActivityLog({
            customerId: `${count} Accounts`,
            customerName: 'Customer Summary Sheet',
            category: 'Exports',
            action: `${kind === 'downloaded' ? 'Downloaded HTML' : 'Prepared print PDF'} summary sheet (${count} accounts)`,
          });
          showToast(
            kind === 'downloaded'
              ? `Downloaded standalone HTML summary sheet (${count} accounts).`
              : `Prepared print-ready Customer Summary Sheet (${count} accounts).`
          );
        }}
      />

      {/* Unified Frosted Floating Toast */}
      <AdminFloatingToast message={toastMsg} onDismiss={() => setToastMsg(null)} />
    </div>
  );
};
