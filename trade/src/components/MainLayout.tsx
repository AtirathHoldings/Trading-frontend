import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Headset } from 'lucide-react';
import Sidebar from './Sidebar';
import Footer from './Footer';
import '../style/MainLayout.css';

const MainLayout = () => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/compliance') || 
                  location.pathname.startsWith('/parent') || 
                  location.pathname.startsWith('/subsidiaries') || 
                  location.pathname.startsWith('/share-capital') || 
                  location.pathname.startsWith('/shareholders') || 
                  location.pathname.startsWith('/group-holdings') || 
                  location.pathname.startsWith('/market-activity') || 
                  location.pathname.startsWith('/trade-monitoring') ||
                  location.pathname.startsWith('/kyc-review') ||
                  location.pathname.startsWith('/transaction-monitoring') ||
                  location.pathname.startsWith('/suspicious-transactions') ||
                  location.pathname.startsWith('/restricted-users') ||
                  location.pathname.startsWith('/restricted-shares') ||
                  location.pathname.startsWith('/compliance-cases') ||
                  localStorage.getItem('isAdmin') === 'true';

  return (
    <div className="main-layout-container">
      <Sidebar />
      <div className="main-layout-content">
        <div className="main-layout-page-body">
          <Outlet />
        </div>
        <Footer />
      </div>
      
      {/* Floating Support Icon for Member Users only */}
      {!isAdmin && (
        <div className="global-floating-support">
          <Headset size={28} strokeWidth={2.5} />
        </div>
      )}
    </div>
  );
};

export default MainLayout;
