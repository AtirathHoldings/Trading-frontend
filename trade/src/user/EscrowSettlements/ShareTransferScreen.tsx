import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Header from '../../components/Header';
import {
  CheckCircle,
  Clock,
  AlertCircle,
  Search,
  ChevronDown,
  MoreVertical,
  FileText,
  Plus,
  RefreshCw,
  Hourglass,
  Lock,
} from 'lucide-react';
import '../../style/escrowsettlementstyle/sharetransferscreen.css';
import logoFull from '../../assets/images/logo-full.png';
import {
  downloadAuthenticatedTradeFile,
  fetchShareTransferStatusPage,
  formatIndianNumber,
  rememberSettlementId,
  type ShareTransferStatusPageDto,
} from './escrowApi';

const tabs = ['All Transfers', 'My Transfers', 'As a Buyer', 'As a Seller'];

const transferBadgeClass = (status: string): string => {
  switch ((status || '').toLowerCase()) {
    case 'completed':
      return 'badge-green-light';
    case 'in progress':
      return 'badge-blue-light';
    case 'pending':
      return 'badge-orange-light';
    default:
      return 'badge-orange-light';
  }
};

const ShareTransferScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const initialSelected =
    (location.state as { transferId?: string } | null)?.transferId ||
    searchParams.get('transferId') ||
    '';

  const [activeTab, setActiveTab] = useState('All Transfers');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedId, setSelectedId] = useState(initialSelected);

  const [pageData, setPageData] = useState<ShareTransferStatusPageDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(searchTerm), 250);
    return () => window.clearTimeout(t);
  }, [searchTerm]);

  const loadData = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchShareTransferStatusPage({
        tab: activeTab,
        status: statusFilter,
        search: debouncedSearch,
        page: currentPage,
        size: 8,
        selectedId: selectedId || undefined,
      });
      setPageData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load share transfers.');
    }
  }, [activeTab, statusFilter, debouncedSearch, currentPage, selectedId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const summary = pageData?.summary;
  const rows = pageData?.transfers?.content || [];
  const selected = pageData?.selectedTransfer;
  const totalPages = Math.max(1, pageData?.transfers?.totalPages ?? 1);
  const totalElements = pageData?.transfers?.totalElements ?? 0;

  const handleDownloadTransferDoc = (docType: string) => {
    const setId = selected?.settlementRef || 'SET250918001';
    downloadAuthenticatedTradeFile(
      `/api/v1/escrow/settlement/${encodeURIComponent(setId)}/documents/${docType}`,
      `${docType}_${setId}.pdf`
    ).catch((err) => setError(err instanceof Error ? err.message : 'Failed to download document.'));
  };

  return (
    <div className="sts-page">
      <Header />
      <div className="sts-content">
        {/* Top Actions & Page Title */}
        <div className="sts-top-row">
          <div className="sts-header" style={{ marginBottom: 0 }}>
            <h1>Share Transfer</h1>
            <p>Track the status of share transfers for your trades in real-time.</p>
          </div>
          <div className="sts-top-actions">
            <button
              className="sts-btn-primary"
              onClick={() => navigate('/escrow/share-transfer')}
            >
              <Plus size={16} /> Initiate Share Transfer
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
        <div className="sts-stats-grid">
          <div className="sts-stat-card" onClick={() => setStatusFilter('ALL')} style={{ cursor: 'pointer' }}>
            <div className="sts-stat-icon-wrapper bg-blue-light">
              <RefreshCw size={20} color="#0052ff" />
            </div>
            <div className="sts-stat-info">
              <h3>{summary?.totalTransfers ?? 0}</h3>
              <p>Total Transfers</p>
              <span className="sts-stat-sub">All time</span>
            </div>
          </div>
          <div className="sts-stat-card" onClick={() => setStatusFilter('Completed')} style={{ cursor: 'pointer' }}>
            <div className="sts-stat-icon-wrapper bg-green-light">
              <CheckCircle size={20} color="#10b981" />
            </div>
            <div className="sts-stat-info">
              <h3>{summary?.completed ?? 0}</h3>
              <p>Completed</p>
              <span className="sts-stat-sub">{summary ? `${summary.completedPct}%` : '0%'}</span>
            </div>
          </div>
          <div className="sts-stat-card" onClick={() => setStatusFilter('In Progress')} style={{ cursor: 'pointer' }}>
            <div className="sts-stat-icon-wrapper bg-blue-fill-light">
              <Clock size={20} color="#0052ff" />
            </div>
            <div className="sts-stat-info">
              <h3>{summary?.inProgress ?? 0}</h3>
              <p>In Progress</p>
              <span className="sts-stat-sub">{summary ? `${summary.inProgressPct}%` : '0%'}</span>
            </div>
          </div>
          <div className="sts-stat-card" onClick={() => setStatusFilter('Pending')} style={{ cursor: 'pointer' }}>
            <div className="sts-stat-icon-wrapper bg-orange-light">
              <Hourglass size={20} color="#f59e0b" />
            </div>
            <div className="sts-stat-info">
              <h3>{summary?.pending ?? 0}</h3>
              <p>Pending</p>
              <span className="sts-stat-sub">{summary ? `${summary.pendingPct}%` : '0%'}</span>
            </div>
          </div>
          <div className="sts-stat-card" onClick={() => setStatusFilter('Failed')} style={{ cursor: 'pointer' }}>
            <div className="sts-stat-icon-wrapper bg-red-light">
              <AlertCircle size={20} color="#ef4444" />
            </div>
            <div className="sts-stat-info">
              <h3>{summary?.failed ?? 0}</h3>
              <p>Failed</p>
              <span className="sts-stat-sub">{summary ? `${summary.failedPct}%` : '0%'}</span>
            </div>
          </div>
        </div>

        {/* Toolbar - Full Width */}
        <div
          className="sts-toolbar-container"
          style={{
            backgroundColor: 'white',
            padding: '16px',
            borderRadius: '12px',
            marginBottom: '16px',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
          }}
        >
          <div className="sts-tabs">
            {tabs.map((tab) => (
              <button
                key={tab}
                className={`sts-tab ${activeTab === tab ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(tab);
                  setCurrentPage(1);
                }}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="sts-filters">
            <div className="sts-date-picker" onClick={() => setStatusFilter('ALL')} style={{ cursor: 'pointer' }}>
              <Clock size={14} color="#64748b" /> All Dates <ChevronDown size={14} color="#64748b" />
            </div>
            <div className="sts-status-filter">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                style={{ border: 'none', background: 'transparent', outline: 'none', color: 'inherit', fontWeight: 500 }}
              >
                <option value="ALL">Status: All</option>
                <option value="Completed">Completed</option>
                <option value="In Progress">In Progress</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
            <div className="sts-search">
              <Search size={14} color="#64748b" />
              <input
                type="text"
                placeholder="Search by Transfer ID, Trade ID, Company..."
                style={{ width: 250 }}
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
        <div className="sts-main-grid">
          {/* Left Column */}
          <div className="sts-left-col">
            <div className="sts-table-container">
              <table className="sts-table">
                <thead>
                  <tr>
                    <th>Transfer ID</th>
                    <th>Trade ID</th>
                    <th>Company</th>
                    <th>From (Seller)</th>
                    <th>To (Buyer)</th>
                    <th>Quantity</th>
                    <th>Transfer Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: '28px', color: '#64748b' }}>
                        No share transfers match your filter criteria.
                      </td>
                    </tr>
                  ) : (
                    rows.map((row) => {
                      const dtParts = (row.transferDate || '').split('\n');
                      const isAtirath = row.companyName.toLowerCase().includes('atirath');
                      return (
                        <tr
                          key={row.transferId}
                          onClick={() => setSelectedId(row.transferId)}
                          style={{
                            cursor: 'pointer',
                            backgroundColor:
                              selected?.transferId === row.transferId ? '#f0f7ff' : undefined,
                          }}
                        >
                          <td className="text-blue">{row.transferId}</td>
                          <td className="text-blue">{row.tradeId}</td>
                          <td>
                            <div className="sts-company-cell">
                              {isAtirath ? (
                                <img src={logoFull} alt="logo" />
                              ) : (
                                <div className="placeholder-logo green"></div>
                              )}
                              <div>{row.companyName}</div>
                            </div>
                          </td>
                          <td>{row.fromSeller}</td>
                          <td>{row.toBuyer}</td>
                          <td>{formatIndianNumber(row.quantity)}</td>
                          <td>
                            {dtParts[0]}
                            {dtParts[1] && (
                              <>
                                <br />
                                <span className="sub-text">{dtParts[1]}</span>
                              </>
                            )}
                          </td>
                          <td>
                            <span className={transferBadgeClass(row.status)}>{row.status}</span>
                          </td>
                          <td className="actions-cell">
                            <button
                              className="btn-view"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedId(row.transferId);
                              }}
                            >
                              View
                            </button>
                            <button
                              className="btn-more"
                              onClick={(e) => {
                                e.stopPropagation();
                                rememberSettlementId(selected?.settlementRef || 'SET250918001');
                                navigate('/settlement-confirmation');
                              }}
                              title="Settlement Confirmation"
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
              <div className="sts-pagination">
                <span>
                  {totalElements > 0
                    ? `Showing 1 - ${rows.length} of ${totalElements} transfers`
                    : 'Showing 0 transfers'}
                </span>
                <div className="sts-page-controls">
                  <button
                    className={`sts-page-btn ${currentPage <= 1 ? 'disabled' : ''}`}
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  >
                    &lt;
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      className={`sts-page-btn ${currentPage === p ? 'active' : ''}`}
                      onClick={() => setCurrentPage(p)}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    className={`sts-page-btn ${currentPage >= totalPages ? 'disabled' : ''}`}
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
          <div className="sts-details-sidebar">
            <div className="sts-sidebar-card">
              <div className="sts-sidebar-header bg-white" style={{ justifyContent: 'space-between', paddingBottom: '0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Lock size={16} color="white" fill="#0052ff" />
                  <h3 style={{ fontSize: '15px', color: '#000b8a' }}>Share Transfer Details</h3>
                </div>
                <span className={transferBadgeClass(selected?.status || 'Completed')}>
                  {selected?.status || '-'}
                </span>
              </div>
              <div className="sts-summary-list">
                <div className="sts-sl-row">
                  <span className="sts-sl-label">Transfer ID</span>
                  <span className="sts-sl-val text-blue">{selected?.transferId || '-'}</span>
                </div>
                <div className="sts-sl-row">
                  <span className="sts-sl-label">Trade ID</span>
                  <span className="sts-sl-val text-blue">{selected?.tradeId || '-'}</span>
                </div>
                <div className="sts-sl-row">
                  <span className="sts-sl-label">Company</span>
                  <span className="sts-sl-val flex-val">
                    <img src={logoFull} alt="logo" style={{ height: 12 }} />{' '}
                    {selected?.companyName || '-'}
                  </span>
                </div>
                <div className="sts-sl-row">
                  <span className="sts-sl-label">From (Seller)</span>
                  <span className="sts-sl-val">{selected?.fromSeller || '-'}</span>
                </div>
                <div className="sts-sl-row">
                  <span className="sts-sl-label">To (Buyer)</span>
                  <span className="sts-sl-val">{selected?.toBuyer || '-'}</span>
                </div>
                <div className="sts-sl-row">
                  <span className="sts-sl-label">ISIN</span>
                  <span className="sts-sl-val">{selected?.isin || '-'}</span>
                </div>
                <div className="sts-sl-row">
                  <span className="sts-sl-label">Quantity (Shares)</span>
                  <span className="sts-sl-val">
                    {selected?.quantity !== undefined ? formatIndianNumber(selected.quantity) : '-'}
                  </span>
                </div>
                <div className="sts-sl-row">
                  <span className="sts-sl-label">Transfer Date & Time</span>
                  <span className="sts-sl-val">{selected?.transferDateTime || '-'}</span>
                </div>
                <div className="sts-sl-row">
                  <span className="sts-sl-label">Settlement Ref.</span>
                  <span className="sts-sl-val">{selected?.settlementRef || '-'}</span>
                </div>
                <div className="sts-sl-row">
                  <span className="sts-sl-label">Status</span>
                  <span className={`sts-sl-val ${transferBadgeClass(selected?.status || '')}`}>
                    {selected?.status || '-'}
                  </span>
                </div>
              </div>
            </div>

            {/* Progress */}
            <div className="sts-sidebar-card">
              <div className="sts-sidebar-header bg-white">
                <CheckCircle size={16} color="white" fill="#0052ff" />
                <h3 style={{ fontSize: '15px', color: '#000b8a' }}>Transfer Progress</h3>
              </div>
              <div className="sts-activity-list" style={{ paddingTop: '0' }}>
                {(selected?.transferProgress || []).map((st, idx, arr) => (
                  <div className="sts-al-item" key={idx}>
                    {idx < arr.length - 1 && <div className="sts-al-line green-line"></div>}
                    <div className="sts-al-dot-icon">
                      <CheckCircle size={20} color="white" fill={st.completed ? '#10b981' : '#94a3b8'} />
                    </div>
                    <div className="sts-al-content" style={{ width: '100%' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div className="sts-al-desc" style={{ fontWeight: 600, color: '#000b8a' }}>
                          {st.title}
                        </div>
                        <div className="sts-al-time" style={{ margin: 0 }}>
                          {st.timestamp || '-'}
                        </div>
                      </div>
                      <div className="sts-al-time" style={{ marginTop: '4px' }}>
                        {st.description}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Documents */}
            <div className="sts-sidebar-card">
              <div className="sts-sidebar-header bg-white" style={{ justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: '4px',
                      backgroundColor: '#0052ff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <FileText size={12} color="white" />
                  </div>
                  <h3 style={{ fontSize: '15px', color: '#000b8a' }}>Documents</h3>
                </div>
                <span
                  className="text-blue"
                  style={{ fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                  onClick={() => {
                    rememberSettlementId(selected?.settlementRef || 'SET250918001');
                    navigate('/settlement-confirmation');
                  }}
                >
                  View All
                </span>
              </div>
              <div style={{ padding: '0 16px 16px 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    className="sts-btn-action"
                    onClick={() => handleDownloadTransferDoc('share-transfer-proof')}
                    style={{
                      flex: '1',
                      padding: '8px 4px',
                      fontSize: '11px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      justifyContent: 'center',
                      color: '#0052ff',
                      border: '1px solid #bfdbfe',
                    }}
                  >
                    <FileText size={12} color="#0052ff" style={{ flexShrink: 0 }} />
                    <span>Transfer Instruction</span>
                  </button>
                  <button
                    className="sts-btn-action"
                    onClick={() => handleDownloadTransferDoc('settlement-letter')}
                    style={{
                      flex: '1',
                      padding: '8px 4px',
                      fontSize: '11px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      justifyContent: 'center',
                      color: '#0052ff',
                      border: '1px solid #bfdbfe',
                    }}
                  >
                    <FileText size={12} color="#0052ff" style={{ flexShrink: 0 }} />
                    <span>Transfer Receipt</span>
                  </button>
                </div>
                <button
                  className="sts-btn-action"
                  onClick={() => {
                    rememberSettlementId(selected?.settlementRef || 'SET250918001');
                    navigate('/settlement-confirmation');
                  }}
                  style={{
                    width: '100%',
                    padding: '8px 4px',
                    fontSize: '11px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    justifyContent: 'center',
                    color: '#0052ff',
                    border: '1px solid #bfdbfe',
                  }}
                >
                  <FileText size={12} color="#0052ff" style={{ flexShrink: 0 }} />
                  <span>CDSL Acknowledgement</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShareTransferScreen;
