import React, { useState, useEffect, useRef } from 'react';
import {
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  IndianRupee,
  Calendar,
  Plus,
  Search,
  RotateCcw,
  Eye,
  ChevronDown,
  X,
  Check,
  BarChart2,
  Briefcase,
  FileText
} from 'lucide-react';
import Header from '../../components/Header';
import { adminParentApi } from '../adminApi';
import '../../adminstyle/parentcompanystyle/InvestorRequests.css';

interface InvestorRequestItem {
  id: number;
  requestId: string;
  dateTime: string;
  investorName: string;
  investorType: string;
  email: string;
  phone: string;
  company: string;
  sector: string;
  investmentAmount: string;
  investmentAmountRaw: number;
  investmentType: string;
  proposedEquity: string;
  purpose: string;
  expectedRoi: string;
  timeline: string;
  status: 'Pending' | 'Under Review' | 'Approved' | 'Rejected';
  assignedTo: string;
  description: string;
}

export default function InvestorRequests() {
  const [requests, setRequests] = useState<InvestorRequestItem[]>([]);
  const [selectedInvComp, setSelectedInvComp] = useState('All');
  const [invCompDropdownOpen, setInvCompDropdownOpen] = useState(false);
  const [invCompSearch, setInvCompSearch] = useState('');
  const [hoveredInvComp, setHoveredInvComp] = useState<{ name: string; count: number; pct: string; color: string } | null>(null);
  const invCompDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (invCompDropdownRef.current && !invCompDropdownRef.current.contains(e.target as Node)) {
        setInvCompDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  const [selectedRequestId, setSelectedRequestId] = useState<string>('');
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('All');
  const [activeDetailsTab, setActiveDetailsTab] = useState<string>('Details');
  const [showNewModal, setShowNewModal] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string>('');
  const [newForm, setNewForm] = useState({
    investorName: '',
    investorType: 'Individual (HNI)',
    email: '',
    company: '',
    sector: '',
    investmentType: 'Equity',
    investmentAmount: '',
    status: 'Pending'
  });

  // Filters
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sectorFilter, setSectorFilter] = useState<string>('All Sectors');
  const [investmentTypeFilter, setInvestmentTypeFilter] = useState<string>('All Investment Types');
  const [statusFilter, setStatusFilter] = useState<string>('All Status');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchTerm, sectorFilter, investmentTypeFilter, statusFilter, pageSize]);

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getInvestorRequests(investmentTypeFilter, statusFilter).then((data: any) => {
      if (isMounted && data?.requests && data.requests.length > 0) {
        const mapped = data.requests.map((r: any, idx: number) => ({
          id: r.id || r.number || idx + 1,
          requestId: r.requestId || `INV-2026-${String(idx + 1).padStart(4, '0')}`,
          dateTime: r.dateTime || '16 Sep 2026, 11:20 AM',
          investorName: r.investorName || '',
          investorType: r.investorType || 'Individual (HNI)',
          email: r.email || `${(r.investorName || 'investor').toLowerCase().replace(/\s+/g, '.')}@email.com`,
          phone: r.phone || '+91 98765 43210',
          company: r.company || '',
          sector: r.sector || '',
          investmentAmount: typeof r.investmentAmount === 'number' ? r.investmentAmount.toLocaleString('en-IN') : (r.investmentAmount || '0'),
          investmentAmountRaw: typeof r.investmentAmount === 'number' ? r.investmentAmount : (parseFloat(String(r.investmentAmount || '0').replace(/[^0-9.]/g, '')) || 0),
          investmentType: r.investmentType || 'Equity',
          proposedEquity: r.proposedEquity || '5%',
          purpose: r.purpose || 'Expansion & Working Capital',
          expectedRoi: r.expectedRoi || '18% (IRR)',
          timeline: r.timeline || '3 - 5 Years',
          status: r.status || 'Pending',
          assignedTo: r.assignedTo || 'Finance Team',
          description: r.description || `Investment request from ${r.investorName || ''} for ${r.company || ''}.`
        }));
        setRequests(mapped);
      } else {
        setRequests([]);
      }
    }).catch(() => {
      if (isMounted) setRequests([]);
    });
    return () => { isMounted = false; };
  }, [investmentTypeFilter, statusFilter, sectorFilter, activeTab]);

  // Toast / notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const totalRequests = requests.length;
  const pendingRequests = requests.filter(r => r.status === 'Pending').length;
  const evaluationRequests = requests.filter(r => r.status === 'Under Review').length;
  const approvedRequests = requests.filter(r => r.status === 'Approved').length;
  const rejectedRequests = requests.filter(r => r.status === 'Rejected').length;
  const totalInvestmentValue = requests.reduce((sum, r) => sum + (r.investmentAmountRaw || (parseFloat(String(r.investmentAmount || '').replace(/[^0-9.]/g, '')) || 0)), 0);

  const selectedRequest = requests.find(r => r.requestId === selectedRequestId) || requests[0];

  // Filtering Logic
  const filteredRequests = requests.filter(item => {
    // Tab Filter
    if ((activeTab === 'Pending' || activeTab.startsWith('Pending')) && item.status !== 'Pending') return false;
    if ((activeTab === 'Under Evaluation' || activeTab.startsWith('Under Evaluation')) && item.status !== 'Under Review') return false;
    if ((activeTab === 'Approved' || activeTab.startsWith('Approved')) && item.status !== 'Approved') return false;
    if ((activeTab === 'Rejected' || activeTab.startsWith('Rejected')) && item.status !== 'Rejected') return false;

    // Search Filter
    if ((searchTerm || '').trim() !== '') {
      const q = (searchTerm || '').toLowerCase();
      const match =
        (item.requestId || '').toLowerCase().includes(q) ||
        (item.investorName || '').toLowerCase().includes(q) ||
        (item.company || '').toLowerCase().includes(q) ||
        (item.sector || '').toLowerCase().includes(q);
      if (!match) return false;
    }

    // Sector Filter
    if (sectorFilter !== 'All Sectors' && item.sector !== sectorFilter) {
      return false;
    }

    // Investment Type Filter
    if (investmentTypeFilter !== 'All Investment Types' && item.investmentType !== investmentTypeFilter) {
      return false;
    }

    // Status Filter
    if (statusFilter !== 'All Status' && item.status !== statusFilter) {
      return false;
    }

    return true;
  });

  const handleResetFilters = () => {
    setSearchTerm('');
    setSectorFilter('All Sectors');
    setInvestmentTypeFilter('All Investment Types');
    setStatusFilter('All Status');
    setActiveTab('All Requests (36)');
    showToast('Filters reset to default');
  };

  const handleUpdateStatus = (newStatus: 'Approved' | 'Rejected') => {
    setRequests(prev => prev.map(r => r.requestId === selectedRequestId ? { ...r, status: newStatus } : r));
    showToast(`Request ${selectedRequestId} marked as ${newStatus}`);
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'Pending': return 'pending';
      case 'Under Review': return 'review';
      case 'Approved': return 'approved';
      case 'Rejected': return 'rejected';
      default: return 'pending';
    }
  };

  return (
    <div className="inv-page-container">
      <Header />

      <div className="inv-page-content">
        {/* Floating Toast Notification */}
        {toastMessage && (
          <div style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            backgroundColor: '#0f172a',
            color: '#ffffff',
            padding: '10px 18px',
            borderRadius: '8px',
            boxShadow: '0 4px 14px rgba(0,0,0,0.2)',
            zIndex: 9999,
            fontSize: '12px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            animation: 'fadeIn 0.2s ease-in-out'
          }}>
            <Check size={14} color="#10b981" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Header Section */}
        <div className="inv-header-section">
          <div className="inv-title-area">
            <h1 className="inv-page-title">External Investor Requests</h1>
            <p className="inv-page-subtitle">
              Manage, review and process investment requests from external investors.
            </p>
          </div>

          <div className="inv-header-actions">
            <button
              type="button"
              className="inv-primary-btn"
              onClick={() => { setFormError(''); setShowNewModal(true); }}
            >
              <FileText size={15} />
              <span>New Investor Request</span>
            </button>
          </div>
        </div>

        {/* Top 5 KPI Summary Cards */}
        <div className="inv-kpi-grid">
          {/* Card 1: Total Requests */}
          <div className="inv-kpi-card">
            <div className="inv-kpi-icon-wrap blue">
              <Users size={19} strokeWidth={2.2} />
            </div>
            <div className="inv-kpi-info">
              <span className="inv-kpi-title">Total Requests</span>
              <span className="inv-kpi-value">{totalRequests}</span>
              <div className="inv-kpi-trend">
                <span className="inv-trend-val up">↑ 0%</span>
                <span className="inv-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 2: Pending Review */}
          <div className="inv-kpi-card">
            <div className="inv-kpi-icon-wrap orange">
              <Clock size={19} strokeWidth={2.2} />
            </div>
            <div className="inv-kpi-info">
              <span className="inv-kpi-title">Pending Review</span>
              <span className="inv-kpi-value">{pendingRequests}</span>
              <div className="inv-kpi-trend">
                <span className="inv-trend-val down">↑ 0%</span>
                <span className="inv-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 3: Approved */}
          <div className="inv-kpi-card">
            <div className="inv-kpi-icon-wrap green">
              <CheckCircle2 size={19} strokeWidth={2.2} />
            </div>
            <div className="inv-kpi-info">
              <span className="inv-kpi-title">Approved</span>
              <span className="inv-kpi-value">{approvedRequests}</span>
              <div className="inv-kpi-trend">
                <span className="inv-trend-val up">↑ 0%</span>
                <span className="inv-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 4: Rejected */}
          <div className="inv-kpi-card">
            <div className="inv-kpi-icon-wrap red">
              <XCircle size={19} strokeWidth={2.2} />
            </div>
            <div className="inv-kpi-info">
              <span className="inv-kpi-title">Rejected</span>
              <span className="inv-kpi-value">{rejectedRequests}</span>
              <div className="inv-kpi-trend">
                <span className="inv-trend-val down">↓ 0%</span>
                <span className="inv-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 5: Total Investment Value */}
          <div className="inv-kpi-card">
            <div className="inv-kpi-icon-wrap green">
              <IndianRupee size={19} strokeWidth={2.2} />
            </div>
            <div className="inv-kpi-info">
              <span className="inv-kpi-title">Total Investment Value</span>
              <span className="inv-kpi-value">
                {totalRequests > 0 ? (totalInvestmentValue >= 10000000 ? `₹ ${(totalInvestmentValue / 10000000).toFixed(1)} Cr` : `₹ ${(totalInvestmentValue / 100000).toFixed(1)} L`) : '₹ 0.0 Cr'}
              </span>
              <div className="inv-kpi-trend">
                <span className="inv-trend-val up">↑ 0%</span>
                <span className="inv-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Category Tabs Bar */}
        <div className="inv-tabs-bar">
          {[
            { id: 'All', label: `All Requests (${totalRequests})` },
            { id: 'Pending', label: `Pending (${pendingRequests})` },
            { id: 'Under Evaluation', label: `Under Evaluation (${evaluationRequests})` },
            { id: 'Approved', label: `Approved (${approvedRequests})` },
            { id: 'Rejected', label: `Rejected (${rejectedRequests})` }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              className={`inv-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Filter & Search Bar */}
        <div className="inv-toolbar">
          <div className="inv-search-box">
            <Search size={13} color="#94a3b8" />
            <input
              type="text"
              className="inv-search-input"
              placeholder="Search by investor name, company, sector..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="inv-select-box"
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
          >
            <option value="All Sectors">All Sectors</option>
            {Array.from(new Set(requests.map((r: any) => r.sector).filter(Boolean))).map((sec: any) => (
              <option key={sec} value={sec}>{sec}</option>
            ))}
          </select>

          <select
            className="inv-select-box"
            value={investmentTypeFilter}
            onChange={(e) => setInvestmentTypeFilter(e.target.value)}
          >
            <option value="All Investment Types">All Investment Types</option>
            <option value="Equity">Equity</option>
            <option value="Debt">Debt</option>
            <option value="Convertible">Convertible</option>
            <option value="SAFE">SAFE</option>
          </select>

          <select
            className="inv-select-box"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All Status">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Under Review">Under Review</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>

        </div>

        {/* Middle Section: Table + Details Split Grid */}
        <div className={`inv-split-grid ${!isDetailsOpen ? 'details-closed' : ''}`}>
          {/* Table Card */}
          <div className="inv-card inv-table-card">
            <div className="inv-table-wrapper">
              <table className="inv-table">
                <thead>
                  <tr>
                    <th style={{ width: '22px', textAlign: 'center' }}>#</th>
                    <th>Request ID</th>
                    <th>Date & Time</th>
                    <th>Investor Name</th>
                    <th>Company</th>
                    <th>Sector</th>
                    <th>Investment Amount (₹)</th>
                    <th>Status</th>
                    <th style={{ width: '32px', textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRequests.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                        No investor requests found matching the criteria.
                      </td>
                    </tr>
                  ) : (() => {
                    const totalPages = Math.max(1, Math.ceil(filteredRequests.length / pageSize));
                    const safePage = Math.min(currentPage, totalPages);
                    const startIdx = (safePage - 1) * pageSize;
                    return filteredRequests.slice(startIdx, startIdx + pageSize).map((item, idx) => {
                      const isSelected = selectedRequestId === item.requestId;

                      return (
                        <tr
                          key={item.requestId}
                          className={isSelected ? 'selected-row' : ''}
                          onClick={() => {
                            setSelectedRequestId(item.requestId);
                            setIsDetailsOpen(true);
                          }}
                        >
                          <td style={{ color: '#64748b', textAlign: 'center', width: '22px' }}>{startIdx + idx + 1}</td>
                        <td className="inv-req-id">{item.requestId}</td>
                        <td className="inv-datetime-cell">
                          <div>{item.dateTime.split(',')[0]}</div>
                          <div className="inv-time-sub">{item.dateTime.split(',')[1]?.trim()}</div>
                        </td>
                        <td style={{ fontWeight: 500, color: '#0f172a' }}>{item.investorName}</td>
                        <td className="inv-cell-truncate" title={item.company}>{item.company}</td>
                        <td className="inv-cell-truncate" style={{ color: '#475569' }} title={item.sector}>{item.sector}</td>
                        <td className="inv-amount-val">{item.investmentAmount}</td>
                        <td>
                          <span className={`inv-status-pill ${getStatusClass(item.status)}`}>
                            ● {item.status}
                          </span>
                        </td>
                        <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            className="inv-icon-btn"
                            title="View Details"
                            onClick={() => {
                              setSelectedRequestId(item.requestId);
                              setIsDetailsOpen(true);
                            }}
                          >
                            <Eye size={13} />
                          </button>
                        </td>
                      </tr>
                      );
                    });
                  })()}
                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            {(() => {
              const totalPages = Math.max(1, Math.ceil(filteredRequests.length / pageSize));
              const safePage = Math.min(currentPage, totalPages);
              const startIdx = (safePage - 1) * pageSize;
              const endIdx = Math.min(startIdx + pageSize, filteredRequests.length);
              return (
                <div className="inv-table-footer">
                  <div>
                    Showing {filteredRequests.length === 0 ? 0 : startIdx + 1} to {endIdx} of {filteredRequests.length} requests
                  </div>

                  <div className="inv-pagination-controls">
                    <button
                      type="button"
                      className="inv-page-btn"
                      disabled={safePage <= 1}
                      onClick={() => setCurrentPage(Math.max(1, safePage - 1))}
                    >
                      &lt;
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        type="button"
                        key={page}
                        className={`inv-page-btn ${safePage === page ? 'active' : ''}`}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="inv-page-btn"
                      disabled={safePage >= totalPages}
                      onClick={() => setCurrentPage(Math.min(totalPages, safePage + 1))}
                    >
                      &gt;
                    </button>

                    <select
                      className="inv-page-size-select"
                      value={pageSize}
                      onChange={(e) => setPageSize(Number(e.target.value))}
                    >
                      <option value={10}>10 / page</option>
                      <option value={25}>25 / page</option>
                      <option value={50}>50 / page</option>
                    </select>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Right Side: Investor Request Details Card */}
          {isDetailsOpen && selectedRequest && selectedRequest.requestId && (
            <div className="inv-card inv-details-card">
              {/* Header */}
              <div className="inv-details-header">
                <h3>Investor Request Details</h3>
                <button
                  className="inv-close-btn"
                  title="Close panel"
                  type="button"
                  onClick={() => setIsDetailsOpen(false)}
                >
                  <X size={15} />
                </button>
              </div>

              {/* Banner Box */}
              <div className="inv-details-banner">
                <div className="inv-banner-icon">
                  <Briefcase size={16} />
                </div>
                <div className="inv-banner-meta">
                  <div className="inv-banner-top">
                    <span className="inv-banner-id">{selectedRequest.requestId}</span>
                    <span className={`inv-status-pill ${getStatusClass(selectedRequest.status)}`}>
                      ● {selectedRequest.status}
                    </span>
                  </div>
                  <span className="inv-banner-name">{selectedRequest.investorName}</span>
                  <span className="inv-banner-time">Requested on {selectedRequest.dateTime}</span>
                </div>
              </div>

              {/* Sub-Tabs */}
              <div className="inv-details-tabs">
                <button
                  className={`inv-dtab-btn ${activeDetailsTab === 'Details' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('Details')}
                >
                  Details
                </button>
                <button
                  className={`inv-dtab-btn ${activeDetailsTab === 'Documents' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('Documents')}
                >
                  Documents (4)
                </button>
                <button
                  className={`inv-dtab-btn ${activeDetailsTab === 'Comments' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('Comments')}
                >
                  Comments (3)
                </button>
                <button
                  className={`inv-dtab-btn ${activeDetailsTab === 'History' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('History')}
                >
                  History
                </button>
              </div>

              {/* Tab Content: Details */}
              {activeDetailsTab === 'Details' && (
                <>
                  <div className="inv-details-list">
                    <div className="inv-kv-row">
                      <span className="inv-kv-label">Investor Name</span>
                      <span className="inv-kv-val">{selectedRequest.investorName}</span>
                    </div>
                    <div className="inv-kv-row">
                      <span className="inv-kv-label">Investor Type</span>
                      <span className="inv-kv-val">{selectedRequest.investorType}</span>
                    </div>
                    <div className="inv-kv-row">
                      <span className="inv-kv-label">Contact Email</span>
                      <span className="inv-kv-val" style={{ color: '#2563eb' }}>{selectedRequest.email}</span>
                    </div>
                    <div className="inv-kv-row">
                      <span className="inv-kv-label">Contact Phone</span>
                      <span className="inv-kv-val">{selectedRequest.phone}</span>
                    </div>
                    <div className="inv-kv-row">
                      <span className="inv-kv-label">Company</span>
                      <span className="inv-kv-val">{selectedRequest.company}</span>
                    </div>
                    <div className="inv-kv-row">
                      <span className="inv-kv-label">Sector</span>
                      <span className="inv-kv-val">{selectedRequest.sector}</span>
                    </div>
                    <div className="inv-kv-row">
                      <span className="inv-kv-label">Investment Type</span>
                      <span className="inv-kv-val">{selectedRequest.investmentType}</span>
                    </div>
                    <div className="inv-kv-row">
                      <span className="inv-kv-label">Proposed Amount</span>
                      <span className="inv-kv-val">₹ {selectedRequest.investmentAmount}</span>
                    </div>
                    <div className="inv-kv-row">
                      <span className="inv-kv-label">Proposed Equity</span>
                      <span className="inv-kv-val">{selectedRequest.proposedEquity}</span>
                    </div>
                    <div className="inv-kv-row">
                      <span className="inv-kv-label">Purpose</span>
                      <span className="inv-kv-val">{selectedRequest.purpose}</span>
                    </div>
                    <div className="inv-kv-row">
                      <span className="inv-kv-label">Expected ROI</span>
                      <span className="inv-kv-val">{selectedRequest.expectedRoi}</span>
                    </div>
                    <div className="inv-kv-row">
                      <span className="inv-kv-label">Timeline</span>
                      <span className="inv-kv-val">{selectedRequest.timeline}</span>
                    </div>
                    <div className="inv-kv-row">
                      <span className="inv-kv-label">Status</span>
                      <span className={`inv-status-pill ${getStatusClass(selectedRequest.status)}`}>
                        ● {selectedRequest.status}
                      </span>
                    </div>
                    <div className="inv-kv-row">
                      <span className="inv-kv-label">Assigned To</span>
                      <span className="inv-kv-val">{selectedRequest.assignedTo}</span>
                    </div>
                    <div className="inv-kv-row" style={{ flexDirection: 'column', gap: '3px' }}>
                      <span className="inv-kv-label">Description</span>
                      <div className="inv-description-box">
                        {selectedRequest.description}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Action Buttons */}
                  <div className="inv-details-actions">
                    <button
                      type="button"
                      className="inv-btn-approve"
                      onClick={() => handleUpdateStatus('Approved')}
                    >
                      <Check size={13} />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      className="inv-btn-reject"
                      onClick={() => handleUpdateStatus('Rejected')}
                    >
                      <X size={13} />
                      <span>Reject</span>
                    </button>
                    <button
                      type="button"
                      className="inv-btn-info"
                      onClick={() => showToast('Requested more information from ' + selectedRequest.investorName)}
                    >
                      <span>Request More Info</span>
                    </button>
                    <button
                      type="button"
                      className="inv-btn-more"
                      onClick={() => showToast('More options opened')}
                    >
                      <span>More</span>
                      <ChevronDown size={11} />
                    </button>
                  </div>
                </>
              )}

              {/* Tab Content: Documents */}
              {activeDetailsTab === 'Documents' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '9.5px', marginTop: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', background: '#f8fafc', borderRadius: '5px' }}>
                    <span>Pitch_Deck_2026.pdf</span>
                    <span style={{ color: '#2563eb', cursor: 'pointer' }} onClick={() => showToast('Downloading pitch deck')}>Download</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', background: '#f8fafc', borderRadius: '5px' }}>
                    <span>Audited_Financials.pdf</span>
                    <span style={{ color: '#2563eb', cursor: 'pointer' }} onClick={() => showToast('Downloading financials')}>Download</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', background: '#f8fafc', borderRadius: '5px' }}>
                    <span>Investor_KYC_Verification.zip</span>
                    <span style={{ color: '#2563eb', cursor: 'pointer' }} onClick={() => showToast('Downloading KYC')}>Download</span>
                  </div>
                </div>
              )}

              {/* Tab Content: Comments */}
              {activeDetailsTab === 'Comments' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '9.5px', marginTop: '6px' }}>
                  <div style={{ padding: '6px 8px', background: '#f8fafc', borderRadius: '5px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>Priya Verma (CFO Office)</div>
                    <div style={{ color: '#64748b', fontSize: '8.5px' }}>16 Sep 2026, 12:40 PM</div>
                    <div style={{ marginTop: '3px' }}>Verified initial bank references and solvency credentials. Looks solid.</div>
                  </div>
                  <div style={{ padding: '6px 8px', background: '#f8fafc', borderRadius: '5px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>Amit Singh (Legal)</div>
                    <div style={{ color: '#64748b', fontSize: '8.5px' }}>16 Sep 2026, 02:15 PM</div>
                    <div style={{ marginTop: '3px' }}>Draft shareholder resolution ready for board submission.</div>
                  </div>
                </div>
              )}

              {/* Tab Content: History */}
              {activeDetailsTab === 'History' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '9.5px', marginTop: '6px' }}>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#2563eb' }}></span>
                    <span style={{ color: '#64748b' }}>16 Sep, 11:20 AM</span>
                    <span style={{ fontWeight: 500 }}>Request submitted by investor</span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#f59e0b' }}></span>
                    <span style={{ color: '#64748b' }}>16 Sep, 11:45 AM</span>
                    <span style={{ fontWeight: 500 }}>Assigned to Finance Team</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Section: 3 Analytics Charts */}
        <div className="inv-charts-grid">
          {/* Chart 1: Investment Requests by Company */}
          <div className="inv-chart-card">
            <div className="inv-chart-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'nowrap' }}>
              <div className="inv-chart-title" style={{ minWidth: 0, flex: 1 }}>
                <BarChart2 size={15} color="#2563eb" style={{ flexShrink: 0 }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Investment Requests by Company</span>
              </div>
            </div>

            {requests.length > 0 ? (() => {
              const palette = [
                '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899',
                '#06b6d4', '#f97316', '#14b8a6', '#6366f1', '#84cc16',
                '#e11d48', '#0ea5e9', '#a855f7', '#22c55e', '#eab308'
              ];
              const compMap: Record<string, number> = {};
              requests.forEach((curr: any) => {
                const comp = curr.company || curr.subsidiary || 'Other';
                compMap[comp] = (compMap[comp] || 0) + 1;
              });
              const entries = Object.entries(compMap).sort((a, b) => b[1] - a[1]);
              const totalCount = requests.length;

              const cx = 90;
              const cy = 90;
              const radius = 74;
              let currentAngle = -Math.PI / 2;

              const slices = entries.map(([comp, count], idx) => {
                const pctNum = (count / totalCount) * 100;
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

                const labelRadius = sliceAngle >= 2 * Math.PI - 0.001 ? 0 : radius * 0.62;
                return {
                  name: comp,
                  count,
                  pct: pctNum.toFixed(1),
                  pctNum,
                  color: palette[idx % palette.length],
                  pathData,
                  sliceAngle,
                  labelX: cx + labelRadius * Math.cos(midAngle),
                  labelY: cy + labelRadius * Math.sin(midAngle),
                  popX: sliceAngle >= 2 * Math.PI - 0.001 ? 0 : 3 * Math.cos(midAngle),
                  popY: sliceAngle >= 2 * Math.PI - 0.001 ? 0 : 3 * Math.sin(midAngle),
                };
              });

              const top3 = slices.slice(0, 3);
              const othersPct = slices.slice(3).reduce((s, c) => s + c.pctNum, 0);

              return (
                <div className="inv-donut-wrapper" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '16px', padding: '26px 12px 16px', flexWrap: 'wrap' }}>
                  {/* Solid Pie Chart */}
                  <div style={{ position: 'relative', width: '175px', height: '175px', flexShrink: 0, margin: '0 auto' }}>
                    {hoveredInvComp && (
                      <div
                        style={{
                          position: 'absolute',
                          top: '-24px',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          backgroundColor: '#0f172a',
                          color: '#ffffff',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: 500,
                          whiteSpace: 'nowrap',
                          zIndex: 20,
                          pointerEvents: 'none',
                          boxShadow: '0 4px 12px rgba(15, 23, 42, 0.18)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: hoveredInvComp.color, flexShrink: 0 }} />
                        <span>{hoveredInvComp.name}</span>
                        <span style={{ color: '#93c5fd', fontWeight: 600 }}>({hoveredInvComp.count} • {hoveredInvComp.pct}%)</span>
                        <span
                          style={{
                            position: 'absolute',
                            bottom: '-5px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            width: 0,
                            height: 0,
                            borderLeft: '5px solid transparent',
                            borderRight: '5px solid transparent',
                            borderTop: '5px solid #0f172a',
                          }}
                        />
                      </div>
                    )}
                    <svg width="175" height="175" viewBox="0 0 180 180">
                      {slices.map((slice) => {
                        const isHovered = hoveredInvComp?.name === slice.name;
                        const isDimmed = hoveredInvComp !== null && !isHovered;
                        return (
                          <g
                            key={slice.name}
                            style={{
                              cursor: 'pointer',
                              transition: 'transform 0.18s ease, opacity 0.18s ease',
                              transform: isHovered ? `translate(${slice.popX.toFixed(1)}px, ${slice.popY.toFixed(1)}px)` : 'translate(0px, 0px)',
                            }}
                            opacity={isDimmed ? 0.55 : 1}
                            onMouseEnter={() => setHoveredInvComp({ name: slice.name, count: slice.count, pct: slice.pct, color: slice.color })}
                            onMouseLeave={() => setHoveredInvComp(null)}
                          >
                            <path d={slice.pathData} fill={slice.color} stroke="#ffffff" strokeWidth="1.2" />
                            {slice.sliceAngle > 0.35 && slice.pctNum > 0 && (
                              <text
                                x={slice.labelX}
                                y={slice.labelY}
                                fill="#ffffff"
                                fontSize="8.5"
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
                      })}
                    </svg>
                  </div>

                  {/* Side Legend: Top 3 Companies + Others */}
                  <div style={{ flex: 1, minWidth: '155px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {top3.map((item) => {
                      const isHovered = hoveredInvComp?.name === item.name;
                      return (
                        <div
                          key={item.name}
                          onMouseEnter={() => setHoveredInvComp({ name: item.name, count: item.count, pct: item.pct, color: item.color })}
                          onMouseLeave={() => setHoveredInvComp(null)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '8px',
                            padding: '5px 8px',
                            borderRadius: '6px',
                            backgroundColor: isHovered ? '#f1f5f9' : 'transparent',
                            cursor: 'pointer',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', minWidth: 0 }}>
                            <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: item.color, flexShrink: 0 }} />
                            <span
                              title={item.name}
                              style={{
                                fontSize: '12px',
                                fontWeight: isHovered ? 600 : 500,
                                color: '#1e293b',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {item.name}
                            </span>
                          </div>
                          <span style={{ fontSize: '12px', fontWeight: 600, color: '#0f172a', flexShrink: 0 }}>
                            {item.pct}%
                          </span>
                        </div>
                      );
                    })}
                    {slices.length > 3 && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          padding: '5px 8px',
                          borderTop: '1px solid #f1f5f9',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                          <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#94a3b8', flexShrink: 0 }} />
                          <span style={{ fontSize: '12px', fontWeight: 500, color: '#64748b' }}>
                            Others ({slices.length - 3})
                          </span>
                        </div>
                        <span style={{ fontSize: '12px', fontWeight: 600, color: '#475569', flexShrink: 0 }}>
                          {othersPct.toFixed(1)}%
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })() : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b', fontSize: '13px' }}>
                No investment requests data available
              </div>
            )}
          </div>

          {/* Chart 2: Request Status Trend */}
          <div className="inv-chart-card" style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="inv-chart-header">
              <div className="inv-chart-title">
                <BarChart2 size={15} color="#2563eb" />
                <span>Request Status Trend</span>
              </div>
            </div>

            {requests.length > 0 ? (() => {
              const dateMap: Record<string, { pending: number; approved: number; rejected: number }> = {};
              requests.forEach((r: any) => {
                const rawDate = String(r.dateTime || '').split(',')[0].trim() || 'Recent';
                if (!dateMap[rawDate]) dateMap[rawDate] = { pending: 0, approved: 0, rejected: 0 };
                const st = String(r.status || '').toLowerCase();
                if (st.includes('approv')) dateMap[rawDate].approved += 1;
                else if (st.includes('reject')) dateMap[rawDate].rejected += 1;
                else dateMap[rawDate].pending += 1;
              });

              const entries = Object.entries(dateMap).slice(0, 6).reverse();
              const maxVal = Math.max(4, ...entries.flatMap(([, d]) => [d.pending, d.approved, d.rejected]));
              const step = Math.ceil(maxVal / 4);
              const topY = step * 4;
              const yTicks = [topY, step * 3, step * 2, step, 0];

              return (
                <div style={{ padding: '10px 16px 6px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', fontSize: '11.5px', color: '#475569', marginBottom: '12px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#facc15' }}></span>
                      Pending
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#22c55e' }}></span>
                      Approved
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#ef4444' }}></span>
                      Rejected
                    </span>
                  </div>

                  <div style={{ display: 'flex', flex: 1, minHeight: '185px', alignItems: 'stretch', gap: '8px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: '10.5px', color: '#64748b', marginBottom: '24px' }}>
                      {yTicks.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>

                    <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', gap: '10px', borderBottom: '1px solid #e2e8f0', borderLeft: '1px solid #e2e8f0', marginBottom: '24px', position: 'relative' }}>
                      {entries.map(([label, d]) => (
                        <div key={label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', position: 'relative', flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: '100%' }}>
                            <div
                              title={`Pending: ${d.pending}`}
                              style={{ width: '9px', height: `${Math.max(d.pending > 0 ? 6 : 0, (d.pending / topY) * 100)}%`, backgroundColor: '#facc15', borderRadius: '3px 3px 0 0' }}
                            />
                            <div
                              title={`Approved: ${d.approved}`}
                              style={{ width: '9px', height: `${Math.max(d.approved > 0 ? 6 : 0, (d.approved / topY) * 100)}%`, backgroundColor: '#22c55e', borderRadius: '3px 3px 0 0' }}
                            />
                            <div
                              title={`Rejected: ${d.rejected}`}
                              style={{ width: '9px', height: `${Math.max(d.rejected > 0 ? 6 : 0, (d.rejected / topY) * 100)}%`, backgroundColor: '#ef4444', borderRadius: '3px 3px 0 0' }}
                            />
                          </div>
                          <span style={{ position: 'absolute', bottom: '-20px', fontSize: '10px', color: '#64748b', whiteSpace: 'nowrap' }}>
                            {label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })() : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b', fontSize: '13px' }}>
                No request status trend available
              </div>
            )}
          </div>

          {/* Chart 3: Top Investor Types */}
          <div className="inv-chart-card">
            <div className="inv-chart-header">
              <div className="inv-chart-title">
                <BarChart2 size={15} color="#2563eb" />
                <span>Top Investor Types</span>
              </div>
            </div>

            {requests.length > 0 ? (
              <div className="inv-types-list" style={{ padding: '16px' }}>
                {Object.entries(
                  requests.reduce((acc: Record<string, number>, curr: any) => {
                    const type = curr.investorType || curr.type || 'Other';
                    acc[type] = (acc[type] || 0) + 1;
                    return acc;
                  }, {})
                ).map(([type, count]: [string, number], idx: number) => {
                  const pct = Math.round((count / requests.length) * 100);
                  return (
                    <div className="inv-type-row" key={idx}>
                      <span className="inv-type-name">{type}</span>
                      <div className="inv-type-bar-bg">
                        <div className="inv-type-bar-fill" style={{ width: `${pct}%` }}></div>
                      </div>
                      <span className="inv-type-val">{count} ({pct}%)</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b', fontSize: '13px' }}>
                No investor types data available
              </div>
            )}
          </div>
        </div>
      </div>

      {/* New Investor Request Modal */}
      {showNewModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px'
          }}
          onClick={() => !isSubmitting && setShowNewModal(false)}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              width: '100%',
              maxWidth: '540px',
              boxShadow: '0 20px 40px rgba(15, 23, 42, 0.18)',
              overflow: 'hidden'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '18px 22px',
                borderBottom: '1px solid #e2e8f0'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: 34, height: 34, borderRadius: 8, background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileText size={18} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>New Investor Request</h3>
                  <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>Submit a new external investment request</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !isSubmitting && setShowNewModal(false)}
                style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', padding: 4 }}
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newForm.investorName.trim() || !newForm.company.trim() || !newForm.investmentAmount.trim()) {
                  setFormError('Please fill in Investor Name, Company, and Investment Amount.');
                  return;
                }
                setFormError('');
                setIsSubmitting(true);
                try {
                  const payload = {
                    investorName: newForm.investorName.trim(),
                    investorType: newForm.investorType,
                    email: newForm.email.trim(),
                    company: newForm.company.trim(),
                    sector: newForm.sector.trim() || 'General',
                    investmentType: newForm.investmentType,
                    investmentAmount: newForm.investmentAmount.trim(),
                    status: newForm.status
                  };
                  const res: any = await adminParentApi.createInvestorRequest(payload);
                  const created = res?.request || res;
                  const newItem: any = {
                    id: created?.id || Date.now(),
                    requestId: created?.requestId || `REQ-${Date.now().toString().slice(-6)}`,
                    dateTime: created?.dateTime || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
                    investorName: created?.investorName || payload.investorName,
                    investorType: created?.investorType || payload.investorType,
                    email: created?.email || payload.email,
                    company: created?.company || payload.company,
                    sector: created?.sector || payload.sector,
                    investmentType: created?.investmentType || payload.investmentType,
                    investmentAmount: created?.investmentAmount || payload.investmentAmount,
                    status: created?.status || payload.status
                  };
                  setRequests((prev) => [newItem, ...prev]);
                  setNewForm({
                    investorName: '',
                    investorType: 'Individual (HNI)',
                    email: '',
                    company: '',
                    sector: '',
                    investmentType: 'Equity',
                    investmentAmount: '',
                    status: 'Pending'
                  });
                  setShowNewModal(false);
                  showToast('New investor request added successfully');
                } catch {
                  setFormError('Failed to submit investor request. Please try again.');
                } finally {
                  setIsSubmitting(false);
                }
              }}
              style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '14px' }}
            >
              {formError && (
                <div style={{ padding: '10px 12px', borderRadius: 8, background: '#fef2f2', color: '#dc2626', fontSize: '13px', border: '1px solid #fecaca' }}>
                  {formError}
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: 4 }}>Investor Name *</label>
                  <input
                    type="text"
                    value={newForm.investorName}
                    onChange={(e) => setNewForm({ ...newForm, investorName: e.target.value })}
                    placeholder="Enter investor name"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: 4 }}>Investor Type</label>
                  <select
                    value={newForm.investorType}
                    onChange={(e) => setNewForm({ ...newForm, investorType: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box', background: '#fff' }}
                  >
                    <option value="Individual (HNI)">Individual (HNI)</option>
                    <option value="Institutional">Institutional</option>
                    <option value="Venture Capital">Venture Capital</option>
                    <option value="Private Equity">Private Equity</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: 4 }}>Company *</label>
                  <input
                    type="text"
                    value={newForm.company}
                    onChange={(e) => setNewForm({ ...newForm, company: e.target.value })}
                    placeholder="Enter company name"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: 4 }}>Sector</label>
                  <input
                    type="text"
                    value={newForm.sector}
                    onChange={(e) => setNewForm({ ...newForm, sector: e.target.value })}
                    placeholder="Enter sector"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: 4 }}>Investment Amount (₹) *</label>
                  <input
                    type="text"
                    value={newForm.investmentAmount}
                    onChange={(e) => setNewForm({ ...newForm, investmentAmount: e.target.value })}
                    placeholder="e.g. 1,00,000"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: 4 }}>Investment Type</label>
                  <select
                    value={newForm.investmentType}
                    onChange={(e) => setNewForm({ ...newForm, investmentType: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box', background: '#fff' }}
                  >
                    <option value="Equity">Equity</option>
                    <option value="Preference Shares">Preference Shares</option>
                    <option value="Convertible Note">Convertible Note</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: 4 }}>Email</label>
                  <input
                    type="email"
                    value={newForm.email}
                    onChange={(e) => setNewForm({ ...newForm, email: e.target.value })}
                    placeholder="investor@example.com"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: 4 }}>Status</label>
                  <select
                    value={newForm.status}
                    onChange={(e) => setNewForm({ ...newForm, status: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box', background: '#fff' }}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Under Evaluation">Under Evaluation</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px', paddingTop: '14px', borderTop: '1px solid #e2e8f0' }}>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setShowNewModal(false)}
                  style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', color: '#475569', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{ padding: '8px 18px', borderRadius: 8, border: 'none', background: '#2563eb', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer', opacity: isSubmitting ? 0.7 : 1 }}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
