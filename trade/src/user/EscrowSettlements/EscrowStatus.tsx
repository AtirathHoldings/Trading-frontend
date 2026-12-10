import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Header from '../../components/Header';
import {
  ChevronRight,
  Plus,
  Search,
  FileText,
  Check,
  Database,
  CheckCircle2,
  Clock,
  Hourglass,
  AlertCircle,
  XCircle,
  Download,
  BarChart2,
  Calendar,
} from 'lucide-react';
import '../../style/escrowsettlementstyle/EscrowStatus.css';
import companyLogo from '../../assets/images/logo-icon.png';
import {
  downloadAuthenticatedTradeFile,
  type EscrowStatusPageDto,
  fetchEscrowStatusPage,
  formatIndianNumber,
  formatInrCurrency,
  rememberEscrowId,
} from './escrowApi';

const tabs = ['All Escrows', 'My Escrows', 'As a Buyer', 'As a Seller'];

const EscrowStatus: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const initialEscrowId =
    (location.state as { escrowId?: string } | null)?.escrowId ||
    searchParams.get('escrowId') ||
    '';

  const [activeTab, setActiveTab] = useState('All Escrows');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Status');
  const [dateFilter, setDateFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string>(initialEscrowId);

  const [pageData, setPageData] = useState<EscrowStatusPageDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(searchTerm), 250);
    return () => window.clearTimeout(t);
  }, [searchTerm]);

  const loadStatusPage = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchEscrowStatusPage({
        tab: activeTab,
        status:
          statusFilter !== 'Status' && statusFilter !== 'All Statuses' ? statusFilter : undefined,
        search: debouncedSearch,
        page: currentPage,
        size: 8,
        selectedId: selectedId || undefined,
      });
      setPageData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load escrow status.');
    }
  }, [activeTab, statusFilter, debouncedSearch, currentPage, selectedId]);

  useEffect(() => {
    loadStatusPage();
  }, [loadStatusPage]);

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'completed';
      case 'In Progress':
        return 'progress';
      case 'Pending':
        return 'pending';
      case 'Failed':
        return 'failed';
      case 'Cancelled':
        return 'cancelled';
      default:
        return '';
    }
  };

  const getTypeClass = (type: string) => (type === 'Buy' ? 'buy' : 'sell');

  const rawRows = pageData?.escrows?.content || [];
  const rows = dateFilter
    ? rawRows.filter((item) => {
        const monthMap: Record<string, string> = {
          Jan: '01',
          Feb: '02',
          Mar: '03',
          Apr: '04',
          May: '05',
          Jun: '06',
          Jul: '07',
          Aug: '08',
          Sep: '09',
          Oct: '10',
          Nov: '11',
          Dec: '12',
        };
        const parts = item.updatedOn.split(',')[0].trim().split(/\s+/);
        if (parts.length !== 3) return true;
        const itemDateStr = `${parts[2]}-${monthMap[parts[1]] || '01'}-${parts[0].padStart(2, '0')}`;
        return itemDateStr === dateFilter;
      })
    : rawRows;

  const summary = pageData?.summary;
  const selected = pageData?.selectedEscrow;
  const targetEscrowId = selected?.escrowId || selectedId || '';
  const totalPages = Math.max(1, pageData?.escrows?.totalPages ?? 1);
  const totalElements = pageData?.escrows?.totalElements ?? 0;

  return (
    <div className="escrow-status-container">
      <Header />

      <div className="es-content">
        <div className="es-page-header">
          <div>
            <h1 className="es-title">Escrow Status</h1>
            <p className="es-subtitle">Track the status of all your escrow transactions in real-time.</p>
          </div>
          <button className="es-btn-primary" onClick={() => navigate('/trade')}>
            <Plus size={16} /> New Trade
          </button>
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

        {/* KPIs */}
        <div className="es-kpi-grid">
          <div className="es-kpi-card" onClick={() => setStatusFilter('All Statuses')} style={{ cursor: 'pointer' }}>
            <div className="es-kpi-icon blue">
              <Database size={24} />
            </div>
            <div className="es-kpi-info">
              <span className="es-kpi-value">{summary?.totalEscrows ?? 0}</span>
              <span className="es-kpi-label">Total Escrows</span>
              <span className="es-kpi-sub">All time</span>
            </div>
          </div>
          <div className="es-kpi-card" onClick={() => setStatusFilter('Completed')} style={{ cursor: 'pointer' }}>
            <div className="es-kpi-icon green">
              <CheckCircle2 size={24} />
            </div>
            <div className="es-kpi-info">
              <span className="es-kpi-value">{summary?.completed ?? 0}</span>
              <span className="es-kpi-label">Completed</span>
              <span className="es-kpi-sub">{summary ? `${summary.completedPct}%` : '0%'}</span>
            </div>
          </div>
          <div className="es-kpi-card" onClick={() => setStatusFilter('In Progress')} style={{ cursor: 'pointer' }}>
            <div className="es-kpi-icon blue">
              <Clock size={24} />
            </div>
            <div className="es-kpi-info">
              <span className="es-kpi-value">{summary?.inProgress ?? 0}</span>
              <span className="es-kpi-label">In Progress</span>
              <span className="es-kpi-sub">{summary ? `${summary.inProgressPct}%` : '0%'}</span>
            </div>
          </div>
          <div className="es-kpi-card" onClick={() => setStatusFilter('Pending')} style={{ cursor: 'pointer' }}>
            <div className="es-kpi-icon yellow">
              <Hourglass size={24} />
            </div>
            <div className="es-kpi-info">
              <span className="es-kpi-value">{summary?.pending ?? 0}</span>
              <span className="es-kpi-label">Pending</span>
              <span className="es-kpi-sub">{summary ? `${summary.pendingPct}%` : '0%'}</span>
            </div>
          </div>
          <div className="es-kpi-card" onClick={() => setStatusFilter('Failed')} style={{ cursor: 'pointer' }}>
            <div className="es-kpi-icon red">
              <AlertCircle size={24} />
            </div>
            <div className="es-kpi-info">
              <span className="es-kpi-value">{summary?.failed ?? 0}</span>
              <span className="es-kpi-label">Failed</span>
              <span className="es-kpi-sub">{summary ? `${summary.failedPct}%` : '0%'}</span>
            </div>
          </div>
          <div className="es-kpi-card" onClick={() => setStatusFilter('Cancelled')} style={{ cursor: 'pointer' }}>
            <div className="es-kpi-icon grey">
              <XCircle size={24} />
            </div>
            <div className="es-kpi-info">
              <span className="es-kpi-value">{summary?.cancelled ?? 0}</span>
              <span className="es-kpi-label">Cancelled</span>
              <span className="es-kpi-sub">{summary ? `${summary.cancelledPct}%` : '0%'}</span>
            </div>
          </div>
        </div>

        <div className="es-table-header">
          <div className="es-tabs">
            {tabs.map((tab) => (
              <div
                key={tab}
                className={`es-tab ${activeTab === tab ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(tab);
                  setCurrentPage(1);
                }}
              >
                {tab}
              </div>
            ))}
          </div>
          <div className="es-filters">
            <div className="es-filter-input blue-border">
              <Calendar size={14} className="blue-icon" />
              <input
                type="date"
                className="blue-text"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                }}
              />
            </div>
            <div className="es-filter-input">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="Status">Status</option>
                <option value="All Statuses">All Statuses</option>
                <option value="Completed">Completed</option>
                <option value="In Progress">In Progress</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
            <div className="es-filter-input search-input">
              <Search size={14} className="blue-icon" />
              <input
                type="text"
                placeholder="Search by Trade ID, Escrow ID, Company..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
          </div>
        </div>

        <div className="es-main-grid">
          {/* Left Col - Table */}
          <div className="es-table-container">
            <div style={{ overflowX: 'auto' }}>
              <table className="es-table">
                <thead>
                  <tr>
                    <th>Escrow ID</th>
                    <th>Trade ID</th>
                    <th>Company</th>
                    <th>Type</th>
                    <th>Quantity</th>
                    <th>Amount (₹)</th>
                    <th>Status</th>
                    <th>Updated On</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: '28px', color: '#64748b' }}>
                        No escrow records match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    rows.map((row) => {
                      const dtParts = (row.updatedOn || '').split(',');
                      return (
                        <tr
                          key={row.escrowId}
                          onClick={() => setSelectedId(row.escrowId)}
                          style={{
                            cursor: 'pointer',
                            backgroundColor:
                              selected?.escrowId === row.escrowId ? '#f0f7ff' : undefined,
                          }}
                        >
                          <td className="es-table-id">{row.escrowId}</td>
                          <td style={{ color: '#64748b' }}>{row.tradeId}</td>
                          <td>
                            <div className="es-table-company">
                              <img src={companyLogo} alt="Logo" />
                              {row.companyName}
                            </div>
                          </td>
                          <td>
                            <span className={`es-type-badge ${getTypeClass(row.type)}`}>{row.type}</span>
                          </td>
                          <td>{formatIndianNumber(row.quantity)}</td>
                          <td>{formatIndianNumber(Math.round(row.amount))}</td>
                          <td>
                            <span className={`es-status-badge ${getStatusClass(row.status)}`}>
                              {row.status}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                              <span>{dtParts[0] || row.updatedOn}</span>
                              {dtParts[1] && (
                                <span style={{ color: '#64748b', fontSize: '11px' }}>
                                  {dtParts[1]}
                                </span>
                              )}
                            </div>
                          </td>
                          <td>
                            <div className="es-action-cell">
                              <button
                                className="es-view-btn"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const no = rememberEscrowId(row.escrowId);
                                  navigate('/escrow/status/view', { state: { escrowId: no } });
                                }}
                              >
                                View
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="es-pagination">
              <span>
                {totalElements > 0
                  ? `Showing 1 - ${rows.length} of ${totalElements} escrows`
                  : 'Showing 0 escrows'}
              </span>
              <div className="es-page-controls">
                <button
                  className="es-page-btn"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronRight size={14} style={{ transform: 'rotate(180deg)' }} />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    className={`es-page-btn ${currentPage === p ? 'active' : ''}`}
                    onClick={() => setCurrentPage(p)}
                  >
                    {p}
                  </button>
                ))}
                <button
                  className="es-page-btn"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Right Col - Details & Progress */}
          <div className="es-right-col">
            <div className="es-side-card">
              <div className="es-side-header">
                <div className="es-side-title">
                  <FileText size={18} fill="currentColor" /> Escrow Details
                </div>
                <span className={`es-status-badge ${getStatusClass(selected?.status || '')}`}>
                  {selected?.status || '-'}
                </span>
              </div>
              <div className="es-details-list">
                <div className="es-detail-row">
                  <span className="es-detail-label">Escrow ID</span>
                  <span className="es-detail-value">{targetEscrowId || '-'}</span>
                </div>
                <div className="es-detail-row">
                  <span className="es-detail-label">Trade ID</span>
                  <span className="es-detail-value">{selected?.tradeId || '-'}</span>
                </div>
                <div className="es-detail-row">
                  <span className="es-detail-label">Company</span>
                  <span className="es-detail-value">
                    <img
                      src={companyLogo}
                      alt="Logo"
                      style={{ width: '16px', height: '16px', borderRadius: '50%' }}
                    />
                    {selected?.companyName || '-'}
                  </span>
                </div>
                <div className="es-detail-row">
                  <span className="es-detail-label">Type</span>
                  <span
                    className="es-detail-value"
                    style={{ color: selected?.type === 'Sell' ? '#ef4444' : '#16a34a' }}
                  >
                    {selected?.type || '-'}
                  </span>
                </div>
                <div className="es-detail-row">
                  <span className="es-detail-label">Quantity (Shares)</span>
                  <span className="es-detail-value">
                    {selected?.quantity !== undefined ? formatIndianNumber(selected.quantity) : '-'}
                  </span>
                </div>
                <div className="es-detail-row">
                  <span className="es-detail-label">Price per Share</span>
                  <span className="es-detail-value">
                    {selected?.pricePerShare !== undefined
                      ? `₹ ${formatInrCurrency(selected.pricePerShare)}`
                      : '-'}
                  </span>
                </div>
                <div className="es-detail-row">
                  <span className="es-detail-label">Total Amount</span>
                  <span className="es-detail-value total">
                    {selected?.totalAmount !== undefined
                      ? `₹ ${formatInrCurrency(selected.totalAmount)}`
                      : '-'}
                  </span>
                </div>
                <div className="es-detail-row">
                  <span className="es-detail-label">Created On</span>
                  <span className="es-detail-value">{selected?.createdOn || '-'}</span>
                </div>
                <div className="es-detail-row">
                  <span className="es-detail-label">Last Updated</span>
                  <span className="es-detail-value">{selected?.lastUpdated || '-'}</span>
                </div>
              </div>
            </div>

            <div className="es-side-card">
              <div className="es-side-title" style={{ marginBottom: '16px' }}>
                Escrow Progress
              </div>
              <div className="es-progress-timeline">
                {(selected?.progress || []).map((ev, idx) => (
                  <div className="es-progress-item" key={`${ev.title}-${idx}`}>
                    <div className="es-progress-icon">
                      {ev.completed ? <Check size={12} /> : <Clock size={12} />}
                    </div>
                    <div className="es-progress-content">
                      <span className="es-progress-title">{ev.title}</span>
                      <span className="es-progress-time">{ev.timestamp}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="es-action-buttons">
                <button
                  className="es-btn-outline"
                  disabled={!targetEscrowId}
                  onClick={() => {
                    if (!targetEscrowId) return;
                    const no = rememberEscrowId(targetEscrowId);
                    navigate('/escrow/status/view', {
                      state: { escrowId: no, tab: 'Documents' },
                    });
                  }}
                >
                  <FileText size={14} fill="currentColor" /> View Documents
                </button>
                <button
                  className="es-btn-outline"
                  disabled={!targetEscrowId}
                  onClick={() => {
                    if (!targetEscrowId) return;
                    const no = rememberEscrowId(targetEscrowId);
                    navigate('/escrow/details', { state: { escrowId: no } });
                  }}
                >
                  <BarChart2 size={14} fill="currentColor" /> Trade Details
                </button>
                <button
                  className="es-btn-outline"
                  disabled={!targetEscrowId}
                  onClick={() => {
                    if (!targetEscrowId) return;
                    downloadAuthenticatedTradeFile(
                      `/api/v1/escrow/${encodeURIComponent(targetEscrowId)}/documents/payment-receipt`,
                      `receipt_${targetEscrowId}.pdf`
                    ).catch((err) => setError(err instanceof Error ? err.message : 'Download failed.'));
                  }}
                >
                  <Download size={14} /> Download Receipt
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EscrowStatus;