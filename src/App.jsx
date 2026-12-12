import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home } from './pages/Home';
import { FreightServices } from './pages/FreightServices';
import { FeaturedProducts } from './pages/FeaturedProducts';
import { Procurement } from './pages/Procurement';
import { Documentation } from './pages/Documentation';
import { QualityAssurance } from './pages/QualityAssurance';
import { Services } from './pages/Services';
import { HowItWorks } from './pages/HowItWorks';
import { TrackShipment } from './pages/TrackShipment';
import { Products } from './pages/Products';
import { Buyers } from './pages/Buyers';
import { CustomsCompliance } from './pages/CustomsCompliance';
import { GlobalNetwork } from './pages/GlobalNetwork';
import { WhyBusinessesChooseUs } from './pages/WhyBusinessesChooseUs';
import { BusinessGlobal } from './pages/BusinessGlobal';
import { TrustedBusinesses } from './pages/TrustedBusinesses';
import { PortalLogin } from './pages/PortalLogin';
import { CustomerLogin } from './pages/CustomerLogin';
import { PartnerLogin } from './pages/PartnerLogin';
import { AgentLogin } from './pages/AgentLogin';
import { VendorLogin } from './pages/VendorLogin';
import { EmployeeLogin } from './pages/EmployeeLogin';
import { GetAQuote } from './pages/GetAQuote';
import { UnifiedDigitalPortal } from './pages/UnifiedDigitalPortal';
import { EcommerceLogistics } from './pages/EcommerceLogistics';
import { Support } from './pages/Support';
import { Register } from './pages/Register';
import { AboutOurCompany } from './pages/AboutOurCompany';
import { OurVision } from './pages/OurVision';
import { OurMission } from './pages/OurMission';
import { Careers } from './pages/Careers';
import { AdminPortal } from './pages/portals/AdminPortal';
import { CustomerPortal } from './pages/portals/CustomerPortal';
import { PartnerPortal } from './pages/portals/PartnerPortal';
import { AgentPortal } from './pages/portals/AgentPortal';
import { EmployeePortal } from './pages/portals/EmployeePortal';
import { VendorPortal } from './pages/portals/VendorPortal';
import { SecurePortal } from './pages/portals/SecurePortal';

import { AirplaneScrollbar } from './components/common/AirplaneScrollbar';
import { LoadingProvider, useLoading } from './context/LoadingContext';
import {
  TopProgressBar,
  LiveTelemetryBadge,
} from './components/common/Skeleton';

function AppContent() {
  // Determine initial route on page load/refresh from pathname, hash, query, or storage
  const getInitialRoute = () => {
    try {
      // 1. Check window.location.pathname
      const path = window.location.pathname.replace(/^\/+|\/+$/g, '');
      if (path && path !== 'index.html') {
        return path;
      }

      // 2. Check window.location.hash
      const hash = window.location.hash.replace(/^#\/?/, '');
      if (hash) {
        return hash;
      }

      // 3. Check query parameter (?route= or ?page=)
      const searchParams = new URLSearchParams(window.location.search);
      const queryRoute = searchParams.get('route') || searchParams.get('page');
      if (queryRoute) {
        return queryRoute;
      }

      // 4. Check sessionStorage / localStorage to persist current page on refresh
      const stored = sessionStorage.getItem('kpl_current_route') || localStorage.getItem('kpl_current_route');
      if (stored) {
        return stored;
      }
    } catch {
      // Fallback to default
    }
    return 'home';
  };

  const [currentRoute, setCurrentRoute] = useState(getInitialRoute);

  const handleNavigate = (route) => {
    setCurrentRoute(route);
    try {
      sessionStorage.setItem('kpl_current_route', route);
      localStorage.setItem('kpl_current_route', route);
      const cleanPath = route === 'home' ? '/' : `/${route}`;
      if (window.location.pathname !== cleanPath) {
        window.history.pushState({ route }, '', cleanPath);
      }
    } catch {
      // Ignore storage errors in private browsing
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Sync route on popstate (browser back/forward navigation)
  useEffect(() => {
    const handlePopState = () => {
      try {
        const path = window.location.pathname.replace(/^\/+|\/+$/g, '');
        const hash = window.location.hash.replace(/^#\/?/, '');
        const route = path || hash || sessionStorage.getItem('kpl_current_route') || 'home';
        setCurrentRoute(route);
      } catch {
        // Fallback
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Ensure current route is saved to storage and URL on changes
  useEffect(() => {
    try {
      sessionStorage.setItem('kpl_current_route', currentRoute);
      localStorage.setItem('kpl_current_route', currentRoute);
      const cleanPath = currentRoute === 'home' ? '/' : `/${currentRoute}`;
      if (window.location.pathname !== cleanPath && !window.location.pathname.replace(/^\/+|\/+$/g, '')) {
        window.history.replaceState({ route: currentRoute }, '', cleanPath);
      }
    } catch {
      // Ignore
    }
  }, [currentRoute]);

  const portalWorkspaceRoutes = {
    'admin-portal': AdminPortal,
    'customer-portal': CustomerPortal,
    'partner-portal': PartnerPortal,
    'agent-portal': AgentPortal,
    'employee-portal': EmployeePortal,
    'vendor-portal': VendorPortal,
    'secure-portal': SecurePortal,
  };

  const isBlankPortalWorkspace = Boolean(portalWorkspaceRoutes[currentRoute]);

  const portalOverviewRoutes = [
    'portals-login',
    'portal-login',
    'portal-logins',
    'portals',
    'portal',
    'login',
    'logins',
  ];

  const dedicatedPortalRoutes = [
    'customer-login',
    'client-access',
    'customer',
    'partner-login',
    'strategic-partners',
    'agent-login',
    'global-export',
    'global-import',
    'employee-login',
    'enterprise-employee',
    'admin-login',
    'logistics-operations',
    'vendor-login',
    'supplier-network',
    'secure-login',
  ];

  const renderContent = () => {
    const WorkspaceComponent = portalWorkspaceRoutes[currentRoute];
    if (WorkspaceComponent) {
      return <WorkspaceComponent onNavigate={handleNavigate} />;
    }

    if (currentRoute === 'partner-login' || currentRoute === 'strategic-partners' || currentRoute === 'partner') {
      return <PartnerLogin onNavigate={handleNavigate} />;
    }

    if (currentRoute === 'agent-login' || currentRoute === 'freight-agent' || currentRoute === 'agent' || currentRoute === 'global-export') {
      return <AgentLogin onNavigate={handleNavigate} />;
    }

    if (currentRoute === 'vendor-login' || currentRoute === 'vendor' || currentRoute === 'supplier-network') {
      return <VendorLogin onNavigate={handleNavigate} />;
    }

    if (currentRoute === 'employee-login' || currentRoute === 'employee' || currentRoute === 'enterprise-employee') {
      return <EmployeeLogin onNavigate={handleNavigate} />;
    }

    if (currentRoute === 'unified-digital-portal' || currentRoute === 'unified-portal' || currentRoute === 'digital-portal') {
      return <UnifiedDigitalPortal onNavigate={handleNavigate} />;
    }

    if (currentRoute === 'ecommerce-logistics' || currentRoute === 'kpl-ecommerce-logistics' || currentRoute === 'e-commerce-logistics' || currentRoute === 'ecommerce' || currentRoute === 'e-commerce') {
      return <EcommerceLogistics onNavigate={handleNavigate} />;
    }

    if (dedicatedPortalRoutes.includes(currentRoute)) {
      return <CustomerLogin onNavigate={handleNavigate} portalType={currentRoute} />;
    }

    if (portalOverviewRoutes.includes(currentRoute)) {
      return <PortalLogin onNavigate={handleNavigate} type={currentRoute} />;
    }

    if (currentRoute === 'trusted-businesses' || currentRoute === 'testimonials') {
      return <TrustedBusinesses onNavigate={handleNavigate} />;
    }

    if (currentRoute === 'business-global' || currentRoute === 'cta') {
      return <BusinessGlobal onNavigate={handleNavigate} />;
    }

    if (currentRoute === 'why-choose-us' || currentRoute === 'advantages') {
      return <WhyBusinessesChooseUs onNavigate={handleNavigate} />;
    }

    if (currentRoute === 'network' || currentRoute === 'global-network') {
      return <GlobalNetwork onNavigate={handleNavigate} />;
    }

    if (currentRoute === 'customs-compliance' || currentRoute === 'compliance' || currentRoute === 'services/customs-compliance') {
      return <CustomsCompliance onNavigate={handleNavigate} />;
    }

    if (currentRoute === 'buyers' || currentRoute === 'global-buyers') {
      return <Buyers onNavigate={handleNavigate} />;
    }

    if (currentRoute === 'track-shipment' || currentRoute === 'track-cargo' || currentRoute === 'tracking' || currentRoute === 'warehousing') {
      return <TrackShipment onNavigate={handleNavigate} />;
    }

    if (currentRoute === 'how-it-works' || currentRoute === 'how-global-link-works') {
      return <HowItWorks onNavigate={handleNavigate} />;
    }

    if (currentRoute === 'quality' || currentRoute === 'quality-assurance') {
      return <QualityAssurance onNavigate={handleNavigate} />;
    }

    if (currentRoute === 'documentation' || currentRoute === 'resources') {
      return <Documentation onNavigate={handleNavigate} />;
    }

    if (currentRoute === 'procurement') {
      return <Procurement onNavigate={handleNavigate} />;
    }

    if (currentRoute === 'services' || currentRoute === 'services-overview') {
      return <Services onNavigate={handleNavigate} />;
    }

    if (currentRoute === 'freight') {
      return <FreightServices onNavigate={handleNavigate} />;
    }

    if (currentRoute === 'products' || currentRoute === 'portfolio') {
      return <Products onNavigate={handleNavigate} />;
    }

    if (currentRoute === 'featured-products') {
      return <FeaturedProducts onNavigate={handleNavigate} />;
    }

    if (currentRoute === 'get-a-quote' || currentRoute === 'quote' || currentRoute === 'get-quote') {
      return <GetAQuote onNavigate={handleNavigate} />;
    }

    if (currentRoute === 'support' || currentRoute === 'contact' || currentRoute === 'help' || currentRoute === 'support-ticket') {
      return <Support onNavigate={handleNavigate} />;
    }

    if (currentRoute === 'register' || currentRoute === 'signup' || currentRoute === 'create-account') {
      return <Register onNavigate={handleNavigate} />;
    }

    if (
      currentRoute === 'about' ||
      currentRoute === 'about-us' ||
      currentRoute === 'our-company' ||
      currentRoute === 'about-our-company' ||
      currentRoute === 'company'
    ) {
      return <AboutOurCompany onNavigate={handleNavigate} />;
    }

    if (
      currentRoute === 'our-vision' ||
      currentRoute === 'vision' ||
      currentRoute === 'about-us/our-vision' ||
      currentRoute === 'about/our-vision'
    ) {
      return <OurVision onNavigate={handleNavigate} />;
    }

    if (
      currentRoute === 'our-mission' ||
      currentRoute === 'mission' ||
      currentRoute === 'about-us/our-mission' ||
      currentRoute === 'about/our-mission'
    ) {
      return <OurMission onNavigate={handleNavigate} />;
    }

    if (
      currentRoute === 'careers' ||
      currentRoute === 'careers-and-culture' ||
      currentRoute === 'culture' ||
      currentRoute === 'jobs' ||
      currentRoute === 'work-with-us' ||
      currentRoute === 'leadership' ||
      currentRoute === 'our-people' ||
      currentRoute === 'people' ||
      currentRoute === 'about-us/leadership'
    ) {
      return <Careers onNavigate={handleNavigate} />;
    }

    return <Home onNavigate={handleNavigate} />;
  };

  return (
    <>
      {!isBlankPortalWorkspace && <AirplaneScrollbar />}
      {!isBlankPortalWorkspace && <TopProgressBar />}
      {!isBlankPortalWorkspace && <LiveTelemetryBadge />}

      <AnimatePresence mode="wait">
        <motion.div
          key={currentRoute}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {renderContent()}
        </motion.div>
      </AnimatePresence>
    </>
  );
}

export default function App() {
  return (
    <LoadingProvider>
      <AppContent />
    </LoadingProvider>
  );
}
