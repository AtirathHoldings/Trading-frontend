import React, { useState, useRef, useLayoutEffect, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { 
  Home, 
  PieChart, 
  Layers, 
  BarChart2, 
  ClipboardList, 
  MessageSquare, 
  Shield, 
  Receipt, 
  FileText, 
  AlertCircle, 
  AlertTriangle,
  ShieldAlert,
  UserX,
  X,
  Settings,
  ChevronDown,
  ChevronRight,
  UserPlus,
  Building2,
  Building,
  Coins,
  Users,
  Activity,
  CheckCircle,
  ClipboardList as ClipboardIcon,
  LogOut,
  LayoutDashboard,
  Briefcase,
  FilePlus,
  Table,
  ArrowLeftRight,
  Sliders,
  UserCheck,
  Factory,
  MapPin,
  Network,
  FolderKanban,
  HelpCircle,
  Key,
  Lock,
  Mail,
  Bell,
  ShieldCheck,
  UserCog,
  Clock,
  ArrowRightLeft,
  FileCheck,
  Landmark,
  BarChart3,
  Headphones
} from 'lucide-react';
import '../style/Sidebar.css';
import logoFull from '../assets/images/logo-full.png';
import logoIcon from '../assets/images/logo-icon.png';

let memorySidebarScroll = 0;

const Sidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isAdmin = localStorage.getItem('isAdmin') === 'true';
  const sidebarRef = useRef<HTMLDivElement>(null);
  const isRestoredRef = useRef(false);

  useEffect(() => {
    const handleToggle = () => setIsMobileOpen((prev) => !prev);
    const handleClose = () => setIsMobileOpen(false);

    window.addEventListener('toggleSidebar', handleToggle);
    window.addEventListener('closeSidebar', handleClose);

    return () => {
      window.removeEventListener('toggleSidebar', handleToggle);
      window.removeEventListener('closeSidebar', handleClose);
    };
  }, []);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname]);

  const subsidiaryItems = [
    { 
      name: 'Subsidiary Dashboard', 
      icon: LayoutDashboard, 
      path: '/subsidiary/dashboard',
      aliases: ['/subsidiary-dashboard'] 
    },
    { 
      name: 'Company Profile', 
      icon: Building2, 
      path: '/subsidiary/profile',
      aliases: ['/subsidiary-profile', '/company-profile'] 
    },
    { 
      name: 'Share Classes', 
      icon: Layers, 
      path: '/subsidiary/share-classes',
      aliases: ['/share-classes', '/subsidiary-share-classes'] 
    },
    { 
      name: 'Share Issuance', 
      icon: FilePlus, 
      path: '/subsidiary/share-issuance',
      aliases: ['/share-issuance', '/subsidiary-share-issuance'] 
    },
    { 
      name: 'Shareholders', 
      icon: Users, 
      path: '/subsidiary/shareholders',
      aliases: ['/subsidiary-shareholders'] 
    },
    { 
      name: 'Cap Table', 
      icon: Table, 
      path: '/subsidiary/cap-table',
      aliases: ['/cap-table', '/subsidiary-cap-table'] 
    },
    { 
      name: 'Share Transfer Rules', 
      icon: ArrowLeftRight, 
      path: '/subsidiary/share-transfer-rules',
      aliases: ['/share-transfer-rules', '/subsidiary-share-transfer-rules'] 
    },
    { 
      name: 'Trading Rules', 
      icon: Sliders, 
      path: '/subsidiary/trading-rules',
      aliases: ['/trading-rules', '/subsidiary-trading-rules'] 
    },
    { 
      name: 'Company Approvers', 
      icon: UserCheck, 
      path: '/subsidiary/company-approvers',
      aliases: ['/company-approvers', '/subsidiary-company-approvers'] 
    },
    { 
      name: 'Company Documents', 
      icon: FileText, 
      path: '/subsidiary/company-documents',
      aliases: ['/company-documents', '/subsidiary-company-documents'] 
    },
    { 
      name: 'Company Transactions', 
      icon: Receipt, 
      path: '/subsidiary/company-transactions',
      aliases: ['/company-transactions', '/subsidiary-company-transactions'] 
    },
    { 
      name: 'Company Reports', 
      icon: BarChart2, 
      path: '/subsidiary/company-reports',
      aliases: ['/company-reports', '/subsidiary-company-reports'] 
    },
  ];

  const systemAdminItems = [
    { 
      name: 'User Management', 
      icon: Users, 
      path: '/system-admin/user-management',
      aliases: ['/user-management', '/admin/user-management', '/system-administration/user-management'] 
    },
    { 
      name: 'Role Management', 
      icon: ShieldCheck, 
      path: '/system-admin/role-management',
      aliases: ['/role-management'] 
    },
    { 
      name: 'Permission Management', 
      icon: Key, 
      path: '/system-admin/permission-management',
      aliases: ['/permission-management'] 
    },
    { 
      name: 'Access Control', 
      icon: Lock, 
      path: '/system-admin/access-control',
      aliases: ['/access-control'] 
    },
    { 
      name: 'Approval Workflow', 
      icon: Mail, 
      path: '/system-admin/approval-workflow',
      aliases: ['/approval-workflow'] 
    },
    { 
      name: 'Trading Rule Configuration', 
      icon: Sliders, 
      path: '/system-admin/trading-rules',
      aliases: ['/trading-rule-configuration'] 
    },
    { 
      name: 'Notification Configuration', 
      icon: Bell, 
      path: '/system-admin/notification-config',
      aliases: ['/notification-configuration'] 
    },
    { 
      name: 'System Settings', 
      icon: Settings, 
      path: '/system-admin/settings',
      aliases: ['/system-settings'] 
    },
    { 
      name: 'Audit & Activity Logs', 
      icon: ClipboardIcon, 
      path: '/system-admin/audit-logs',
      aliases: ['/audit-activity-logs'] 
    },
  ];

  const complianceItems = [
    { 
      name: 'Compliance Dashboard', 
      icon: LayoutDashboard, 
      path: '/compliance/dashboard',
      aliases: ['/compliance', '/compliance-dashboard'] 
    },
    { 
      name: 'Compliance Alerts', 
      icon: AlertTriangle, 
      path: '/compliance/alerts',
      aliases: ['/compliance-alerts', '/alerts'] 
    },
    { 
      name: 'Compliance Cases', 
      icon: FolderKanban, 
      path: '/compliance/cases',
      aliases: ['/compliance-cases', '/cases'] 
    },
    { 
      name: 'Transaction Monitoring', 
      icon: Activity, 
      path: '/compliance/transaction-monitoring',
      aliases: ['/transaction-monitoring', '/transcationmonitoring'] 
    },
    { 
      name: 'Suspicious Transactions', 
      icon: ShieldAlert, 
      path: '/compliance/suspicious-transactions',
      aliases: ['/suspicious-transactions', '/suspicioustranscations'] 
    },
    { 
      name: 'KYC Review', 
      icon: UserCheck, 
      path: '/compliance/kyc-review',
      aliases: ['/compliance-kyc-review', '/admin/kyc-review'] 
    },
    { 
      name: 'Restricted Users', 
      icon: UserX, 
      path: '/compliance/restricted-users',
      aliases: ['/restricted-users', '/restrictedusers'] 
    },
    { 
      name: 'Restricted Shares', 
      icon: Coins, 
      path: '/compliance/restricted-shares',
      aliases: ['/restricted-shares', '/restrictedshares'] 
    },
  ];

  const operationsItems = [
    { 
      name: 'Operations Dashboard', 
      icon: LayoutDashboard, 
      path: '/operations/dashboard',
      aliases: ['/operations', '/operations-dashboard'] 
    },
    { 
      name: 'Pending Trades', 
      icon: Clock, 
      path: '/operations/pending-trades',
      aliases: ['/pending-trades'] 
    },
    { 
      name: 'Pending Transfers', 
      icon: ArrowRightLeft, 
      path: '/operations/pending-transfers',
      aliases: ['/pending-transfers'] 
    },
    { 
      name: 'Settlement Monitoring', 
      icon: FileCheck, 
      path: '/operations/settlement-monitoring',
      aliases: ['/settlement-monitoring'] 
    },
    { 
      name: 'Escrow Monitoring', 
      icon: Landmark, 
      path: '/operations/escrow-monitoring',
      aliases: ['/escrow-monitoring'] 
    },
    { 
      name: 'Failed Transaction', 
      icon: AlertTriangle, 
      path: '/operations/failed-transactions',
      aliases: ['/failed-transactions', '/failed-transaction', '/operations/failed-transaction'] 
    },
    { 
      name: 'Reconsiliation', 
      icon: BarChart3, 
      path: '/operations/reconciliation',
      aliases: ['/reconciliation', '/reconsiliation', '/operations/reconsiliation'] 
    },
    { 
      name: 'Disputes', 
      icon: AlertCircle, 
      path: '/operations/disputes',
      aliases: ['/disputes'] 
    },
    { 
      name: 'Support Ticket', 
      icon: Headphones, 
      path: '/operations/support-tickets',
      aliases: ['/support-tickets', '/support-ticket', '/operations/support-ticket'] 
    },
  ];

  const parentCompanyRoutes = [
    '/parent-dashboard',
    '/subsidiaries',
    '/share-capital',
    '/group-holdings',
    '/market-activity',
    '/trade-monitoring',
    '/parent/escrow-settlement',
    '/parent-company/escrow',
    '/parent/escrow',
    '/escrow-settlement',
    '/approvals',
    '/investor-requests',
    '/parent/reports',
    '/parent-company/reports',
    '/group-reports',
    '/audit-logs'
  ];

  const isOperationsPath = (pathname: string) => {
    if (pathname.startsWith('/operations')) return true;
    return operationsItems.some(
      item => pathname === item.path || Boolean(item.aliases && item.aliases.includes(pathname))
    );
  };

  const isCompliancePath = (pathname: string) => {
    if (pathname.startsWith('/compliance')) return true;
    return complianceItems.some(
      item => pathname === item.path || Boolean(item.aliases && item.aliases.includes(pathname))
    );
  };

  const isSystemAdminPath = (pathname: string) => {
    if (isCompliancePath(pathname) || isOperationsPath(pathname)) return false;
    if (pathname.startsWith('/system-admin') || pathname.startsWith('/system-administration')) return true;
    return systemAdminItems.some(
      item => pathname === item.path || Boolean(item.aliases && item.aliases.includes(pathname))
    );
  };

  const isSubsidiaryPath = (pathname: string) => {
    if (pathname.startsWith('/subsidiaries')) return false;
    if (isCompliancePath(pathname) || isOperationsPath(pathname) || isSystemAdminPath(pathname)) return false;
    if (pathname.startsWith('/subsidiary/') || pathname.startsWith('/subsidiary-') || pathname === '/subsidiary') return true;
    return subsidiaryItems.some(
      item => pathname === item.path || Boolean(item.aliases && item.aliases.includes(pathname))
    );
  };

  const isParentPath = (pathname: string) => {
    // User escrow and member paths are never parent company routes
    if (pathname === '/escrow' || pathname.startsWith('/escrow/')) return false;
    if (pathname === '/reports' && !isAdmin) return false;
    if (isCompliancePath(pathname) || isOperationsPath(pathname) || isSystemAdminPath(pathname) || isSubsidiaryPath(pathname)) return false;
    return (
      parentCompanyRoutes.some(p => pathname === p || pathname.startsWith(p + '/')) ||
      pathname === '/shareholders'
    );
  };

  const isOperationsActive = isOperationsPath(location.pathname);
  const isComplianceActive = isCompliancePath(location.pathname);
  const isSystemAdminActive = isSystemAdminPath(location.pathname);
  const isSubsidiaryActive = isSubsidiaryPath(location.pathname);
  const isParentCompanyActive = isParentPath(location.pathname);

  const [isSettingsExpanded, setIsSettingsExpanded] = useState(() => {
    return ['/profile', '/kyc', '/bank-accounts', '/security', '/active-devices', '/documents', '/settings'].some(p => location.pathname === p || location.pathname.startsWith(p + '/'));
  });

  const getInitialSection = (): 'parent' | 'subsidiary' | 'compliance' | 'operations' | 'system' | 'none' => {
    const saved = sessionStorage.getItem('sidebar_active_section');
    if (saved === 'parent' || saved === 'subsidiary' || saved === 'compliance' || saved === 'operations' || saved === 'system' || saved === 'none') {
      return saved as 'parent' | 'subsidiary' | 'compliance' | 'operations' | 'system' | 'none';
    }
    if (isOperationsPath(location.pathname)) return 'operations';
    if (isCompliancePath(location.pathname)) return 'compliance';
    if (isSystemAdminPath(location.pathname)) return 'system';
    if (isParentPath(location.pathname)) return 'parent';
    return 'subsidiary';
  };

  // Mutually exclusive single state: exactly ONE section can be open at a time
  const [activeSection, setActiveSection] = useState<'parent' | 'subsidiary' | 'compliance' | 'operations' | 'system' | 'none'>(getInitialSection);

  const saveScroll = () => {
    if (sidebarRef.current) {
      const pos = sidebarRef.current.scrollTop;
      memorySidebarScroll = pos;
      sessionStorage.setItem('sidebar_scroll_position', String(pos));
    }
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (!isRestoredRef.current) return;
    const pos = e.currentTarget.scrollTop;
    memorySidebarScroll = pos;
    sessionStorage.setItem('sidebar_scroll_position', String(pos));
  };

  const handleToggleParentCompany = () => {
    saveScroll();
    setActiveSection(prev => {
      const next = prev === 'parent' ? 'none' : 'parent';
      sessionStorage.setItem('sidebar_active_section', next);
      return next;
    });
  };

  const handleToggleSubsidiaryAdmin = () => {
    saveScroll();
    setActiveSection(prev => {
      const next = prev === 'subsidiary' ? 'none' : 'subsidiary';
      sessionStorage.setItem('sidebar_active_section', next);
      return next;
    });
  };

  const handleToggleCompliance = () => {
    saveScroll();
    setActiveSection(prev => {
      const next = prev === 'compliance' ? 'none' : 'compliance';
      sessionStorage.setItem('sidebar_active_section', next);
      return next;
    });
  };

  const handleToggleOperations = () => {
    saveScroll();
    setActiveSection(prev => {
      const next = prev === 'operations' ? 'none' : 'operations';
      sessionStorage.setItem('sidebar_active_section', next);
      return next;
    });
  };

  const handleToggleSystemAdmin = () => {
    saveScroll();
    setActiveSection(prev => {
      const next = prev === 'system' ? 'none' : 'system';
      sessionStorage.setItem('sidebar_active_section', next);
      return next;
    });
  };

  const handleItemClick = (section: 'parent' | 'subsidiary' | 'compliance' | 'operations' | 'system') => {
    saveScroll();
    setActiveSection(section);
    sessionStorage.setItem('sidebar_active_section', section);
  };

  // Restore scroll position after mount and on route change so sidebar NEVER jumps to top
  useLayoutEffect(() => {
    const container = sidebarRef.current;
    if (!container) return;

    const saved = sessionStorage.getItem('sidebar_scroll_position');
    const targetScroll = saved !== null ? parseInt(saved, 10) : memorySidebarScroll;

    if (targetScroll > 0) {
      container.scrollTop = targetScroll;
    }

    const timer1 = setTimeout(() => {
      if (container && targetScroll > 0) {
        container.scrollTop = targetScroll;
      }
      isRestoredRef.current = true;
    }, 0);

    const timer2 = setTimeout(() => {
      if (container && targetScroll > 0) {
        container.scrollTop = targetScroll;
      }
      isRestoredRef.current = true;
    }, 60);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [location.pathname]);

  const handleLogout = () => {
    memorySidebarScroll = 0;
    sessionStorage.removeItem('sidebar_scroll_position');
    sessionStorage.removeItem('sidebar_active_section');
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('userName');
    navigate('/');
  };

  return (
    <>
      {isMobileOpen && (
        <div 
          className="sidebar-mobile-backdrop" 
          onClick={() => setIsMobileOpen(false)}
          aria-hidden="true"
        />
      )}
      <div 
        className={`sidebar-container ${isCollapsed ? 'collapsed' : ''} ${isMobileOpen ? 'mobile-open' : ''}`}
      >
        <div className="sidebar-logo">
          <img 
            src={isCollapsed ? logoIcon : logoFull} 
            alt="Atirath Group Logo" 
            className="sidebar-logo-image"
            onClick={() => setIsCollapsed(!isCollapsed)} 
            title="Toggle Sidebar"
          />
          <button
            type="button"
            className="sidebar-mobile-close-btn"
            onClick={() => setIsMobileOpen(false)}
            aria-label="Close navigation menu"
            title="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <div 
          className="sidebar-scrollable-content"
          ref={sidebarRef}
          onScroll={handleScroll}
        >
          <nav 
            className="sidebar-nav"
            onClick={(e) => {
              if ((e.target as HTMLElement).closest('a')) {
                setIsMobileOpen(false);
              }
            }}
          >
        {isAdmin || isParentCompanyActive || isSubsidiaryActive || isComplianceActive || isOperationsActive || isSystemAdminActive ? (
          <>
            {/* Professional Accordion Dropdown for Parent Company */}
            {!isCollapsed ? (
              <div 
                className={`sidebar-parent-company-toggle ${activeSection === 'parent' ? 'expanded' : 'collapsed'} ${isParentCompanyActive ? 'has-active-child' : ''}`}
                onClick={handleToggleParentCompany}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleToggleParentCompany();
                  }
                }}
                title={activeSection === 'parent' ? "Click to collapse Parent Company options" : "Click to expand Parent Company options"}
              >
                <div className="sidebar-parent-company-title-left">
                  {isParentCompanyActive && <span className="sidebar-parent-active-dot" title="Active page inside" />}
                  <Building2 size={15} style={{ color: isParentCompanyActive ? '#60A5FA' : '#94A3B8' }} />
                  <span className="sidebar-parent-company-label">PARENT COMPANY</span>
                  <span className="sidebar-parent-company-badge">12</span>
                </div>
                <div className={`sidebar-parent-company-chevron ${activeSection === 'parent' ? 'expanded' : 'collapsed'}`}>
                  <ChevronDown size={14} />
                </div>
              </div>
            ) : (
              <div 
                className={`sidebar-parent-company-toggle ${activeSection === 'parent' ? 'expanded' : 'collapsed'} ${isParentCompanyActive ? 'has-active-child' : ''}`}
                onClick={handleToggleParentCompany}
                title={`Parent Company (${activeSection === 'parent' ? 'Click to collapse' : 'Click to expand'})`}
              >
                <Building2 size={20} style={{ color: isParentCompanyActive ? '#3B82F6' : '#94A3B8' }} />
              </div>
            )}

            {/* Collapsible Dropdown Options */}
            <div className={`parent-company-dropdown ${activeSection === 'parent' ? 'is-expanded' : 'is-collapsed'}`}>
              <div className="parent-company-dropdown-inner">
                <NavLink to="/parent-dashboard" onClick={() => handleItemClick('parent')} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                  <Building2 size={20} />
                  {!isCollapsed && <span>Parent Dashboard</span>}
                </NavLink>
                <NavLink to="/subsidiaries" onClick={() => handleItemClick('parent')} className={({ isActive }) => `sidebar-link ${isActive || location.pathname.startsWith('/subsidiaries') ? 'active' : ''}`}>
                  <Building size={20} />
                  {!isCollapsed && <span>Subsidiary Companies</span>}
                </NavLink>
                <NavLink to="/share-capital" onClick={() => handleItemClick('parent')} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                  <Coins size={20} />
                  {!isCollapsed && <span>Share Capital</span>}
                </NavLink>
                <NavLink to="/shareholders" onClick={() => handleItemClick('parent')} className={({ isActive }) => `sidebar-link ${isActive && !isSubsidiaryPath(location.pathname) ? 'active' : ''}`}>
                  <Users size={20} />
                  {!isCollapsed && <span>Shareholders</span>}
                </NavLink>
                <NavLink to="/group-holdings" onClick={() => handleItemClick('parent')} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                  <Layers size={20} />
                  {!isCollapsed && <span>Group Holdings</span>}
                </NavLink>
                <NavLink to="/market-activity" onClick={() => handleItemClick('parent')} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                  <Activity size={20} />
                  {!isCollapsed && <span>Market Activity</span>}
                </NavLink>
                <NavLink to="/trade-monitoring" onClick={() => handleItemClick('parent')} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                  <BarChart2 size={20} />
                  {!isCollapsed && <span>Trade Monitoring</span>}
                </NavLink>
                <NavLink to="/parent/escrow-settlement" onClick={() => handleItemClick('parent')} className={({ isActive }) => `sidebar-link ${isActive || location.pathname.includes('/escrow-settlement') || location.pathname === '/parent/escrow' ? 'active' : ''}`}>
                  <Shield size={20} />
                  {!isCollapsed && <span>Escrow & Settlement</span>}
                </NavLink>
                <NavLink to="/approvals" onClick={() => handleItemClick('parent')} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                  <CheckCircle size={20} />
                  {!isCollapsed && <span>Approvals</span>}
                </NavLink>
                <NavLink to="/investor-requests" onClick={() => handleItemClick('parent')} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                  <UserPlus size={20} />
                  {!isCollapsed && <span>Investor Requests</span>}
                </NavLink>
                <NavLink to="/parent/reports" onClick={() => handleItemClick('parent')} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                  <FileText size={20} />
                  {!isCollapsed && <span>Reports</span>}
                </NavLink>
                <NavLink to="/audit-logs" onClick={() => handleItemClick('parent')} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                  <ClipboardIcon size={20} />
                  {!isCollapsed && <span>Audit Logs</span>}
                </NavLink>
              </div>
            </div>
            
            {/* Professional Accordion Dropdown for Subsidiary Administration */}
            {!isCollapsed ? (
              <div 
                className={`sidebar-parent-company-toggle ${activeSection === 'subsidiary' ? 'expanded' : 'collapsed'} ${isSubsidiaryActive ? 'has-active-child' : ''}`}
                onClick={handleToggleSubsidiaryAdmin}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleToggleSubsidiaryAdmin();
                  }
                }}
                title={activeSection === 'subsidiary' ? "Click to collapse Subsidiary Administration options" : "Click to expand Subsidiary Administration options"}
              >
                <div className="sidebar-parent-company-title-left">
                  {isSubsidiaryActive && <span className="sidebar-parent-active-dot" title="Active page inside" />}
                  <span className="sidebar-parent-company-label">SUBSIDIARY ADMINISTRATION</span>
                </div>
                <div className={`sidebar-parent-company-chevron ${activeSection === 'subsidiary' ? 'expanded' : 'collapsed'}`}>
                  <ChevronDown size={14} />
                </div>
              </div>
            ) : (
              <div 
                className={`sidebar-parent-company-toggle ${activeSection === 'subsidiary' ? 'expanded' : 'collapsed'} ${isSubsidiaryActive ? 'has-active-child' : ''}`}
                onClick={handleToggleSubsidiaryAdmin}
                title={`Subsidiary Administration (${activeSection === 'subsidiary' ? 'Click to collapse' : 'Click to expand'})`}
              >
                <Building size={20} style={{ color: isSubsidiaryActive ? '#3B82F6' : '#94A3B8' }} />
              </div>
            )}

            {/* Collapsible Dropdown Options for Subsidiary Administration */}
            <div className={`parent-company-dropdown ${activeSection === 'subsidiary' ? 'is-expanded' : 'is-collapsed'}`}>
              <div className="parent-company-dropdown-inner">
                {subsidiaryItems.map((item) => {
                  const IconComponent = item.icon;
                  const isActive = 
                    location.pathname === item.path || 
                    Boolean(item.aliases && item.aliases.includes(location.pathname));
                  return (
                    <NavLink
                      key={item.name}
                      to={item.path}
                      onClick={() => handleItemClick('subsidiary')}
                      className={`sidebar-link ${isActive ? 'active' : ''}`}
                      title={item.name}
                    >
                      <IconComponent size={20} />
                      {!isCollapsed && <span>{item.name}</span>}
                    </NavLink>
                  );
                })}
              </div>
            </div>
            {/* Professional Accordion Dropdown for Compliance */}
            {!isCollapsed ? (
              <div 
                className={`sidebar-parent-company-toggle ${activeSection === 'compliance' ? 'expanded' : 'collapsed'} ${isComplianceActive ? 'has-active-child' : ''}`}
                onClick={handleToggleCompliance}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleToggleCompliance();
                  }
                }}
                title={activeSection === 'compliance' ? "Click to collapse Compliance options" : "Click to expand Compliance options"}
              >
                <div className="sidebar-parent-company-title-left">
                  {isComplianceActive && <span className="sidebar-parent-active-dot" title="Active page inside" />}
                  <ShieldCheck size={15} style={{ color: isComplianceActive ? '#60A5FA' : '#94A3B8' }} />
                  <span className="sidebar-parent-company-label">COMPLIANCE</span>
                  <span className="sidebar-parent-company-badge">8</span>
                </div>
                <div className={`sidebar-parent-company-chevron ${activeSection === 'compliance' ? 'expanded' : 'collapsed'}`}>
                  <ChevronDown size={14} />
                </div>
              </div>
            ) : (
              <div 
                className={`sidebar-parent-company-toggle ${activeSection === 'compliance' ? 'expanded' : 'collapsed'} ${isComplianceActive ? 'has-active-child' : ''}`}
                onClick={handleToggleCompliance}
                title={`Compliance (${activeSection === 'compliance' ? 'Click to collapse' : 'Click to expand'})`}
              >
                <ShieldCheck size={20} style={{ color: isComplianceActive ? '#3B82F6' : '#94A3B8' }} />
              </div>
            )}

            {/* Collapsible Dropdown Options for Compliance */}
            <div className={`parent-company-dropdown ${activeSection === 'compliance' ? 'is-expanded' : 'is-collapsed'}`}>
              <div className="parent-company-dropdown-inner">
                {complianceItems.map((item) => {
                  const IconComponent = item.icon;
                  const isActive = 
                    location.pathname === item.path || 
                    Boolean(item.aliases && item.aliases.includes(location.pathname));
                  return (
                    <NavLink
                      key={item.name}
                      to={item.path}
                      onClick={() => handleItemClick('compliance')}
                      className={`sidebar-link ${isActive ? 'active' : ''}`}
                      title={item.name}
                    >
                      <IconComponent size={20} />
                      {!isCollapsed && <span>{item.name}</span>}
                    </NavLink>
                  );
                })}
              </div>
            </div>

            {/* Professional Accordion Dropdown for Operations */}
            {!isCollapsed ? (
              <div 
                className={`sidebar-parent-company-toggle ${activeSection === 'operations' ? 'expanded' : 'collapsed'} ${isOperationsActive ? 'has-active-child' : ''}`}
                onClick={handleToggleOperations}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleToggleOperations();
                  }
                }}
                title={activeSection === 'operations' ? "Click to collapse Operations options" : "Click to expand Operations options"}
              >
                <div className="sidebar-parent-company-title-left">
                  {isOperationsActive && <span className="sidebar-parent-active-dot" title="Active page inside" />}
                  <Sliders size={15} style={{ color: isOperationsActive ? '#60A5FA' : '#94A3B8' }} />
                  <span className="sidebar-parent-company-label">OPERATIONS</span>
                  <span className="sidebar-parent-company-badge">9</span>
                </div>
                <div className={`sidebar-parent-company-chevron ${activeSection === 'operations' ? 'expanded' : 'collapsed'}`}>
                  <ChevronDown size={14} />
                </div>
              </div>
            ) : (
              <div 
                className={`sidebar-parent-company-toggle ${activeSection === 'operations' ? 'expanded' : 'collapsed'} ${isOperationsActive ? 'has-active-child' : ''}`}
                onClick={handleToggleOperations}
                title={`Operations (${activeSection === 'operations' ? 'Click to collapse' : 'Click to expand'})`}
              >
                <Sliders size={20} style={{ color: isOperationsActive ? '#3B82F6' : '#94A3B8' }} />
              </div>
            )}

            {/* Collapsible Dropdown Options for Operations */}
            <div className={`parent-company-dropdown ${activeSection === 'operations' ? 'is-expanded' : 'is-collapsed'}`}>
              <div className="parent-company-dropdown-inner">
                {operationsItems.map((item) => {
                  const IconComponent = item.icon;
                  const isActive = 
                    location.pathname === item.path || 
                    Boolean(item.aliases && item.aliases.includes(location.pathname));
                  return (
                    <NavLink
                      key={item.name}
                      to={item.path}
                      onClick={() => handleItemClick('operations')}
                      className={`sidebar-link ${isActive ? 'active' : ''}`}
                      title={item.name}
                    >
                      <IconComponent size={20} />
                      {!isCollapsed && <span>{item.name}</span>}
                    </NavLink>
                  );
                })}
              </div>
            </div>

            {/* Professional Accordion Dropdown for System Administration */}
            {!isCollapsed ? (
              <div 
                className={`sidebar-parent-company-toggle ${activeSection === 'system' ? 'expanded' : 'collapsed'} ${isSystemAdminActive ? 'has-active-child' : ''}`}
                onClick={handleToggleSystemAdmin}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleToggleSystemAdmin();
                  }
                }}
                title={activeSection === 'system' ? "Click to collapse System Administration options" : "Click to expand System Administration options"}
              >
                <div className="sidebar-parent-company-title-left">
                  {isSystemAdminActive && <span className="sidebar-parent-active-dot" title="Active page inside" />}
                  <Settings size={15} style={{ color: isSystemAdminActive ? '#60A5FA' : '#94A3B8' }} />
                  <span className="sidebar-parent-company-label">SYSTEM ADMINISTRATION</span>
                  <span className="sidebar-parent-company-badge">9</span>
                </div>
                <div className={`sidebar-parent-company-chevron ${activeSection === 'system' ? 'expanded' : 'collapsed'}`}>
                  <ChevronDown size={14} />
                </div>
              </div>
            ) : (
              <div 
                className={`sidebar-parent-company-toggle ${activeSection === 'system' ? 'expanded' : 'collapsed'} ${isSystemAdminActive ? 'has-active-child' : ''}`}
                onClick={handleToggleSystemAdmin}
                title={`System Administration (${activeSection === 'system' ? 'Click to collapse' : 'Click to expand'})`}
              >
                <Settings size={20} style={{ color: isSystemAdminActive ? '#3B82F6' : '#94A3B8' }} />
              </div>
            )}

            {/* Collapsible Dropdown Options for System Administration */}
            <div className={`parent-company-dropdown ${activeSection === 'system' ? 'is-expanded' : 'is-collapsed'}`}>
              <div className="parent-company-dropdown-inner">
                {systemAdminItems.map((item) => {
                  const IconComponent = item.icon;
                  const isActive = 
                    location.pathname === item.path || 
                    Boolean(item.aliases && item.aliases.includes(location.pathname));
                  return (
                    <NavLink
                      key={item.name}
                      to={item.path}
                      onClick={() => handleItemClick('system')}
                      className={`sidebar-link ${isActive ? 'active' : ''}`}
                      title={item.name}
                    >
                      <IconComponent size={20} />
                      {!isCollapsed && <span>{item.name}</span>}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <>
            <NavLink to="/dashboard" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <Home size={20} />
              {!isCollapsed && <span>Dashboard</span>}
            </NavLink>

            <NavLink to="/portfolio" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <PieChart size={20} />
              {!isCollapsed && <span>Portfolio</span>}
            </NavLink>
            <NavLink to="/internal-market" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <BarChart2 size={20} />
              {!isCollapsed && <span>Internal Market</span>}
            </NavLink>
            <NavLink to="/orders" className={({ isActive }) => `sidebar-link ${isActive || location.pathname.includes('/orders') ? 'active' : ''}`}>
              <ClipboardList size={20} />
              {!isCollapsed && <span>Orders</span>}
            </NavLink>
            <NavLink to="/negotiations" className={({ isActive }) => `sidebar-link ${isActive || location.pathname.includes('/negotiations') ? 'active' : ''}`}>
              <MessageSquare size={20} />
              {!isCollapsed && <span>Negotiations</span>}
            </NavLink>
            <NavLink to="/escrow" className={({ isActive }) => `sidebar-link ${isActive || location.pathname.startsWith('/escrow') ? 'active' : ''}`}>
              <Shield size={20} />
              {!isCollapsed && <span>Escrow</span>}
            </NavLink>
            <NavLink to="/external-member-request" className={({ isActive }) => `sidebar-link ${isActive || location.pathname.includes('/external-member-request') ? 'active' : ''}`}>
              <UserPlus size={20} />
              {!isCollapsed && <span>External Member Request</span>}
            </NavLink>
            <NavLink to="/transactions" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <Receipt size={20} />
              {!isCollapsed && <span>Transactions</span>}
            </NavLink>
            <NavLink to="/reports" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <FileText size={20} />
              {!isCollapsed && <span>Reports</span>}
            </NavLink>
            <NavLink to="/pending-actions" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <AlertCircle size={20} />
              {!isCollapsed && <span>Pending Actions</span>}
            </NavLink>

            <div className="sidebar-item-container">
              <div 
                className={`sidebar-link ${['/profile', '/kyc', '/bank-accounts', '/security', '/active-devices', '/documents', '/settings', '/notification-preferences'].some(p => location.pathname === p || location.pathname.startsWith(p + '/')) ? 'active' : ''}`} 
                onClick={() => setIsSettingsExpanded(!isSettingsExpanded)} 
                style={{ cursor: 'pointer' }}
              >
                <Settings size={20} />
                {!isCollapsed && <span>Profile & Settings</span>}
                {!isCollapsed && (
                  <div className={`sidebar-settings-chevron ${isSettingsExpanded ? 'expanded' : 'collapsed'}`}>
                    <ChevronDown size={14} />
                  </div>
                )}
              </div>

              {/* Smooth Animated Accordion Dropdown matching admin side */}
              <div className={`sidebar-settings-dropdown ${isSettingsExpanded && !isCollapsed ? 'is-expanded' : 'is-collapsed'}`}>
                <div className="sidebar-settings-dropdown-inner">
                  <NavLink to="/profile" className={({ isActive }) => `sidebar-settings-sublink ${isActive ? 'active' : ''}`}>
                    Profile
                  </NavLink>
                  <NavLink to="/kyc" className={({ isActive }) => `sidebar-settings-sublink ${isActive ? 'active' : ''}`}>
                    KYC & Verification
                  </NavLink>
                  <NavLink to="/bank-accounts" className={({ isActive }) => `sidebar-settings-sublink ${isActive ? 'active' : ''}`}>
                    Bank & Settlement Accounts
                  </NavLink>
                  <NavLink to="/security" className={({ isActive }) => `sidebar-settings-sublink ${isActive ? 'active' : ''}`}>
                    Security
                  </NavLink>
                  <NavLink to="/active-devices" className={({ isActive }) => `sidebar-settings-sublink ${isActive ? 'active' : ''}`}>
                    Active Devices
                  </NavLink>
                  <NavLink to="/notification-preferences" className={({ isActive }) => `sidebar-settings-sublink ${isActive || location.pathname === '/notifications' ? 'active' : ''}`}>
                    Notifications
                  </NavLink>
                  <NavLink to="/documents" className={({ isActive }) => `sidebar-settings-sublink ${isActive ? 'active' : ''}`}>
                    Documents
                  </NavLink>
                  <NavLink to="/settings" className={({ isActive }) => `sidebar-settings-sublink ${isActive ? 'active' : ''}`}>
                    Settings
                  </NavLink>
                </div>
              </div>
            </div>
          </>
        )}
      </nav>

      {isAdmin ? (
        <div style={{ marginTop: 'auto', paddingTop: '12px', display: 'flex', flexDirection: 'column' }}>
          {/* Help & Support */}
          <div 
            className="sidebar-link" 
            style={{ cursor: 'pointer', padding: isCollapsed ? '10px 0' : '9px 16px', justifyContent: isCollapsed ? 'center' : 'flex-start' }}
            title="Help & Support"
          >
            <HelpCircle size={18} />
            {!isCollapsed && <span>Help & Support</span>}
          </div>

          {/* Admin User Badge */}
          {!isCollapsed && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 14px',
              margin: '6px 12px 4px',
              borderRadius: '8px',
              backgroundColor: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.06)'
            }}>
              <div style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                backgroundColor: '#E0E7FF',
                color: '#1E40AF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '12px',
                flexShrink: 0
              }}>
                AD
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, lineHeight: 1.25 }}>
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#FFFFFF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Admin User
                </span>
                <span style={{ fontSize: '11px', color: '#94A3B8', whiteSpace: 'nowrap' }}>
                  Subsidiary Admin
                </span>
              </div>
            </div>
          )}

          {/* Logout */}
          <div 
            className="sidebar-logout-btn"
            onClick={handleLogout}
            title="Logout"
          >
            <LogOut size={18} />
            {!isCollapsed && <span>Logout</span>}
          </div>
        </div>
      ) : (
        <>
          {!isCollapsed && (
            <div className="sidebar-promo-card">
              <div className="promo-bg-image" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1548199973-03cce0bbc87b?q=80&w=600&auto=format&fit=crop')" }}></div>
              <div className="promo-content">
                <h3>Building<br/>A Stronger<br/>Tomorrow</h3>
                <div className="promo-divider"></div>
                <p>People<br/>Businesses<br/>Sustainability</p>
              </div>
            </div>
          )}

          {/* Logout button at the bottom */}
          <div 
            className="sidebar-logout-btn"
            onClick={handleLogout}
            title="Logout"
          >
            <LogOut size={18} />
            {!isCollapsed && <span>Logout</span>}
          </div>
        </>
      )}
      </div>
    </div>
    </>
  );
};

export default Sidebar;
