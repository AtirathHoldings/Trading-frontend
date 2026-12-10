import React, { useState, useEffect } from 'react';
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
  Briefcase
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
  const [selectedRequestId, setSelectedRequestId] = useState<string>('');
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>('All');
  const [activeDetailsTab, setActiveDetailsTab] = useState<string>('Details');

  // Filters
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sectorFilter, setSectorFilter] = useState<string>('All Sectors');
  const [investmentTypeFilter, setInvestmentTypeFilter] = useState<string>('All Investment Types');
  const [statusFilter, setStatusFilter] = useState<string>('All Status');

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
              className="inv-date-picker-btn"
              onClick={() => showToast('Date range selected: 01 Sep 2026 - 16 Sep 2026')}
            >
              <Calendar size={13} color="#475569" />
              <span>01 Sep 2026 - 16 Sep 2026</span>
              <ChevronDown size={13} />
            </button>

            <button
              type="button"
              className="inv-primary-btn"
              onClick={() => showToast('New Investor Request modal opened')}
            >
              <Plus size={15} />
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
                <span className="inv-trend-val up">{totalRequests > 0 ? '↑ +20%' : '-'}</span>
                <span className="inv-trend-sub">{totalRequests > 0 ? 'vs last quarter' : 'no requests'}</span>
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
                <span className="inv-trend-val down">{pendingRequests > 0 ? '↑ +33%' : '-'}</span>
                <span className="inv-trend-sub">{pendingRequests > 0 ? 'vs last quarter' : 'no pending'}</span>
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
                <span className="inv-trend-val up">{approvedRequests > 0 ? '↑ +25%' : '-'}</span>
                <span className="inv-trend-sub">{approvedRequests > 0 ? 'vs last quarter' : 'no approved'}</span>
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
                <span className="inv-trend-val down">{rejectedRequests > 0 ? '↓ -17%' : '-'}</span>
                <span className="inv-trend-sub">{rejectedRequests > 0 ? 'vs last quarter' : 'no rejected'}</span>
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
                <span className="inv-trend-val up">{totalRequests > 0 ? '↑ +42%' : '-'}</span>
                <span className="inv-trend-sub">{totalRequests > 0 ? 'vs last quarter' : 'no investment'}</span>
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
            <option value="Agriculture">Agriculture</option>
            <option value="Renewable Energy">Renewable Energy</option>
            <option value="FMCG / Retail">FMCG / Retail</option>
            <option value="Technology">Technology</option>
            <option value="Import-Export">Import-Export</option>
            <option value="Energy Storage">Energy Storage</option>
            <option value="Hospitality">Hospitality</option>
            <option value="Real Estate">Real Estate</option>
            <option value="Manufacturing">Manufacturing</option>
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

          <button
            type="button"
            className="inv-reset-btn"
            onClick={handleResetFilters}
            title="Reset filters"
          >
            <RotateCcw size={12} />
            <span>Reset</span>
          </button>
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
                  ) : filteredRequests.map((item, idx) => {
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
                        <td style={{ color: '#64748b', textAlign: 'center', width: '22px' }}>{idx + 1}</td>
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
                  })}
                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            <div className="inv-table-footer">
              <div>
                Showing {filteredRequests.length === 0 ? 0 : 1} to {filteredRequests.length} of {requests.length} requests
              </div>

              <div className="inv-pagination-controls">
                <button className="inv-page-btn" disabled>&lt;</button>
                <button className="inv-page-btn active">1</button>
                <button className="inv-page-btn" onClick={() => showToast('Page 2')}>2</button>
                <button className="inv-page-btn" onClick={() => showToast('Page 3')}>3</button>
                <button className="inv-page-btn" onClick={() => showToast('Page 4')}>4</button>
                <span style={{ fontSize: '10px', color: '#94a3b8' }}>...</span>
                <button className="inv-page-btn" onClick={() => showToast('Next Page')}>&gt;</button>

                <select className="inv-page-size-select" defaultValue="10 / page">
                  <option value="10 / page">10 / page</option>
                  <option value="25 / page">25 / page</option>
                  <option value="50 / page">50 / page</option>
                </select>
              </div>
            </div>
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
            <div className="inv-chart-header">
              <div className="inv-chart-title">
                <BarChart2 size={15} color="#2563eb" />
                <span>Investment Requests by Company</span>
              </div>
            </div>

            {requests.length > 0 ? (
              <div className="inv-donut-wrapper" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
                  {Object.entries(
                    requests.reduce((acc: Record<string, number>, curr: any) => {
                      const comp = curr.company || curr.subsidiary || 'Other';
                      acc[comp] = (acc[comp] || 0) + 1;
                      return acc;
                    }, {})
                  ).map(([comp, count]: [string, number], idx: number) => {
                    const pct = Math.round((count / requests.length) * 100);
                    return (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                        <span style={{ color: '#334155' }}>{comp}</span>
                        <span style={{ fontWeight: 600, color: '#0f172a' }}>{count} ({pct}%)</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b', fontSize: '13px' }}>
                No investment requests data available
              </div>
            )}
          </div>

          {/* Chart 2: Request Status Trend */}
          <div className="inv-chart-card">
            <div className="inv-chart-header">
              <div className="inv-chart-title">
                <BarChart2 size={15} color="#2563eb" />
                <span>Request Status Trend</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b', fontSize: '13px' }}>
              No request status trend available
            </div>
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
    </div>
  );
}
