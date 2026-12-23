import React, { useState, useMemo, useEffect, useRef } from 'react';
import { adminSystemApi } from '../adminApi';
import { 
  FileText, 
  Users, 
  Settings, 
  Shield, 
  AlertTriangle, 
  Search, 
  Download, 
  MoreVertical, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  PieChart as PieChartIcon, 
  BarChart2, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Monitor, 
  Database, 
  Eye, 
  Copy, 
  CheckCircle2,
  Calendar
} from 'lucide-react';
import Header from '../../components/Header';
import '../../adminstyle/systemadministrationstyle/AuditActivityLogs.css';

export interface AuditLogItem {
  id: number;
  timestamp: string;
  user: {
    name: string;
    initials: string;
    avatarColor: 'blue' | 'green' | 'purple' | 'amber' | 'red';
    role: string;
    email: string;
  };
  action: 'Login' | 'Update' | 'Create' | 'Approve' | 'Delete' | 'Export' | 'Failed Login';
  module: 'Authentication' | 'Trading Rules' | 'User Management' | 'Approval Workflow' | 'System Settings' | 'Notification' | 'Reports' | 'Access Control' | 'Compliance';
  details: string;
  ipAddress: string;
  status: 'Success' | 'Failed';
  device?: string;
  location?: string;
  sessionId?: string;
  userAgent?: string;
  loginMethod?: string;
  mfaUsed?: string;
  duration?: string;
  relatedLogs?: {
    id: number;
    text: string;
    dotColor: string;
    time: string;
  }[];
}


const AuditActivityLogs: React.FC = () => {
  // State
  const [logs, setLogs] = useState<AuditLogItem[]>([]);

  const mapAuditLog = (l: any): AuditLogItem => {
    const name = l.userName || l.user?.name || 'Admin User';
    const initials = l.initials || l.user?.initials || (name ? name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() : 'AU');
    const avatarColor = (l.actionTheme || l.user?.avatarColor || 'blue') as any;
    return {
      id: l.number || Number(l.id) || 1,
      timestamp: l.timestamp || '',
      user: {
        name,
        initials,
        avatarColor,
        role: l.user?.role || 'Administrator',
        email: l.user?.email || `${(name || 'admin').toLowerCase().replace(/\s+/g, '.')}@atirath.com`
      },
      action: l.action || 'Update',
      module: l.module || 'System Settings',
      details: l.details || '',
      ipAddress: l.ipAddress || '192.168.1.1',
      status: l.status || 'Success',
      device: l.device || 'Chrome / Windows',
      location: l.location || 'Hyderabad, India',
      sessionId: l.sessionId || 'SES-8921-X',
      userAgent: l.userAgent || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      loginMethod: l.loginMethod || 'Password + OTP',
      mfaUsed: l.mfaUsed || 'Yes (SMS OTP)',
      duration: l.duration || '42m 18s'
    };
  };

  useEffect(() => {
    adminSystemApi.getAuditLogs().then((data: any) => {
      const items = data?.logs;
      if (items && Array.isArray(items)) {
        setLogs(items.map(mapAuditLog));
      }
    }).catch(err => console.error('Failed to fetch audit logs:', err));
  }, []);
  const [selectedLogId, setSelectedLogId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<string>('All Logs');
  
  // Real-time Search and Filter states
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedModule, setSelectedModule] = useState<string>('All Modules');
  const [selectedAction, setSelectedAction] = useState<string>('All Actions');
  const [selectedUser, setSelectedUser] = useState<string>('All Users');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [selectedSubsidiary, setSelectedSubsidiary] = useState<string>('Atirath Holdings');

  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(10);

  // Actions menu
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [hoveredModule, setHoveredModule] = useState<{ label: string; count: number; pct: string; color: string } | null>(null);

  const [showCompanyMenu, setShowCompanyMenu] = useState<boolean>(false);
  const [companySearch, setCompanySearch] = useState<string>('');
  const companyMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (companyMenuRef.current && !companyMenuRef.current.contains(e.target as Node)) {
        setShowCompanyMenu(false);
        setCompanySearch('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Filter logic
  const filteredLogs = useMemo(() => {
    return logs.filter(item => {
      // Tab filter
      if (activeTab === 'User Activities' && !['Login', 'Create', 'Update'].includes(item.action)) {
        return false;
      }
      if (activeTab === 'System Changes' && !['Trading Rules', 'System Settings', 'Access Control'].includes(item.module)) {
        return false;
      }
      if (activeTab === 'Security Events' && !['Authentication', 'Access Control'].includes(item.module)) {
        return false;
      }
      if (activeTab === 'Failed Actions' && item.status !== 'Failed') {
        return false;
      }

      // Dropdown filters
      if (selectedModule !== 'All Modules' && item.module !== selectedModule) {
        return false;
      }
      if (selectedAction !== 'All Actions' && item.action !== selectedAction) {
        return false;
      }
      if (selectedUser !== 'All Users' && (item.user?.name || (item as any).userName) !== selectedUser) {
        return false;
      }

      // Search term
      if (searchTerm.trim() !== '') {
        const query = (searchTerm || '').toLowerCase();
        const userName = (item.user?.name || (item as any).userName || '').toLowerCase();
        const action = (item.action || '').toLowerCase();
        const module = (item.module || '').toLowerCase();
        const ip = (item.ipAddress || '').toLowerCase();
        const details = (item.details || '').toLowerCase();
        const matchUser = userName.includes(query);
        const matchAction = action.includes(query);
        const matchModule = module.includes(query);
        const matchIp = ip.includes(query);
        const matchDetails = details.includes(query);
        if (!matchUser && !matchAction && !matchModule && !matchIp && !matchDetails) {
          return false;
        }
      }

      // Date range filter
      if (fromDate || toDate) {
        const itemDate = new Date(item.timestamp);
        if (!isNaN(itemDate.getTime())) {
          const itemTime = new Date(itemDate.getFullYear(), itemDate.getMonth(), itemDate.getDate()).getTime();
          if (fromDate) {
            const fDate = new Date(fromDate);
            if (!isNaN(fDate.getTime())) {
              const fromTime = new Date(fDate.getFullYear(), fDate.getMonth(), fDate.getDate()).getTime();
              if (itemTime < fromTime) return false;
            }
          }
          if (toDate) {
            const tDate = new Date(toDate);
            if (!isNaN(tDate.getTime())) {
              const toTime = new Date(tDate.getFullYear(), tDate.getMonth(), tDate.getDate()).getTime();
              if (itemTime > toTime) return false;
            }
          }
        }
      }

      return true;
    });
  }, [logs, activeTab, selectedModule, selectedAction, selectedUser, searchTerm, fromDate, toDate]);

  // KPI counts derived from API logs
  const totalLogsCount = logs.length;
  const userActivitiesCount = logs.filter(item => ['Login', 'Create', 'Update'].includes(item.action)).length;
  const systemChangesCount = logs.filter(item => ['Trading Rules', 'System Settings', 'Access Control'].includes(item.module)).length;
  const securityEventsCount = logs.filter(item => ['Authentication', 'Access Control'].includes(item.module)).length;
  const failedActionsCount = logs.filter(item => item.status === 'Failed').length;

  // Dynamic analytics derived from API logs
  const moduleStats = useMemo(() => {
    const categories = [
      { label: 'Authentication', color: '#ef4444', match: (m: string) => m === 'Authentication' },
      { label: 'Trading', color: '#3b82f6', match: (m: string) => m === 'Trading Rules' || m === 'Trading' },
      { label: 'User Management', color: '#f59e0b', match: (m: string) => m === 'User Management' },
      { label: 'System Settings', color: '#a855f7', match: (m: string) => m === 'System Settings' },
      { label: 'Notification', color: '#06b6d4', match: (m: string) => m === 'Notification' },
      { label: 'Compliance', color: '#ec4899', match: (m: string) => m === 'Compliance' },
    ];
    const total = logs.length;
    const circumference = 238.76;
    let offset = 0;
    const counts = categories.map(cat => ({
      label: cat.label,
      color: cat.color,
      count: logs.filter(l => cat.match(l.module)).length,
    }));
    const matchedTotal = counts.reduce((sum, c) => sum + c.count, 0);
    counts.push({
      label: 'Others',
      color: '#64748b',
      count: Math.max(0, total - matchedTotal),
    });

    return counts.map(c => {
      const pct = total > 0 ? (c.count / total) * 100 : 0;
      const dash = (pct / 100) * circumference;
      const currentOffset = offset;
      offset -= dash;
      return {
        label: c.label,
        color: c.color,
        count: c.count,
        pct: pct.toFixed(1),
        dashArray: `${dash.toFixed(2)} ${(circumference - dash).toFixed(2)}`,
        dashOffset: currentOffset.toFixed(2),
      };
    });
  }, [logs]);

  const actionStats = useMemo(() => {
    const categories = [
      { label: 'Login', color: '#10b981', match: (a: string) => a === 'Login' },
      { label: 'Update', color: '#3b82f6', match: (a: string) => a === 'Update' },
      { label: 'Create', color: '#a855f7', match: (a: string) => a === 'Create' },
      { label: 'Delete', color: '#ef4444', match: (a: string) => a === 'Delete' },
      { label: 'Approve', color: '#f59e0b', match: (a: string) => a === 'Approve' },
    ];
    const total = logs.length;
    const counts = categories.map(cat => ({
      label: cat.label,
      color: cat.color,
      count: logs.filter(l => cat.match(l.action)).length,
    }));
    const matchedTotal = counts.reduce((sum, c) => sum + c.count, 0);
    counts.push({
      label: 'Others',
      color: '#94a3b8',
      count: Math.max(0, total - matchedTotal),
    });

    return counts.map(c => {
      const pct = total > 0 ? (c.count / total) * 100 : 0;
      return {
        label: c.label,
        color: c.color,
        count: c.count,
        pct: pct.toFixed(1),
      };
    });
  }, [logs]);

  const trendStats = useMemo(() => {
    const monthMap = new Map<string, { label: string; sortKey: number; user: number; system: number; security: number; failed: number }>();
    logs.forEach(item => {
      const parsed = new Date(item.timestamp);
      const isValid = !isNaN(parsed.getTime());
      const label = isValid
        ? parsed.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
        : 'Current';
      const sortKey = isValid ? parsed.getFullYear() * 100 + parsed.getMonth() : 0;
      if (!monthMap.has(label)) {
        monthMap.set(label, { label, sortKey, user: 0, system: 0, security: 0, failed: 0 });
      }
      const entry = monthMap.get(label)!;
      if (['Login', 'Create', 'Update'].includes(item.action)) entry.user += 1;
      if (['Trading Rules', 'System Settings', 'Access Control'].includes(item.module)) entry.system += 1;
      if (['Authentication', 'Access Control'].includes(item.module)) entry.security += 1;
      if (item.status === 'Failed') entry.failed += 1;
    });

    const sorted = Array.from(monthMap.values()).sort((a, b) => a.sortKey - b.sortKey).slice(-6);
    const maxVal = Math.max(
      1,
      ...sorted.flatMap(d => [d.user, d.system, d.security, d.failed])
    );
    const yMax = Math.ceil(maxVal / 10) * 10 || 10;
    const xPositions = sorted.length === 1
      ? [160]
      : sorted.map((_, i) => 35 + (i * 250) / (sorted.length - 1));

    const toY = (val: number) => 86 - (val / yMax) * 66;

    return {
      months: sorted,
      yMax,
      xPositions,
      userPoints: sorted.map((d, i) => [xPositions[i], toY(d.user)] as [number, number]),
      systemPoints: sorted.map((d, i) => [xPositions[i], toY(d.system)] as [number, number]),
      securityPoints: sorted.map((d, i) => [xPositions[i], toY(d.security)] as [number, number]),
      failedPoints: sorted.map((d, i) => [xPositions[i], toY(d.failed)] as [number, number]),
    };
  }, [logs]);

  // Pagination calculation
  const totalItems = filteredLogs.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedLogs = filteredLogs.slice(startIndex, startIndex + itemsPerPage);

  // Selected Log item
  const selectedLog = useMemo(() => {
    return logs.find(l => l.id === selectedLogId) || null;
  }, [logs, selectedLogId]);

  // Handlers
  const handleRowClick = (log: AuditLogItem) => {
    setSelectedLogId(log.id);
  };

  const handleCloseDetails = () => {
    setSelectedLogId(null);
  };

  const handleExportLogs = () => {
    const headers = ['Timestamp', 'User', 'Role', 'Action', 'Module', 'Description', 'Status', 'IP Address'];
    const escapeCsv = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = filteredLogs.map(log => [
      escapeCsv(log.timestamp),
      escapeCsv(log.user?.name),
      escapeCsv(log.user?.role),
      escapeCsv(log.action),
      escapeCsv(log.module),
      escapeCsv(log.details),
      escapeCsv(log.status),
      escapeCsv(log.ipAddress),
    ].join(','));
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `audit-activity-logs-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredLogs.length} audit logs to CSV`);
  };

  // Badges helper
  const getActionBadgeClass = (action: string) => {
    switch ((action || "").toLowerCase()) {
      case 'login': return 'login';
      case 'update': return 'update';
      case 'create': return 'create';
      case 'approve': return 'approve';
      case 'delete': return 'delete';
      case 'export': return 'export';
      case 'failed login': return 'failed-login';
      default: return 'login';
    }
  };

  return (
    <div className="aal-page-container">
      <Header />

      <div className="aal-page-content">
        {/* Header Section */}
        <div className="aal-header-section">
          <div className="aal-title-area">
            <h1 className="aal-page-title">Audit &amp; Activity Logs</h1>
            <p className="aal-page-subtitle">Track and review all user activities, system changes and important events across the platform.</p>
          </div>

          <div className="aal-header-actions">
            <div ref={companyMenuRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className="aal-company-select"
                onClick={() => {
                  setShowCompanyMenu((o) => {
                    if (o) setCompanySearch('');
                    return !o;
                  });
                }}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', cursor: 'pointer' }}
              >
                <span>{selectedSubsidiary === 'All' ? 'All Companies' : selectedSubsidiary}</span>
                <span style={{ fontSize: '10px', color: '#64748b' }}>▼</span>
              </button>

              {showCompanyMenu && (
                <div style={{ position: 'absolute', top: 'calc(100% + 4px)', right: 0, width: '250px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)', zIndex: 50, overflow: 'hidden' }}>
                  <div style={{ padding: '8px', borderBottom: '1px solid #f1f5f9', backgroundColor: '#f8fafc' }}>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: '10px', pointerEvents: 'none' }} />
                      <input
                        type="text"
                        value={companySearch}
                        onChange={(e) => setCompanySearch(e.target.value)}
                        placeholder="Search company..."
                        autoFocus
                        style={{ width: '100%', padding: '6px 28px 6px 30px', fontSize: '12px', color: '#1e293b', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', outline: 'none' }}
                      />
                      {companySearch && (
                        <button
                          type="button"
                          onClick={() => setCompanySearch('')}
                          aria-label="Clear search"
                          style={{ position: 'absolute', right: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2px', border: 'none', background: 'transparent', color: '#94a3b8', cursor: 'pointer' }}
                        >
                          <X size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                  <div style={{ padding: '4px', maxHeight: '220px', overflowY: 'auto' }}>
                    {(() => {
                      const allCompanies = Array.from(new Set(['All Companies', ...(logs.map((l: any) => l.company).filter(Boolean) as string[]), 'FinTech Subsidiary Corp', 'Global Escrow Partners']));
                      const filtered = allCompanies.filter((c) =>
                        c.toLowerCase().includes(companySearch.trim().toLowerCase())
                      );
                      if (filtered.length === 0) {
                        return (
                          <div style={{ padding: '10px', fontSize: '12px', color: '#64748b', textAlign: 'center' }}>No matching companies</div>
                        );
                      }
                      return filtered.map((c) => (
                        <div
                          key={c}
                          onClick={() => {
                            setSelectedSubsidiary(c);
                            setCurrentPage(1);
                            setShowCompanyMenu(false);
                            setCompanySearch('');
                          }}
                          style={{ padding: '7px 10px', fontSize: '12px', borderRadius: '6px', fontWeight: (selectedSubsidiary === c || (selectedSubsidiary === 'All' && c === 'All Companies')) ? 600 : 500, color: (selectedSubsidiary === c || (selectedSubsidiary === 'All' && c === 'All Companies')) ? '#2563eb' : '#334155', backgroundColor: (selectedSubsidiary === c || (selectedSubsidiary === 'All' && c === 'All Companies')) ? '#eff6ff' : 'transparent', cursor: 'pointer' }}
                        >
                          {c}
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              )}
            </div>

            <button 
              className="aal-export-btn"
              onClick={handleExportLogs}
            >
              <Download size={14} />
              <span>Export Logs</span>
            </button>
          </div>
        </div>

        {/* Top 5 KPI Metric Cards */}
        <div className="aal-kpi-grid">
          <div className="aal-kpi-card">
            <div className="aal-kpi-icon-wrap blue">
              <FileText size={20} />
            </div>
            <div className="aal-kpi-details">
              <span className="aal-kpi-title">Total Logs</span>
              <span className="aal-kpi-value">{totalLogsCount.toLocaleString()}</span>
              <span className="aal-kpi-trend" style={{ color: '#64748b' }}>
                All recorded events
              </span>
            </div>
          </div>

          <div className="aal-kpi-card">
            <div className="aal-kpi-icon-wrap green">
              <Users size={20} />
            </div>
            <div className="aal-kpi-details">
              <span className="aal-kpi-title">User Activities</span>
              <span className="aal-kpi-value">{userActivitiesCount.toLocaleString()}</span>
              <span className="aal-kpi-trend" style={{ color: '#64748b' }}>
                User-triggered logs
              </span>
            </div>
          </div>

          <div className="aal-kpi-card">
            <div className="aal-kpi-icon-wrap red">
              <Settings size={20} />
            </div>
            <div className="aal-kpi-details">
              <span className="aal-kpi-title">System Changes</span>
              <span className="aal-kpi-value">{systemChangesCount.toLocaleString()}</span>
              <span className="aal-kpi-trend" style={{ color: '#64748b' }}>
                Configuration &amp; updates
              </span>
            </div>
          </div>

          <div className="aal-kpi-card">
            <div className="aal-kpi-icon-wrap blue">
              <Shield size={20} />
            </div>
            <div className="aal-kpi-details">
              <span className="aal-kpi-title">Security Events</span>
              <span className="aal-kpi-value">{securityEventsCount.toLocaleString()}</span>
              <span className="aal-kpi-trend" style={{ color: '#64748b' }}>
                Auth &amp; security logs
              </span>
            </div>
          </div>

          <div className="aal-kpi-card">
            <div className="aal-kpi-icon-wrap red">
              <AlertTriangle size={20} />
            </div>
            <div className="aal-kpi-details">
              <span className="aal-kpi-title">Failed Actions</span>
              <span className="aal-kpi-value">{failedActionsCount.toLocaleString()}</span>
              <span className="aal-kpi-trend" style={{ color: '#64748b' }}>
                Failed or blocked
              </span>
            </div>
          </div>
        </div>

        {/* 5 Filter Tabs */}
        <div className="aal-tabs-container">
          <button 
            className={`aal-tab-btn ${activeTab === 'All Logs' ? 'active' : ''}`}
            onClick={() => { setActiveTab('All Logs'); setCurrentPage(1); }}
          >
            <Monitor size={13} />
            All Logs
          </button>
          <button 
            className={`aal-tab-btn ${activeTab === 'User Activities' ? 'active' : ''}`}
            onClick={() => { setActiveTab('User Activities'); setCurrentPage(1); }}
          >
            <Users size={13} />
            User Activities
          </button>
          <button 
            className={`aal-tab-btn ${activeTab === 'System Changes' ? 'active' : ''}`}
            onClick={() => { setActiveTab('System Changes'); setCurrentPage(1); }}
          >
            <Database size={13} />
            System Changes
          </button>
          <button 
            className={`aal-tab-btn ${activeTab === 'Security Events' ? 'active' : ''}`}
            onClick={() => { setActiveTab('Security Events'); setCurrentPage(1); }}
          >
            <Shield size={13} />
            Security Events
          </button>
          <button 
            className={`aal-tab-btn ${activeTab === 'Failed Actions' ? 'active' : ''}`}
            onClick={() => { setActiveTab('Failed Actions'); setCurrentPage(1); }}
          >
            <AlertTriangle size={13} />
            Failed Actions
          </button>
        </div>

        {/* Real-time Search and Filter Controls */}
        <div className="aal-controls-bar">
          <div className="aal-search-wrap">
            <Search size={14} className="aal-search-icon" />
            <input 
              type="text" 
              className="aal-search-input"
              placeholder="Search by user, action, module, IP address..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            />
          </div>

          <select 
            className="aal-filter-select"
            value={selectedModule}
            onChange={(e) => { setSelectedModule(e.target.value); setCurrentPage(1); }}
          >
            <option value="All Modules">All Modules</option>
            {Array.from(new Set(logs.map(l => l.module).filter(Boolean))).map(mod => (
              <option key={mod} value={mod}>{mod}</option>
            ))}
          </select>

          <select 
            className="aal-filter-select"
            value={selectedAction}
            onChange={(e) => { setSelectedAction(e.target.value); setCurrentPage(1); }}
          >
            <option value="All Actions">All Actions</option>
            {Array.from(new Set(logs.map(l => l.action).filter(Boolean))).map(act => (
              <option key={act} value={act}>{act}</option>
            ))}
          </select>

          <select 
            className="aal-filter-select"
            value={selectedUser}
            onChange={(e) => { setSelectedUser(e.target.value); setCurrentPage(1); }}
          >
            <option value="All Users">All Users</option>
            {Array.from(new Set(logs.map(l => l.user?.name).filter(Boolean))).map(userName => (
              <option key={userName} value={userName}>{userName}</option>
            ))}
          </select>

          <div
            className="aal-date-range-wrap"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              flexWrap: 'wrap',
              padding: '4px 10px',
              minHeight: '38px',
            }}
          >
            <Calendar size={14} style={{ flexShrink: 0, color: '#64748b' }} />
            <input 
              type={fromDate ? 'date' : 'text'}
              onFocus={(e) => { e.target.type = 'date'; }}
              onBlur={(e) => { if (!e.target.value) e.target.type = 'text'; }}
              className="aal-date-input" 
              style={{ width: '118px', minWidth: '105px', flex: '1 1 105px' }}
              placeholder="From Date" 
              value={fromDate}
              onChange={(e) => { setFromDate(e.target.value); setCurrentPage(1); }}
            />
            <span style={{ color: '#94a3b8', flexShrink: 0 }}>-</span>
            <input 
              type={toDate ? 'date' : 'text'}
              onFocus={(e) => { e.target.type = 'date'; }}
              onBlur={(e) => { if (!e.target.value) e.target.type = 'text'; }}
              className="aal-date-input" 
              style={{ width: '118px', minWidth: '105px', flex: '1 1 105px' }}
              placeholder="To Date" 
              value={toDate}
              onChange={(e) => { setToDate(e.target.value); setCurrentPage(1); }}
            />
          </div>
        </div>

        {/* Main Grid: Left Table & Right Details Drawer */}
        <div className={`aal-main-grid ${selectedLog ? 'with-details' : 'full-width'}`}>
          {/* Table Card */}
          <div className="aal-table-card">
            <div className="aal-table-wrap">
              <table className="aal-table">
                <thead>
                  <tr>
                    <th className="aal-col-time">Timestamp</th>
                    <th className="aal-col-user">User</th>
                    <th className="aal-col-action">Action</th>
                    <th className="aal-col-module">Module</th>
                    <th className="aal-col-details">Details</th>
                    <th className="aal-col-ip">IP Address</th>
                    <th className="aal-col-status">Status</th>
                    <th className="aal-col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedLogs.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                        No audit logs found
                      </td>
                    </tr>
                  ) : (
                    paginatedLogs.map((item) => {
                    const isSelected = selectedLogId === item.id;
                    return (
                      <tr 
                        key={item.id}
                        className={isSelected ? 'selected' : ''}
                        onClick={() => handleRowClick(item)}
                      >
                        <td className="aal-col-time" style={{ color: '#475569' }}>{item.timestamp}</td>
                        <td className="aal-col-user">
                          <div className="aal-user-cell">
                            <span className={`aal-user-avatar ${item.user?.avatarColor || 'blue'}`}>
                              {item.user?.initials || (item as any).initials || 'AU'}
                            </span>
                            <span className="aal-user-name" title={item.user?.name || (item as any).userName}>
                              {item.user?.name || (item as any).userName || 'User'}
                            </span>
                          </div>
                        </td>
                        <td className="aal-col-action">
                          <span className={`aal-action-badge ${getActionBadgeClass(item.action)}`}>
                            {item.action}
                          </span>
                        </td>
                        <td className="aal-col-module">
                          <span className="aal-module-badge">
                            {item.module}
                          </span>
                        </td>
                        <td className="aal-col-details" title={item.details}>
                          {item.details}
                        </td>
                        <td className="aal-col-ip" style={{ fontFamily: 'monospace', color: '#475569' }}>
                          {item.ipAddress}
                        </td>
                        <td className="aal-col-status">
                          <span className={`aal-status-badge ${item.status === 'Success' ? 'success' : 'failed'}`}>
                            <span className="aal-status-dot" />
                            {item.status}
                          </span>
                        </td>
                        <td className="aal-col-actions">
                          <button
                            type="button"
                            className="aal-action-menu-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedLogId(item.id);
                            }}
                            title="View Details"
                          >
                            <Eye size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="aal-pagination-footer">
              <div>
                Showing {filteredLogs.length === 0 ? 0 : startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredLogs.length)} of {filteredLogs.length} logs
              </div>

              <div className="aal-pagination-controls">
                <button 
                  className="aal-page-btn"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  title="Previous Page"
                >
                  <ChevronLeft size={13} />
                </button>

                {(() => {
                  const pages: (number | 'ellipsis-start' | 'ellipsis-end')[] = [];
                  if (totalPages <= 7) {
                    for (let i = 1; i <= totalPages; i++) pages.push(i);
                  } else {
                    pages.push(1);
                    if (currentPage > 3) pages.push('ellipsis-start');
                    const start = Math.max(2, currentPage - 1);
                    const end = Math.min(totalPages - 1, currentPage + 1);
                    for (let i = start; i <= end; i++) pages.push(i);
                    if (currentPage < totalPages - 2) pages.push('ellipsis-end');
                    pages.push(totalPages);
                  }
                  return pages.map((p) => {
                    if (p === 'ellipsis-start' || p === 'ellipsis-end') {
                      return <span key={p} style={{ color: '#94a3b8', fontSize: '10px' }}>...</span>;
                    }
                    return (
                      <button
                        key={p}
                        className={`aal-page-btn ${currentPage === p ? 'active' : ''}`}
                        onClick={() => setCurrentPage(p)}
                      >
                        {p.toLocaleString()}
                      </button>
                    );
                  });
                })()}

                <button 
                  className="aal-page-btn"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  title="Next Page"
                >
                  <ChevronRight size={13} />
                </button>

                <select 
                  className="aal-per-page-select"
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                >
                  <option value={10}>10 / page</option>
                  <option value={20}>20 / page</option>
                  <option value={50}>50 / page</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right Log Details Drawer */}
          {selectedLog && (
            <div className="aal-details-card">
              <div className="aal-details-header">
                <span className="aal-details-title">Log Details</span>
                <button 
                  className="aal-details-close-btn"
                  onClick={handleCloseDetails}
                  title="Close Details"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Status & Timestamp Header row */}
              <div className="aal-details-status-row">
                <span className={`aal-status-badge ${selectedLog.status === 'Success' ? 'success' : 'failed'}`}>
                  <span className="aal-status-dot" />
                  {selectedLog.status}
                </span>
                <span>{selectedLog.timestamp}</span>
              </div>

              {/* User Profile Banner in Drawer */}
              <div className="aal-user-profile-banner">
                <div className="aal-profile-avatar">
                  {selectedLog.user?.initials || (selectedLog as any).initials || 'AU'}
                </div>
                <div className="aal-profile-info">
                  <span className="aal-profile-name">{selectedLog.user?.name || (selectedLog as any).userName || 'Admin User'}</span>
                  <span className="aal-profile-role">{selectedLog.user?.role || 'Administrator'}</span>
                  <span className="aal-profile-email">{selectedLog.user?.email || 'admin@atirath.com'}</span>
                </div>
              </div>

              {/* Action Information Section */}
              <div className="aal-drawer-section">
                <div className="aal-section-title">
                  <FileText size={12} color="#1d4ed8" />
                  <span>Action Information</span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">Action</span>
                  <span className="aal-info-val">{selectedLog.action}</span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">Module</span>
                  <span className="aal-info-val">{selectedLog.module}</span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">Description</span>
                  <span className="aal-info-val" title={selectedLog.details}>{selectedLog.details}</span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">Timestamp</span>
                  <span className="aal-info-val">{selectedLog.timestamp}</span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">IP Address</span>
                  <span className="aal-info-val" style={{ fontFamily: 'monospace' }}>{selectedLog.ipAddress}</span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">Device</span>
                  <span className="aal-info-val">{selectedLog.device || 'Windows / Chrome'}</span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">Location</span>
                  <span className="aal-info-val">{selectedLog.location || 'Hyderabad, India'}</span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">Status</span>
                  <span className="aal-info-val">
                    <span className={`aal-status-badge ${selectedLog.status === 'Success' ? 'success' : 'failed'}`}>
                      <span className="aal-status-dot" />
                      {selectedLog.status}
                    </span>
                  </span>
                </div>
              </div>

              {/* Additional Details Section */}
              <div className="aal-drawer-section">
                <div className="aal-section-title">
                  <Database size={12} color="#2563eb" />
                  <span>Additional Details</span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">Session ID</span>
                  <span className="aal-info-val" style={{ fontFamily: 'monospace', color: '#1d4ed8' }}>
                    {selectedLog.sessionId || 'sess_9f3a2d1e6b7c'}
                  </span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">User Agent</span>
                  <span className="aal-info-val" title={selectedLog.userAgent}>
                    {selectedLog.userAgent ? selectedLog.userAgent.substring(0, 20) + '...' : 'Mozilla/5.0 (Windows NT'}
                  </span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">Login Method</span>
                  <span className="aal-info-val">{selectedLog.loginMethod || 'Password'}</span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">MFA Used</span>
                  <span className="aal-info-val">{selectedLog.mfaUsed || 'Yes'}</span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">Duration</span>
                  <span className="aal-info-val">{selectedLog.duration || '2 hours 18 mins'}</span>
                </div>
              </div>

              {/* Related Logs Section */}
              <div className="aal-drawer-section">
                <div className="aal-section-title">
                  <Activity size={12} color="#10b981" />
                  <span>Related Logs</span>
                </div>
                <div className="aal-related-list">
                  {(selectedLog.relatedLogs || [
                    { id: 1, text: 'Page viewed - Dashboard', dotColor: '#10b981', time: '10:25 AM' },
                    { id: 2, text: 'Trade created', dotColor: '#f59e0b', time: '10:42 AM' },
                    { id: 3, text: 'Settings updated', dotColor: '#3b82f6', time: '11:18 AM' },
                    { id: 4, text: 'Logout', dotColor: '#ef4444', time: '12:42 PM' }
                  ]).map(r => (
                    <div key={r.id} className="aal-related-item">
                      <div className="aal-related-left">
                        <span className="aal-related-dot" style={{ backgroundColor: r.dotColor }} />
                        <span className="aal-related-text">{r.text}</span>
                      </div>
                      <span className="aal-related-time">{r.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Row: 3 Analytics Cards */}
        <div className="aal-bottom-grid">
          {/* Card 1: Logs by Module Donut Chart */}
          <div className="aal-card">
            <div className="aal-card-header">
              <div className="aal-card-title">
                <PieChartIcon size={14} color="#1d4ed8" />
                <span>Logs by Module</span>
              </div>
            </div>

            <div className="aal-donut-wrapper" style={{ paddingTop: '14px' }}>
              {(() => {
                const nonZero = moduleStats.filter(s => s.count > 0);
                const cx = 60;
                const cy = 60;
                const radius = 52;
                let currentAngle = -Math.PI / 2;

                const slices = nonZero.map((stat) => {
                  const pctNum = totalLogsCount > 0 ? (stat.count / totalLogsCount) * 100 : 0;
                  const sliceAngle = (pctNum / 100) * 2 * Math.PI;
                  const startAngle = currentAngle;
                  const endAngle = currentAngle + sliceAngle;
                  const midAngle = startAngle + sliceAngle / 2;
                  currentAngle = endAngle;

                  const x1 = cx + radius * Math.cos(startAngle);
                  const y1 = cy + radius * Math.sin(startAngle);
                  const x2 = cx + radius * Math.cos(endAngle);
                  const y2 = cy + radius * Math.sin(endAngle);
                  const largeArc = sliceAngle > Math.PI ? 1 : 0;

                  const pathData = sliceAngle >= 2 * Math.PI - 0.001
                    ? `M ${cx} ${cy - radius} A ${radius} ${radius} 0 1 1 ${cx - 0.01} ${cy - radius} Z`
                    : `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;

                  const labelRadius = sliceAngle >= 2 * Math.PI - 0.001 ? 0 : radius * 0.6;
                  return {
                    ...stat,
                    pctNum,
                    pathData,
                    sliceAngle,
                    labelX: cx + labelRadius * Math.cos(midAngle),
                    labelY: cy + labelRadius * Math.sin(midAngle),
                    popX: sliceAngle >= 2 * Math.PI - 0.001 ? 0 : 2.5 * Math.cos(midAngle),
                    popY: sliceAngle >= 2 * Math.PI - 0.001 ? 0 : 2.5 * Math.sin(midAngle),
                  };
                });

                return (
                  <>
                    <div className="aal-donut-chart-container" style={{ position: 'relative', width: '125px', height: '125px', flexShrink: 0 }}>
                      {hoveredModule && (
                        <div
                          style={{
                            position: 'absolute',
                            top: '-24px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            backgroundColor: '#0f172a',
                            color: '#ffffff',
                            padding: '3px 8px',
                            borderRadius: '5px',
                            fontSize: '10px',
                            fontWeight: 500,
                            whiteSpace: 'nowrap',
                            zIndex: 20,
                            pointerEvents: 'none',
                            boxShadow: '0 4px 10px rgba(15, 23, 42, 0.18)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                          }}
                        >
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: hoveredModule.color, flexShrink: 0 }} />
                          <span>{hoveredModule.label}</span>
                          <span style={{ color: '#93c5fd', fontWeight: 600 }}>({hoveredModule.count} • {hoveredModule.pct}%)</span>
                          <span
                            style={{
                              position: 'absolute',
                              bottom: '-4px',
                              left: '50%',
                              transform: 'translateX(-50%)',
                              width: 0,
                              height: 0,
                              borderLeft: '4px solid transparent',
                              borderRight: '4px solid transparent',
                              borderTop: '4px solid #0f172a',
                            }}
                          />
                        </div>
                      )}
                      <svg width="125" height="125" viewBox="0 0 120 120">
                        {totalLogsCount === 0 ? (
                          <circle cx="60" cy="60" r="52" fill="#e2e8f0" />
                        ) : (
                          slices.map((slice) => {
                            const isHovered = hoveredModule?.label === slice.label;
                            const isDimmed = hoveredModule !== null && !isHovered;
                            return (
                              <g
                                key={slice.label}
                                style={{
                                  cursor: 'pointer',
                                  transition: 'transform 0.18s ease, opacity 0.18s ease',
                                  transform: isHovered ? `translate(${slice.popX.toFixed(1)}px, ${slice.popY.toFixed(1)}px)` : 'translate(0px, 0px)',
                                }}
                                opacity={isDimmed ? 0.55 : 1}
                                onMouseEnter={() => setHoveredModule({ label: slice.label, count: slice.count, pct: slice.pct, color: slice.color })}
                                onMouseLeave={() => setHoveredModule(null)}
                              >
                                <path d={slice.pathData} fill={slice.color} stroke="#ffffff" strokeWidth="1" />
                                {slice.sliceAngle > 0.35 && slice.pctNum > 0 && (
                                  <text
                                    x={slice.labelX}
                                    y={slice.labelY}
                                    fill="#ffffff"
                                    fontSize="8"
                                    fontWeight="600"
                                    textAnchor="middle"
                                    dominantBaseline="central"
                                    style={{ pointerEvents: 'none' }}
                                  >
                                    {slice.pct}%
                                  </text>
                                )}
                              </g>
                            );
                          })
                        )}
                      </svg>
                    </div>

                    {/* Legend List */}
                    <div className="aal-donut-legend">
                      {moduleStats.map((stat) => {
                        const isHovered = hoveredModule?.label === stat.label;
                        return (
                          <div
                            className="aal-legend-item"
                            key={stat.label}
                            style={{
                              cursor: 'pointer',
                              borderRadius: '4px',
                              padding: '2px 4px',
                              backgroundColor: isHovered ? '#f1f5f9' : 'transparent',
                            }}
                            onMouseEnter={() => setHoveredModule({ label: stat.label, count: stat.count, pct: stat.pct, color: stat.color })}
                            onMouseLeave={() => setHoveredModule(null)}
                          >
                            <div className="aal-legend-left">
                              <span className="aal-legend-dot" style={{ backgroundColor: stat.color }} />
                              <span className="aal-legend-label" style={{ fontWeight: isHovered ? 600 : 400 }}>{stat.label}</span>
                            </div>
                            <span className="aal-legend-val">{stat.pct}% ({stat.count.toLocaleString()})</span>
                          </div>
                        );
                      })}
                    </div>
                  </>
                );
              })()}
            </div>
          </div>

          {/* Card 2: Logs by Action Type */}
          <div className="aal-card">
            <div className="aal-card-header">
              <div className="aal-card-title">
                <BarChart2 size={14} color="#1d4ed8" />
                <span>Logs by Action Type</span>
              </div>
            </div>

            <div className="aal-bar-chart-list">
              {actionStats.map((stat) => (
                <div className="aal-bar-item" key={stat.label}>
                  <span className="aal-bar-name">{stat.label}</span>
                  <div className="aal-bar-track">
                    <div className="aal-bar-fill" style={{ width: `${stat.pct}%`, backgroundColor: stat.color }} />
                  </div>
                  <span className="aal-bar-val">{stat.count.toLocaleString()} ({stat.pct}%)</span>
                </div>
              ))}
            </div>
          </div>

          {/* Card 3: Activity Trend */}
          <div className="aal-card">
            <div className="aal-card-header">
              <div className="aal-card-title">
                <Activity size={14} color="#1d4ed8" />
                <span>Activity Trend</span>
              </div>
            </div>

            <div className="aal-trend-chart-wrap">
              <div className="aal-trend-svg-container">
                <svg width="100%" height="100%" viewBox="0 0 320 110" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <line x1="25" y1="20" x2="310" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="25" y1="42" x2="310" y2="42" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="25" y1="64" x2="310" y2="64" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="25" y1="86" x2="310" y2="86" stroke="#f1f5f9" strokeWidth="1" />

                  {/* Y-axis labels */}
                  <text x="18" y="23" fontSize="7" fill="#94a3b8" textAnchor="end">{trendStats.yMax}</text>
                  <text x="18" y="45" fontSize="7" fill="#94a3b8" textAnchor="end">{Math.round(trendStats.yMax * 0.67)}</text>
                  <text x="18" y="67" fontSize="7" fill="#94a3b8" textAnchor="end">{Math.round(trendStats.yMax * 0.33)}</text>
                  <text x="18" y="89" fontSize="7" fill="#94a3b8" textAnchor="end">0</text>

                  {trendStats.months.length > 0 && (
                    <>
                      {/* Line 1: User Activity (teal #10b981) */}
                      <polyline
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="2"
                        points={trendStats.userPoints.map(p => p.join(',')).join(' ')}
                      />
                      {trendStats.userPoints.map(([cx, cy], i) => (
                        <circle key={`t-${i}`} cx={cx} cy={cy} r="2.5" fill="#10b981" />
                      ))}

                      {/* Line 2: System Changes (blue #3b82f6) */}
                      <polyline
                        fill="none"
                        stroke="#3b82f6"
                        strokeWidth="2"
                        points={trendStats.systemPoints.map(p => p.join(',')).join(' ')}
                      />
                      {trendStats.systemPoints.map(([cx, cy], i) => (
                        <circle key={`b-${i}`} cx={cx} cy={cy} r="2.5" fill="#3b82f6" />
                      ))}

                      {/* Line 3: Security Events (amber #f59e0b) */}
                      <polyline
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth="2"
                        points={trendStats.securityPoints.map(p => p.join(',')).join(' ')}
                      />
                      {trendStats.securityPoints.map(([cx, cy], i) => (
                        <circle key={`a-${i}`} cx={cx} cy={cy} r="2.5" fill="#f59e0b" />
                      ))}

                      {/* Line 4: Failed Actions (red #ef4444) */}
                      <polyline
                        fill="none"
                        stroke="#ef4444"
                        strokeWidth="2"
                        points={trendStats.failedPoints.map(p => p.join(',')).join(' ')}
                      />
                      {trendStats.failedPoints.map(([cx, cy], i) => (
                        <circle key={`r-${i}`} cx={cx} cy={cy} r="2.5" fill="#ef4444" />
                      ))}

                      {/* X-axis labels */}
                      {trendStats.months.map((m, i) => (
                        <text key={m.label} x={trendStats.xPositions[i]} y="102" fontSize="7" fill="#94a3b8" textAnchor="middle">
                          {m.label}
                        </text>
                      ))}
                    </>
                  )}
                </svg>
              </div>

              {/* Trend Legend */}
              <div className="aal-trend-legend">
                <div className="aal-trend-legend-item">
                  <span className="aal-trend-legend-dot" style={{ backgroundColor: '#10b981' }} />
                  <span>User Activity</span>
                </div>
                <div className="aal-trend-legend-item">
                  <span className="aal-trend-legend-dot" style={{ backgroundColor: '#3b82f6' }} />
                  <span>System Changes</span>
                </div>
                <div className="aal-trend-legend-item">
                  <span className="aal-trend-legend-dot" style={{ backgroundColor: '#f59e0b' }} />
                  <span>Security Events</span>
                </div>
                <div className="aal-trend-legend-item">
                  <span className="aal-trend-legend-dot" style={{ backgroundColor: '#ef4444' }} />
                  <span>Failed Actions</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Toast Alert */}
      {toastMessage && (
        <div className="aal-toast">
          <CheckCircle2 size={15} color="#10b981" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default AuditActivityLogs;
