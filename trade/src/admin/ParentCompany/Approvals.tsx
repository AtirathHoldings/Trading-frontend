import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Clock,
  XCircle,
  Users,
  FileText,
  Calendar,
  Plus,
  Search,
  RotateCcw,
  Eye,
  ChevronDown,
  X,
  Download,
  Check,
  BarChart2,
  AlertCircle
} from 'lucide-react';
import Header from '../../components/Header';
import { adminParentApi } from '../adminApi';
import '../../adminstyle/parentcompanystyle/Approvals.css';

interface ApprovalItem {
  id: number;
  requestId: string;
  dateTime: string;
  approvalType: string;
  company: string;
  requestedBy: string;
  amountDetails: string;
  priority: 'High' | 'Medium' | 'Critical' | 'Low';
  status: 'Pending' | 'Under Review' | 'Approved' | 'Rejected';
  // Additional details for side panel
  companyFull?: string;
  shares?: string;
  shareholder?: string;
  transferee?: string;
  consideration?: string;
  purpose?: string;
  description?: string;
}

const Approvals: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'All' | 'Pending' | 'Under Review' | 'Approved' | 'Rejected'>('All');
  const [activeDetailsTab, setActiveDetailsTab] = useState<'Details' | 'History' | 'Comments' | 'Related Docs'>('Details');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('All Companies');
  const [selectedType, setSelectedType] = useState('All Approval Types');
  const [selectedStatus, setSelectedStatus] = useState('All Status');
  const [selectedPriority, setSelectedPriority] = useState('All Priority');
  const [isDetailsOpen, setIsDetailsOpen] = useState(true);
  const [selectedApprovalId, setSelectedApprovalId] = useState<number>(1);
  const [isNewApprovalModalOpen, setIsNewApprovalModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New approval form state
  const [newType, setNewType] = useState('Share Transfer');
  const [newCompany, setNewCompany] = useState('Atirath Traders');
  const [newRequester, setNewRequester] = useState('');
  const [newDetails, setNewDetails] = useState('');
  const [newPriority, setNewPriority] = useState<'High' | 'Medium' | 'Critical' | 'Low'>('High');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const [approvalsList, setApprovalsList] = useState<ApprovalItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getApprovals(selectedType, selectedStatus).then((data: any) => {
      if (isMounted) {
        if (data?.approvals && data.approvals.length > 0) {
          const mapped = data.approvals.map((a: any, idx: number) => ({
            id: a.id || a.number || idx + 1,
            requestId: a.requestId || `APR-2026-${1000 + idx}`,
            dateTime: a.dateTime || '16 Sep 2026, 11:30 AM',
            approvalType: a.approvalType || 'Share Transfer',
            company: a.company || '',
            requestedBy: a.requestedBy || '',
            amountDetails: a.amountOrDetails || a.amountDetails || '',
            priority: a.priority || 'Medium',
            status: a.status || 'Pending',
            companyFull: a.companyFull || a.company || '',
            shares: a.shares || '-',
            shareholder: a.shareholder || a.requestedBy || '',
            transferee: a.transferee || '-',
            consideration: a.consideration || a.amountOrDetails || '-',
            purpose: a.purpose || 'Administrative approval',
            description: a.description || `Approval request ${a.requestId || ''} for ${a.company || ''}.`
          }));
          setApprovalsList(mapped);
        } else {
          setApprovalsList([]);
        }
      }
    }).catch(() => {
      if (isMounted) setApprovalsList([]);
    });
    return () => { isMounted = false; };
  }, [selectedType, selectedStatus, selectedCompany, activeTab]);

  const totalCount = approvalsList.length;
  const pendingCount = approvalsList.filter(a => a.status === 'Pending').length;
  const underReviewCount = approvalsList.filter(a => a.status === 'Under Review').length;
  const approvedCount = approvalsList.filter(a => a.status === 'Approved').length;
  const rejectedCount = approvalsList.filter(a => a.status === 'Rejected').length;

  // Filter Logic
  const filteredApprovals = approvalsList.filter((item) => {
    const q = (searchQuery || '').toLowerCase();
    const matchesSearch =
      (item.requestId || '').toLowerCase().includes(q) ||
      (item.company || '').toLowerCase().includes(q) ||
      (item.approvalType || '').toLowerCase().includes(q) ||
      (item.requestedBy || '').toLowerCase().includes(q);

    if (!matchesSearch) return false;

    // Tabs filter
    if (activeTab === 'Pending' && item.status !== 'Pending') return false;
    if (activeTab === 'Under Review' && item.status !== 'Under Review') return false;
    if (activeTab === 'Approved' && item.status !== 'Approved') return false;
    if (activeTab === 'Rejected' && item.status !== 'Rejected') return false;

    // Dropdowns filter
    if (selectedCompany !== 'All Companies' && item.company !== selectedCompany) return false;
    if (selectedType !== 'All Approval Types' && item.approvalType !== selectedType) return false;
    if (selectedStatus !== 'All Status' && item.status !== selectedStatus) return false;
    if (selectedPriority !== 'All Priority' && item.priority !== selectedPriority) return false;

    return true;
  });

  const selectedApproval = approvalsList.find(a => a.id === selectedApprovalId) || approvalsList[0];

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCompany('All Companies');
    setSelectedType('All Approval Types');
    setSelectedStatus('All Status');
    setSelectedPriority('All Priority');
    setActiveTab('All');
    showToast('Filters reset successfully!');
  };

  const handleApprove = () => {
    setApprovalsList(prev => prev.map(a => a.id === selectedApproval.id ? { ...a, status: 'Approved' } : a));
    showToast(`Request ${selectedApproval.requestId} has been approved!`);
  };

  const handleReject = () => {
    setApprovalsList(prev => prev.map(a => a.id === selectedApproval.id ? { ...a, status: 'Rejected' } : a));
    showToast(`Request ${selectedApproval.requestId} has been rejected!`);
  };

  const handleNewApprovalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRequester.trim()) return;

    const newItem: ApprovalItem = {
      id: Date.now(),
      requestId: `APR-2026-${Math.floor(1043 + Math.random() * 50)}`,
      dateTime: '16 Sep 2026, 05:00 PM',
      approvalType: newType,
      company: newCompany,
      requestedBy: newRequester,
      amountDetails: newDetails || '50,000 shares',
      priority: newPriority,
      status: 'Pending',
      companyFull: `${newCompany} Limited`,
      shares: '50,000 shares',
      shareholder: newRequester,
      transferee: 'Strategic Syndicate',
      consideration: '₹ 1,50,00,000',
      purpose: `${newType} approval request`,
      description: `New ${newType.toLowerCase()} submission created via Parent Company administration.`
    };

    setApprovalsList([newItem, ...approvalsList]);
    setSelectedApprovalId(newItem.id);
    setIsNewApprovalModalOpen(false);
    setNewRequester('');
    setNewDetails('');
    showToast(`New approval request ${newItem.requestId} submitted!`);
  };

  const getPriorityBadgeClass = (priority: string) => {
    switch (priority) {
      case 'High': return 'high';
      case 'Medium': return 'medium';
      case 'Critical': return 'critical';
      case 'Low': return 'low';
      default: return 'medium';
    }
  };

  const getStatusPillClass = (status: string) => {
    switch (status) {
      case 'Pending': return 'pending';
      case 'Under Review': return 'review';
      case 'Approved': return 'approved';
      case 'Rejected': return 'rejected';
      default: return 'pending';
    }
  };

  return (
    <div className="appr-container">
      <Header />

      {/* Toast Alert */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: 70,
          right: 20,
          backgroundColor: '#0f172a',
          color: '#ffffff',
          padding: '10px 16px',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '12px',
          fontWeight: 500
        }}>
          <Check size={16} color="#10b981" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="appr-content">
        {/* Header Row */}
        <div className="appr-header-row">
          <div className="appr-title-area">
            <h1>Approvals</h1>
            <p>Review and process pending approvals across all group companies.</p>
          </div>

          <div className="appr-actions-area">
            <button className="appr-date-btn" type="button">
              <Calendar size={13} color="#475569" />
              <span>01 Sep 2026 - 16 Sep 2026</span>
              <ChevronDown size={13} />
            </button>

            <button
              className="appr-btn-new"
              type="button"
              onClick={() => setIsNewApprovalModalOpen(true)}
            >
              <Plus size={15} />
              <span>New Approval</span>
            </button>
          </div>
        </div>

        {/* Top 5 KPI Stat Cards */}
        <div className="appr-kpi-grid">
          {/* Card 1: Total Requests */}
          <div className="appr-kpi-card">
            <div className="appr-kpi-icon-box purple">
              <FileText size={20} strokeWidth={2.2} />
            </div>
            <div className="appr-kpi-info">
              <span className="appr-kpi-title">Total Requests</span>
              <span className="appr-kpi-value">{totalCount}</span>
              <div className="appr-kpi-trend">
                <span className="appr-trend-val up">{totalCount > 0 ? '↑ +12%' : '-'}</span>
                <span className="appr-trend-sub">{totalCount > 0 ? 'vs last week' : 'no requests'}</span>
              </div>
            </div>
          </div>

          {/* Card 2: Pending */}
          <div className="appr-kpi-card">
            <div className="appr-kpi-icon-box orange">
              <Clock size={20} strokeWidth={2.2} />
            </div>
            <div className="appr-kpi-info">
              <span className="appr-kpi-title">Pending</span>
              <span className="appr-kpi-value">{pendingCount}</span>
              <div className="appr-kpi-trend">
                <span className="appr-trend-val down">{pendingCount > 0 ? '↑ +5%' : '-'}</span>
                <span className="appr-trend-sub">{pendingCount > 0 ? 'vs last week' : 'no pending'}</span>
              </div>
            </div>
          </div>

          {/* Card 3: Approved */}
          <div className="appr-kpi-card">
            <div className="appr-kpi-icon-box green">
              <CheckCircle2 size={20} strokeWidth={2.2} />
            </div>
            <div className="appr-kpi-info">
              <span className="appr-kpi-title">Approved</span>
              <span className="appr-kpi-value">{approvedCount}</span>
              <div className="appr-kpi-trend">
                <span className="appr-trend-val up">{approvedCount > 0 ? '↑ +37%' : '-'}</span>
                <span className="appr-trend-sub">{approvedCount > 0 ? 'vs last week' : 'no approved'}</span>
              </div>
            </div>
          </div>

          {/* Card 4: Rejected */}
          <div className="appr-kpi-card">
            <div className="appr-kpi-icon-box red">
              <XCircle size={20} strokeWidth={2.2} />
            </div>
            <div className="appr-kpi-info">
              <span className="appr-kpi-title">Rejected</span>
              <span className="appr-kpi-value">{rejectedCount}</span>
              <div className="appr-kpi-trend">
                <span className="appr-trend-val down">{rejectedCount > 0 ? '↓ -25%' : '-'}</span>
                <span className="appr-trend-sub">{rejectedCount > 0 ? 'vs last week' : 'no rejected'}</span>
              </div>
            </div>
          </div>

          {/* Card 5: Avg. Approval Time */}
          <div className="appr-kpi-card">
            <div className="appr-kpi-icon-box blue">
              <Users size={20} strokeWidth={2.2} />
            </div>
            <div className="appr-kpi-info">
              <span className="appr-kpi-title">Avg. Approval Time</span>
              <span className="appr-kpi-value">{totalCount > 0 ? '1.8 Days' : '-'}</span>
              <div className="appr-kpi-trend">
                <span className="appr-trend-val up">{totalCount > 0 ? '↓ -28%' : '-'}</span>
                <span className="appr-trend-sub">{totalCount > 0 ? 'vs last week' : 'no activity'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Category Tabs Bar */}
        <div className="appr-tabs-bar">
          <button
            className={`appr-tab-btn ${activeTab === 'All' ? 'active' : ''}`}
            onClick={() => setActiveTab('All')}
          >
            All Approvals
          </button>
          <button
            className={`appr-tab-btn ${activeTab === 'Pending' ? 'active' : ''}`}
            onClick={() => setActiveTab('Pending')}
          >
            Pending ({pendingCount})
          </button>
          <button
            className={`appr-tab-btn ${activeTab === 'Under Review' ? 'active' : ''}`}
            onClick={() => setActiveTab('Under Review')}
          >
            Under Review ({underReviewCount})
          </button>
          <button
            className={`appr-tab-btn ${activeTab === 'Approved' ? 'active' : ''}`}
            onClick={() => setActiveTab('Approved')}
          >
            Approved ({approvedCount})
          </button>
          <button
            className={`appr-tab-btn ${activeTab === 'Rejected' ? 'active' : ''}`}
            onClick={() => setActiveTab('Rejected')}
          >
            Rejected ({rejectedCount})
          </button>
        </div>

        {/* Table Toolbar (Search, Filter Dropdowns, Reset) */}
        <div className="appr-table-toolbar">
          <div className="appr-search-wrapper">
            <Search size={13} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search by request ID, company, type, requester..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <X size={12} color="#94a3b8" style={{ cursor: 'pointer' }} onClick={() => setSearchQuery('')} />
            )}
          </div>

          <div className="appr-filter-dropdowns">
            <select
              className="appr-select"
              value={selectedCompany}
              onChange={(e) => setSelectedCompany(e.target.value)}
            >
              <option value="All Companies">All Companies</option>
              <option value="Atirath Traders">Atirath Traders</option>
              <option value="Atirath Holdings">Atirath Holdings</option>
              <option value="Atirath Technologies">Atirath Technologies</option>
              <option value="Farm Vantara">Farm Vantara</option>
              <option value="Goeazymart">Goeazymart</option>
              <option value="Tri Energy Battery">Tri Energy Battery</option>
              <option value="Meera Reddy">Meera Reddy</option>
            </select>

            <select
              className="appr-select"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
            >
              <option value="All Approval Types">All Approval Types</option>
              <option value="Share Transfer">Share Transfer</option>
              <option value="Trade Settlement">Trade Settlement</option>
              <option value="Escrow Release">Escrow Release</option>
              <option value="New Investor">New Investor</option>
              <option value="Capital Increase">Capital Increase</option>
              <option value="Dividend Payout">Dividend Payout</option>
              <option value="Related Party Txn">Related Party Txn</option>
              <option value="Policy Update">Policy Update</option>
              <option value="Vendor Onboarding">Vendor Onboarding</option>
              <option value="System Access">System Access</option>
            </select>

            <select
              className="appr-select"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="All Status">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Under Review">Under Review</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>

            <select
              className="appr-select"
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
            >
              <option value="All Priority">All Priority</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Critical">Critical</option>
              <option value="Low">Low</option>
            </select>

            <button
              className="appr-reset-btn"
              type="button"
              onClick={handleResetFilters}
            >
              <RotateCcw size={12} />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Middle Section: Table + Details Split Grid */}
        <div className={`appr-split-grid ${!isDetailsOpen ? 'details-closed' : ''}`}>
          {/* Table Card */}
          <div className="appr-card appr-table-card">
            <div className="appr-table-wrapper">
              <table className="appr-table">
                <thead>
                  <tr>
                    <th style={{ width: '24px', textAlign: 'center' }}>#</th>
                    <th>Request ID</th>
                    <th>Date & Time</th>
                    <th>Approval Type</th>
                    <th>Company</th>
                    <th>Requested By</th>
                    <th>Amount / Details</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th style={{ width: '32px', textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApprovals.length === 0 ? (
                    <tr>
                      <td colSpan={10} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                        No approval requests found matching the criteria.
                      </td>
                    </tr>
                  ) : filteredApprovals.map((item, idx) => {
                    const isSelected = selectedApprovalId === item.id;

                    return (
                      <tr
                        key={item.id}
                        className={isSelected ? 'selected-row' : ''}
                        onClick={() => {
                          setSelectedApprovalId(item.id);
                          setIsDetailsOpen(true);
                        }}
                      >
                        <td style={{ color: '#64748b', textAlign: 'center', width: '24px' }}>{idx + 1}</td>
                        <td className="appr-req-id">{item.requestId}</td>
                        <td className="appr-datetime-cell">
                          <div>{item.dateTime.includes(',') ? item.dateTime.split(',')[0] : item.dateTime}</div>
                          {item.dateTime.includes(',') && (
                            <div className="appr-time-sub">{item.dateTime.split(',')[1]?.trim()}</div>
                          )}
                        </td>
                        <td>{item.approvalType}</td>
                        <td className="appr-cell-truncate" style={{ color: '#0f172a', fontWeight: 500 }} title={item.company}>
                          {item.company}
                        </td>
                        <td className="appr-cell-truncate" title={item.requestedBy}>
                          {item.requestedBy}
                        </td>
                        <td className="appr-amount-cell">
                          <div>{item.amountDetails.includes('(') ? item.amountDetails.split('(')[0]?.trim() : item.amountDetails}</div>
                          {item.amountDetails.includes('(') && (
                            <div className="appr-amount-sub">({item.amountDetails.split('(')[1]}</div>
                          )}
                        </td>
                        <td>
                          <span className={`appr-prio-badge ${getPriorityBadgeClass(item.priority)}`}>
                            {item.priority}
                          </span>
                        </td>
                        <td>
                          <span className={`appr-status-pill ${getStatusPillClass(item.status)}`}>
                            ● {item.status}
                          </span>
                        </td>
                        <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                          <button
                            className="appr-icon-btn"
                            title="View Details"
                            type="button"
                            onClick={() => {
                              setSelectedApprovalId(item.id);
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
            <div className="appr-table-footer">
              <div>
                Showing {filteredApprovals.length === 0 ? 0 : 1} to {filteredApprovals.length} of {approvalsList.length} requests
              </div>

              <div className="appr-pagination-controls">
                <button className="appr-page-btn" disabled>&lt;</button>
                <button className="appr-page-btn active">1</button>
                <button className="appr-page-btn">2</button>
                <button className="appr-page-btn">3</button>
                <button className="appr-page-btn">4</button>
                <button className="appr-page-btn">5</button>
                <span style={{ fontSize: '10px', color: '#94a3b8' }}>...</span>
                <button className="appr-page-btn">&gt;</button>

                <select className="appr-page-size-select" defaultValue="10">
                  <option value="10">10 / page</option>
                  <option value="25">25 / page</option>
                  <option value="50">50 / page</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right Side: Approval Request Details Card */}
          {isDetailsOpen && selectedApproval && selectedApproval.requestId && (
            <div className="appr-card appr-details-card">
              {/* Header */}
              <div className="appr-details-header">
                <h3>Approval Request Details</h3>
                <button
                  className="appr-close-btn"
                  title="Close panel"
                  type="button"
                  onClick={() => setIsDetailsOpen(false)}
                >
                  <X size={15} />
                </button>
              </div>

              {/* Banner Box */}
              <div className="appr-details-banner">
                <div className="appr-banner-icon">
                  <FileText size={16} />
                </div>
                <div className="appr-banner-meta">
                  <div className="appr-banner-top">
                    <span className="appr-banner-id">{selectedApproval.requestId}</span>
                    <span className={`appr-status-pill ${getStatusPillClass(selectedApproval.status)}`}>
                      ● {selectedApproval.status}
                    </span>
                  </div>
                  <span className="appr-banner-sub">{selectedApproval.approvalType} Request</span>
                  <span className="appr-banner-time">Requested on {selectedApproval.dateTime}</span>
                </div>
              </div>

              {/* Sub-Tabs */}
              <div className="appr-details-tabs">
                <button
                  className={`appr-dtab-btn ${activeDetailsTab === 'Details' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('Details')}
                >
                  Details
                </button>
                <button
                  className={`appr-dtab-btn ${activeDetailsTab === 'History' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('History')}
                >
                  History
                </button>
                <button
                  className={`appr-dtab-btn ${activeDetailsTab === 'Comments' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('Comments')}
                >
                  Comments (2)
                </button>
                <button
                  className={`appr-dtab-btn ${activeDetailsTab === 'Related Docs' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('Related Docs')}
                >
                  Related Docs (3)
                </button>
              </div>

              {/* Tab Content: Details */}
              {activeDetailsTab === 'Details' && (
                <>
                  <div className="appr-details-list">
                    <div className="appr-kv-row">
                      <span className="appr-kv-label">Approval Type</span>
                      <span className="appr-kv-val">{selectedApproval.approvalType}</span>
                    </div>

                    <div className="appr-kv-row">
                      <span className="appr-kv-label">Company</span>
                      <span className="appr-kv-val">{selectedApproval.companyFull || selectedApproval.company}</span>
                    </div>

                    <div className="appr-kv-row">
                      <span className="appr-kv-label">Requested By</span>
                      <span className="appr-kv-val">{selectedApproval.requestedBy}</span>
                    </div>

                    <div className="appr-kv-row">
                      <span className="appr-kv-label">Date & Time</span>
                      <span className="appr-kv-val">{selectedApproval.dateTime}</span>
                    </div>

                    <div className="appr-kv-row">
                      <span className="appr-kv-label">Shares</span>
                      <span className="appr-kv-val">{selectedApproval.shares || selectedApproval.amountDetails}</span>
                    </div>

                    <div className="appr-kv-row">
                      <span className="appr-kv-label">Shareholder</span>
                      <span className="appr-kv-val">{selectedApproval.shareholder || selectedApproval.requestedBy}</span>
                    </div>

                    <div className="appr-kv-row">
                      <span className="appr-kv-label">Transferee</span>
                      <span className="appr-kv-val" style={{ color: '#1d4ed8' }}>
                        {selectedApproval.transferee || 'Global Renewables Ltd'}
                      </span>
                    </div>

                    <div className="appr-kv-row">
                      <span className="appr-kv-label">Consideration</span>
                      <span className="appr-kv-val">{selectedApproval.consideration || selectedApproval.amountDetails}</span>
                    </div>

                    <div className="appr-kv-row">
                      <span className="appr-kv-label">Purpose</span>
                      <span className="appr-kv-val">{selectedApproval.purpose || 'Secondary market transfer'}</span>
                    </div>

                    <div className="appr-kv-row">
                      <span className="appr-kv-label">Priority</span>
                      <span className={`appr-prio-badge ${getPriorityBadgeClass(selectedApproval.priority)}`}>
                        {selectedApproval.priority}
                      </span>
                    </div>

                    <div className="appr-kv-row">
                      <span className="appr-kv-label">Status</span>
                      <span className={`appr-status-pill ${getStatusPillClass(selectedApproval.status)}`}>
                        ● {selectedApproval.status}
                      </span>
                    </div>
                  </div>

                  {/* Description Box */}
                  <div className="appr-desc-box">
                    <div className="appr-desc-label">Description</div>
                    <p className="appr-desc-content">
                      {selectedApproval.description || `Requesting approval for ${(selectedApproval.approvalType || '').toLowerCase()} across group entities.`}
                    </p>
                  </div>

                  {/* Attachments (3) Block */}
                  <div className="appr-attach-box">
                    <div className="appr-attach-header">
                      <span>Attachments (3)</span>
                      <span className="appr-attach-viewall" onClick={() => showToast('Displaying all 3 attachments')}>View All</span>
                    </div>

                    <div className="appr-attach-item">
                      <div className="appr-attach-left">
                        <FileText size={13} color="#ef4444" />
                        <span className="appr-attach-name">Share Transfer Agreement.pdf</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className="appr-attach-size">1.2 MB</span>
                        <Download size={12} color="#2563eb" style={{ cursor: 'pointer' }} onClick={() => showToast('Downloading Share Transfer Agreement.pdf')} />
                      </div>
                    </div>

                    <div className="appr-attach-item">
                      <div className="appr-attach-left">
                        <FileText size={13} color="#ef4444" />
                        <span className="appr-attach-name">Valuation Report.pdf</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className="appr-attach-size">2.4 MB</span>
                        <Download size={12} color="#2563eb" style={{ cursor: 'pointer' }} onClick={() => showToast('Downloading Valuation Report.pdf')} />
                      </div>
                    </div>

                    <div className="appr-attach-item">
                      <div className="appr-attach-left">
                        <FileText size={13} color="#f59e0b" />
                        <span className="appr-attach-name">KYC Documents.zip</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className="appr-attach-size">5.1 MB</span>
                        <Download size={12} color="#2563eb" style={{ cursor: 'pointer' }} onClick={() => showToast('Downloading KYC Documents.zip')} />
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Tab Content: History */}
              {activeDetailsTab === 'History' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '6px 0', fontSize: '10px' }}>
                  <div style={{ borderLeft: '2px solid #2563eb', paddingLeft: '8px', marginLeft: '4px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>Request Submitted</div>
                    <div style={{ fontSize: '9px', color: '#64748b' }}>{selectedApproval.dateTime} by {selectedApproval.requestedBy}</div>
                  </div>
                  <div style={{ borderLeft: '2px solid #94a3b8', paddingLeft: '8px', marginLeft: '4px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>Compliance Verified</div>
                    <div style={{ fontSize: '9px', color: '#64748b' }}>Automated rule engine check passed</div>
                  </div>
                </div>
              )}

              {/* Tab Content: Comments */}
              {activeDetailsTab === 'Comments' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '6px 0', fontSize: '10px' }}>
                  <div style={{ background: '#f8fafc', padding: '6px 8px', borderRadius: '6px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>Compliance Officer:</div>
                    <div style={{ color: '#475569', marginTop: '2px' }}>Lock-in verification completed. Ready for director sign-off.</div>
                  </div>
                  <div style={{ background: '#f8fafc', padding: '6px 8px', borderRadius: '6px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>Finance Head:</div>
                    <div style={{ color: '#475569', marginTop: '2px' }}>Valuation threshold matches board approved limits.</div>
                  </div>
                </div>
              )}

              {/* Tab Content: Related Docs */}
              {activeDetailsTab === 'Related Docs' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '6px 0', fontSize: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 6px', background: '#f8fafc', borderRadius: '4px' }}>
                    <span>Board_Resolution_2026.pdf</span>
                    <Download size={12} color="#2563eb" style={{ cursor: 'pointer' }} onClick={() => showToast('Downloading Board_Resolution_2026.pdf')} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 6px', background: '#f8fafc', borderRadius: '4px' }}>
                    <span>Statutory_Allotment_Filing.pdf</span>
                    <Download size={12} color="#2563eb" style={{ cursor: 'pointer' }} onClick={() => showToast('Downloading Statutory_Allotment_Filing.pdf')} />
                  </div>
                </div>
              )}

              {/* Bottom Action Buttons */}
              <div className="appr-details-actions">
                <button
                  className="appr-btn-approve"
                  type="button"
                  onClick={handleApprove}
                >
                  <Check size={13} />
                  <span>Approve</span>
                </button>

                <button
                  className="appr-btn-reject"
                  type="button"
                  onClick={handleReject}
                >
                  <X size={13} />
                  <span>Reject</span>
                </button>

                <button
                  className="appr-btn-outline"
                  type="button"
                  onClick={() => showToast(`Information request sent to ${selectedApproval.requestedBy}`)}
                >
                  <span>Request Info</span>
                </button>

                <button
                  className="appr-btn-outline"
                  type="button"
                  onClick={() => showToast(`Additional audit actions for ${selectedApproval.requestId}`)}
                >
                  <span>More</span>
                  <ChevronDown size={11} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom 2 Charts */}
        <div className="appr-charts-row">
          {/* Chart 1: Approvals by Type */}
          <div className="appr-chart-card">
            <div className="appr-chart-header">
              <div className="appr-chart-title">
                <FileText size={15} color="#2563eb" />
                <span>Approvals by Type</span>
              </div>
            </div>

            {approvalsList.length > 0 ? (
              <div className="appr-donut-container" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
                  {Object.entries(
                    approvalsList.reduce((acc: Record<string, number>, curr: any) => {
                      const type = curr.type || curr.category || 'Other';
                      acc[type] = (acc[type] || 0) + 1;
                      return acc;
                    }, {})
                  ).map(([type, count], idx) => {
                    const pct = Math.round((count / approvalsList.length) * 100);
                    return (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                        <span style={{ color: '#334155' }}>{type}</span>
                        <span style={{ fontWeight: 600, color: '#0f172a' }}>{count} ({pct}%)</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b', fontSize: '13px' }}>
                No approvals data available
              </div>
            )}
          </div>

          {/* Chart 2: Approval Trend */}
          <div className="appr-chart-card">
            <div className="appr-chart-header">
              <div className="appr-chart-title">
                <BarChart2 size={15} color="#2563eb" />
                <span>Approval Trend</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b', fontSize: '13px' }}>
              No approval trend data available
            </div>
          </div>
        </div>
      </div>

      {/* Modal: New Approval */}
      {isNewApprovalModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.45)',
          backdropFilter: 'blur(3px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '16px'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '10px',
            width: '100%',
            maxWidth: '460px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            overflow: 'hidden'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 16px',
              borderBottom: '1px solid #e2e8f0',
              backgroundColor: '#f8fafc'
            }}>
              <h3 style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>
                Create New Approval Request
              </h3>
              <button
                onClick={() => setIsNewApprovalModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleNewApprovalSubmit} style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                  Approval Type *
                </label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '6px 10px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    fontSize: '11.5px',
                    outline: 'none',
                    backgroundColor: '#ffffff'
                  }}
                >
                  <option value="Share Transfer">Share Transfer</option>
                  <option value="Trade Settlement">Trade Settlement</option>
                  <option value="Escrow Release">Escrow Release</option>
                  <option value="New Investor">New Investor</option>
                  <option value="Capital Increase">Capital Increase</option>
                  <option value="Dividend Payout">Dividend Payout</option>
                  <option value="Related Party Txn">Related Party Txn</option>
                  <option value="Policy Update">Policy Update</option>
                  <option value="Vendor Onboarding">Vendor Onboarding</option>
                  <option value="System Access">System Access</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                  Company *
                </label>
                <select
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '6px 10px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    fontSize: '11.5px',
                    outline: 'none',
                    backgroundColor: '#ffffff'
                  }}
                >
                  <option value="Atirath Traders">Atirath Traders</option>
                  <option value="Atirath Holdings">Atirath Holdings</option>
                  <option value="Atirath Technologies">Atirath Technologies</option>
                  <option value="Farm Vantara">Farm Vantara</option>
                  <option value="Goeazymart">Goeazymart</option>
                  <option value="Tri Energy Battery">Tri Energy Battery</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                  Requested By *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Kumar"
                  value={newRequester}
                  onChange={(e) => setNewRequester(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '6px 10px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    fontSize: '11.5px',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                  Amount / Details
                </label>
                <input
                  type="text"
                  placeholder="e.g. 50,000 shares or ₹ 75,00,000"
                  value={newDetails}
                  onChange={(e) => setNewDetails(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '6px 10px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    fontSize: '11.5px',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                  Priority
                </label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as any)}
                  style={{
                    width: '100%',
                    padding: '6px 10px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    fontSize: '11.5px',
                    outline: 'none',
                    backgroundColor: '#ffffff'
                  }}
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Critical">Critical</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={() => setIsNewApprovalModalOpen(false)}
                  style={{
                    padding: '6px 12px',
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: 600,
                    color: '#475569',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '6px 14px',
                    border: 'none',
                    background: '#1d4ed8',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: 600,
                    color: '#ffffff',
                    cursor: 'pointer'
                  }}
                >
                  Submit Approval Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Approvals;
