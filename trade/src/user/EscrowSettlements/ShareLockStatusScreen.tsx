import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Header from '../../components/Header';
import {
  Lock,
  CheckCircle,
  Clock,
  AlertCircle,
  Search,
  ChevronDown,
  MoreVertical,
  FileText,
  ExternalLink,
  Plus,
} from 'lucide-react';
import '../../style/escrowsettlementstyle/sharelockstatusscreen.css';
import logoFull from '../../assets/images/logo-full.png';
import {
  downloadAuthenticatedTradeFile,
  fetchShareLockStatusPage,
  formatIndianNumber,
  type ShareLockStatusPageDto,
} from './escrowApi';

const tabs = ['All Locks', 'My Locks', 'As a Buyer', 'As a Seller'];

const statusBadgeClass = (status: string): string => {
  switch ((status || '').toLowerCase()) {
    case 'locked':
      return 'badge-green-light';
    case 'released':
      return 'badge-blue-light';
    case 'expiring soon':
      return 'badge-orange-light';
    default:
      return 'badge-orange-light';
  }
};

const ShareLockStatusScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const initialSelected =
    (location.state as { lockId?: string } | null)?.lockId ||
    searchParams.get('lockId') ||
    '';

  const [activeTab, setActiveTab] = useState('All Locks');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedId, setSelectedId] = useState(initialSelected);

  const [pageData, setPageData] = useState<ShareLockStatusPageDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(searchTerm), 250);
    return () => window.clearTimeout(t);
  }, [searchTerm]);

  const loadData = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchShareLockStatusPage({
        tab: activeTab,
        status: statusFilter,
        search: debouncedSearch,
        page: currentPage,
        size: 8,
        selectedId: selectedId || undefined,
      });
      setPageData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load share lock status.');
    }
  }, [activeTab, statusFilter, debouncedSearch, currentPage, selectedId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const summary = pageData?.summary;
  const rows = pageData?.locks?.content || [];
  const selected = pageData?.selectedLock;
  const totalPages = Math.max(1, pageData?.locks?.totalPages ?? 1);
  const totalElements = pageData?.locks?.totalElements ?? 0;

  return (
    <div className="sls-page">
      <Header />
      <div className="sls-content">
        {/* Top Actions & Page Title */}
        <div className="sls-top-row">
          <div className="sls-header" style={{ marginBottom: 0 }}>
            <h1>Share Lock Status</h1>
            <p>Track the status of shares locked for your trades in real-time.</p>
          </div>
          <div className="sls-top-actions">
            <button className="sls-btn-primary" onClick={() => navigate('/trade')}>
              <Plus size={16} /> New Trade
            </button>
          </div>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#b91c1c',
              borderRadius: '10px',
              padding: '10px 14px',
              marginBottom: '12px',
              fontSize: '13px',
            }}
          >
            {error}
          </div>
        )}

        {/* Stats Cards */}
        <div className="sls-stats-grid">
          <div className="sls-stat-card" onClick={() => setStatusFilter('ALL')} style={{ cursor: 'pointer' }}>
            <div className="sls-stat-icon-wrapper bg-blue-light">
              <Lock size={20} color="#0052ff" />
            </div>
            <div className="sls-stat-info">
              <h3>{summary?.totalRequests ?? 0}</h3>
              <p>Total Lock Requests</p>
              <span className="sls-stat-sub">All time</span>
            </div>
          </div>
          <div className="sls-stat-card" onClick={() => setStatusFilter('Locked')} style={{ cursor: 'pointer' }}>
            <div className="sls-stat-icon-wrapper bg-green-light">
              <Lock size={20} color="#10b981" />
            </div>
            <div className="sls-stat-info">
              <h3>{summary?.activeLocks ?? 0}</h3>
              <p>Active Locks</p>
              <span className="sls-stat-sub">{summary ? `${summary.activeLocksPct}%` : '0%'}</span>
            </div>
          </div>
          <div className="sls-stat-card" onClick={() => setStatusFilter('Released')} style={{ cursor: 'pointer' }}>
            <div className="sls-stat-icon-wrapper bg-blue-fill-light">
              <CheckCircle size={20} color="#0052ff" fill="#e0e7ff" />
            </div>
            <div className="sls-stat-info">
              <h3>{summary?.released ?? 0}</h3>
              <p>Released</p>
              <span className="sls-stat-sub">{summary ? `${summary.releasedPct}%` : '0%'}</span>
            </div>
          </div>
          <div className="sls-stat-card" onClick={() => setStatusFilter('Expiring Soon')} style={{ cursor: 'pointer' }}>
            <div className="sls-stat-icon-wrapper bg-orange-light">
              <Clock size={20} color="#f59e0b" />
            </div>
            <div className="sls-stat-info">
              <h3>{summary?.expiringSoon ?? 0}</h3>
              <p>Expiring Soon</p>
              <span className="sls-stat-sub">{summary ? `${summary.expiringSoonPct}%` : '0%'}</span>
            </div>
          </div>
          <div className="sls-stat-card" onClick={() => setStatusFilter('Failed')} style={{ cursor: 'pointer' }}>
            <div className="sls-stat-icon-wrapper bg-red-light">
              <AlertCircle size={20} color="#ef4444" />
            </div>
            <div className="sls-stat-info">
              <h3>{summary?.failed ?? 0}</h3>
              <p>Failed</p>
              <span className="sls-stat-sub">{summary ? `${summary.failedPct}%` : '0%'}</span>
            </div>
          </div>
        </div>

        {/* Toolbar - Full Width */}
        <div
          className="sls-toolbar-container"
          style={{
            backgroundColor: 'white',
            padding: '16px',
            borderRadius: '12px',
            marginBottom: '16px',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
          }}
        >
          <div className="sls-tabs">
            {tabs.map((tab) => (
              <button
                key={tab}
                className={`sls-tab ${activeTab === tab ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(tab);
                  setCurrentPage(1);
                }}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="sls-filters">
            <div className="sls-date-picker" onClick={() => setStatusFilter('ALL')} style={{ cursor: 'pointer' }}>
              <Clock size={14} color="#64748b" /> All Dates <ChevronDown size={14} color="#64748b" />
            </div>
            <div className="sls-status-filter">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                style={{ border: 'none', background: 'transparent', outline: 'none', color: 'inherit', fontWeight: 500 }}
              >
                <option value="ALL">Status: All</option>
                <option value="Locked">Locked</option>
                <option value="Released">Released</option>
                <option value="Expiring Soon">Expiring Soon</option>
              </select>
            </div>
            <div className="sls-search">
              <Search size={14} color="#64748b" />
              <input
                type="text"
                placeholder="Search by Trade ID, Company, ISIN..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
          </div>
        </div>

        {/* Main Content Area (Grid) */}
        <div className="sls-main-grid">
          {/* Left Column */}
          <div className="sls-left-col">
            <div className="sls-table-container">
              <table className="sls-table">
                <thead>
                  <tr>
                    <th>Lock ID</th>
                    <th>Trade ID</th>
                    <th>Company</th>
                    <th>ISIN</th>
                    <th>Quantity</th>
                    <th>Lock Date</th>
                    <th>Unlock Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: '28px', color: '#64748b' }}>
                        No share lock requests match the filters.
                      </td>
                    </tr>
                  ) : (
                    rows.map((row) => {
                      const lockParts = (row.lockDate || '').split('\n');
                      const isAtirath = row.companyName.toLowerCase().includes('atirath');
                      return (
                        <tr
                          key={row.lockId}
                          onClick={() => setSelectedId(row.lockId)}
                          style={{
                            cursor: 'pointer',
                            backgroundColor:
                              selected?.lockId === row.lockId ? '#f0f7ff' : undefined,
                          }}
                        >
                          <td className="text-blue">{row.lockId}</td>
                          <td className="text-blue">{row.tradeId}</td>
                          <td>
                            <div className="sls-company-cell">
                              {isAtirath ? (
                                <img src={logoFull} alt="logo" />
                              ) : (
                                <div className="placeholder-logo green"></div>
                              )}
                              <div>{row.companyName}</div>
                            </div>
                          </td>
                          <td>{row.isin}</td>
                          <td>{formatIndianNumber(row.quantity)}</td>
                          <td>
                            {lockParts[0]}
                            {lockParts[1] && (
                              <>
                                <br />
                                <span className="sub-text">{lockParts[1]}</span>
                              </>
                            )}
                          </td>
                          <td>{row.unlockDate}</td>
                          <td>
                            <span className={statusBadgeClass(row.status)}>{row.status}</span>
                          </td>
                          <td className="actions-cell">
                            <button
                              className="btn-view"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedId(row.lockId);
                              }}
                            >
                              View
                            </button>
                            <button
                              className="btn-more"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate('/sharetransfer-status');
                              }}
                              title="Share Transfer Status"
                            >
                              <MoreVertical size={14} />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
              <div className="sls-pagination">
                <span>
                  {totalElements > 0
                    ? `Showing 1 - ${rows.length} of ${totalElements} lock requests`
                    : 'Showing 0 lock requests'}
                </span>
                <div className="sls-page-controls">
                  <button
                    className={`sls-page-btn ${currentPage <= 1 ? 'disabled' : ''}`}
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  >
                    &lt;
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      className={`sls-page-btn ${currentPage === p ? 'active' : ''}`}
                      onClick={() => setCurrentPage(p)}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    className={`sls-page-btn ${currentPage >= totalPages ? 'disabled' : ''}`}
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  >
                    &gt;
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (Details) */}
          <div className="sls-details-sidebar">
            <div className="sls-sidebar-card">
              <div className="sls-sidebar-header">
                <Lock size={16} color="white" fill="#0052ff" />
                <h3>Share Lock Summary</h3>
              </div>
              <div className="sls-summary-list">
                <div className="sls-sl-row">
                  <span className="sls-sl-label">Lock ID</span>
                  <span className="sls-sl-val text-blue">{selected?.lockId || '-'}</span>
                </div>
                <div className="sls-sl-row">
                  <span className="sls-sl-label">Trade ID</span>
                  <span className="sls-sl-val text-blue">{selected?.tradeId || '-'}</span>
                </div>
                <div className="sls-sl-row">
                  <span className="sls-sl-label">Company</span>
                  <span className="sls-sl-val flex-val">
                    <img src={logoFull} alt="logo" style={{ height: 12 }} />{' '}
                    {selected?.companyName || '-'}
                  </span>
                </div>
                <div className="sls-sl-row">
                  <span className="sls-sl-label">ISIN</span>
                  <span className="sls-sl-val">{selected?.isin || '-'}</span>
                </div>
                <div className="sls-sl-row">
                  <span className="sls-sl-label">Quantity (Shares)</span>
                  <span className="sls-sl-val">
                    {selected?.quantity !== undefined ? formatIndianNumber(selected.quantity) : '-'}
                  </span>
                </div>
                <div className="sls-sl-row">
                  <span className="sls-sl-label">Lock Date & Time</span>
                  <span className="sls-sl-val">{selected?.lockDateTime || '-'}</span>
                </div>
                <div className="sls-sl-row">
                  <span className="sls-sl-label">Unlock Condition</span>
                  <span className="sls-sl-val text-blue">{selected?.unlockCondition || '-'}</span>
                </div>
                <div className="sls-sl-row">
                  <span className="sls-sl-label">Status</span>
                  <span className={`sls-sl-val ${statusBadgeClass(selected?.status || '')}`}>
                    {selected?.status || '-'}
                  </span>
                </div>
              </div>
            </div>

            {/* Progress */}
            <div className="sls-sidebar-card">
              <div className="sls-sidebar-header bg-white border-bottom">
                <Clock size={16} color="white" fill="#0052ff" />
                <h3>Lock Progress</h3>
              </div>
              <div className="sls-progress-container">
                <div className="sls-stepper-track">
                  <div className="sls-st-line"></div>
                  <div
                    className="sls-st-line-progress"
                    style={{
                      width: `${Math.max(
                        20,
                        (((selected?.lockProgress || []).filter((p) => p.status === 'COMPLETED').length || 1) /
                          Math.max(1, selected?.lockProgress?.length || 4)) *
                          100
                      )}%`,
                    }}
                  ></div>
                  <div className="sls-st-dots">
                    {(selected?.lockProgress || []).map((st, i) => (
                      <div
                        key={i}
                        className={`sls-st-dot ${
                          st.status === 'COMPLETED' || st.status === 'IN_PROGRESS' ? 'active' : 'pending'
                        }`}
                      ></div>
                    ))}
                  </div>
                </div>
                <div className="sls-stepper-labels">
                  {(selected?.lockProgress || []).map((st, i) => (
                    <div className="sls-st-label-item" key={i}>
                      <h4
                        className={
                          st.status === 'IN_PROGRESS'
                            ? 'active-blue'
                            : st.status === 'PENDING'
                            ? 'pending'
                            : ''
                        }
                      >
                        {st.title}
                      </h4>
                      <p>{st.timestamp || st.status}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="sls-sidebar-card">
              <div className="sls-sidebar-header bg-white">
                <Clock size={16} color="white" fill="#0052ff" />
                <h3>Recent Activity</h3>
              </div>
              <div className="sls-activity-list">
                {(selected?.recentActivity || []).map((act, idx) => (
                  <div
                    key={idx}
                    className={`sls-al-item ${act.dotColor === 'gray' ? 'pending' : ''}`}
                  >
                    {idx < (selected?.recentActivity?.length || 0) - 1 && (
                      <div className="sls-al-line"></div>
                    )}
                    <div className={`sls-al-dot ${act.dotColor || 'blue'}`}></div>
                    <div className="sls-al-content">
                      <div className="sls-al-time">{act.timestamp || '-'}</div>
                      <div className="sls-al-desc">{act.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="sls-actions-row">
              <button
                className="sls-btn-action"
                onClick={() =>
                  downloadAuthenticatedTradeFile(
                    `/api/v1/escrow/ESC250918001/documents/shareholding-proof`,
                    `share-lock-certificate_${selected?.lockId || 'LOCK'}.pdf`
                  ).catch((err) => setError(err instanceof Error ? err.message : 'Download failed.'))
                }
              >
                <FileText size={14} color="#0052ff" /> View Documents
              </button>
              <button
                className="sls-btn-action"
                onClick={() => navigate('/sharetransfer-status')}
              >
                <ExternalLink size={14} color="#0052ff" /> Track in CDSL/NSDL
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShareLockStatusScreen;
