import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import VPASelectModal from '../modals/VPASelectModal';
import { Outlet, useLocation } from 'react-router-dom';

const Layout = () => {
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  
  // Dynamic page title based on route
  const getPageTitle = (path) => {
    switch (path) {
      case '/': return 'Dashboard';
      case '/transactions': return 'Transaction Reports';
      case '/qr': return 'QR Details';
      case '/language': return 'Language Update';
      case '/support': return 'Help & Support';
      default: return 'Merchant Portal';
    }
  };

  return (
    <div className="layout-container" style={{ display: 'flex', width: '100%' }}>
      <Sidebar isOpen={isMobileOpen} onClose={() => setIsMobileOpen(false)} />
      
      {/* Mobile Override Backdrop */}
      {isMobileOpen && (
        <div 
          onClick={() => setIsMobileOpen(false)}
          style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 998 }}
        />
      )}

      <div className="main-content" style={{ 
        backgroundColor: 'var(--bg-color)',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column'
      }}>
        <Header title={getPageTitle(location.pathname)} onMenuToggle={() => setIsMobileOpen(!isMobileOpen)} />
        <main style={{ marginTop: '24px', flex: 1 }}>
          <Outlet />
        </main>
      </div>
      <VPASelectModal />
    </div>
  );
};

export default Layout;
