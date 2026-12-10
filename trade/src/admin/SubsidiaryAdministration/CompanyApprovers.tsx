import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  ChevronDown, 
  Search, 
  MoreVertical, 
  X, 
  ArrowUp, 
  ArrowDown,
  Users, 
  ShieldCheck, 
  PauseCircle, 
  FileCheck,
  PieChart as PieChartIcon, 
  BarChart2, 
  Edit2, 
  Power
} from 'lucide-react';
import Header from '../../components/Header';
import { adminSubsidiaryApi } from '../adminApi';
import '../../adminstyle/subsidarystyle/CompanyApprovers.css';

interface ApproverItem {
  id: number;
  initials: string;
  avatarBg: string;
  name: string;
  designation: string;
  department: string;
  approvalTypes: string;
  approvalLimit: string;
  status: 'Active' | 'Inactive';
  email: string;
  phone: string;
  effectiveFrom: string;
  createdBy: string;
  createdOn: string;
  lastUpdated: string;
  remarks: string;
}

const CompanyApprovers: React.FC = () => {
  const [selectedSubsidiary, setSelectedSubsidiary] = useState('Atirath Holdings');
  const [activeTab, setActiveTab] = useState<'All Approvers' | 'By Department' | 'By Approval Type' | 'Inactive'>('All Approvers');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedApproverId, setSelectedApproverId] = useState<number>(1);
  const [isDetailsOpen, setIsDetailsOpen] = useState(true);
  const [activeDetailsTab, setActiveDetailsTab] = useState<'Details' | 'Approval Limits' | 'Approval Types' | 'History'>('Details');
  const [selectedRowIds, setSelectedRowIds] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Approver Modal State
  const [newName, setNewName] = useState('');
  const [newDesignation, setNewDesignation] = useState('');
  const [newDepartment, setNewDepartment] = useState('Board');
  const [newApprovalTypes, setNewApprovalTypes] = useState('All Types');
  const [newApprovalLimit, setNewApprovalLimit] = useState('Unlimited');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');

  const mapApprover = (a: any): ApproverItem => ({
    id: a.number || Number(a.id) || 1,
    name: a.approverName || a.name || '',
    initials: a.initials || 'AP',
    avatarBg: a.avatarBg || '#2563eb',
    designation: a.roleOrDesignation || a.designation || '',
    department: a.department || '',
    approvalTypes: a.approvalTypes || '',
    approvalLimit: a.approvalLimit || 'Unlimited',
    status: a.status || 'Active',
    email: a.email || `${(a.approverName || a.name || 'approver').toLowerCase().replace(/\s+/g, '.')}@atirathholdings.com`,
    phone: a.phone || '+91 98765 43210',
    effectiveFrom: a.effectiveFrom || '01 Jan 2025',
    createdBy: a.createdBy || 'Admin User',
    createdOn: a.createdOn || '10 Dec 2024, 11:30 AM',
    lastUpdated: a.lastUpdated || '15 Sep 2026, 04:20 PM',
    remarks: a.remarks || 'Standard approver authorization.'
  });

  const [approversList, setApproversList] = useState<ApproverItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminSubsidiaryApi.getCompanyApprovers(selectedSubsidiary).then((data: any) => {
      if (isMounted && data?.approvers) {
        setApproversList(data.approvers.map(mapApprover));
      }
    });
    return () => { isMounted = false; };
  }, [selectedSubsidiary]);

  const [initialApproversDummy] = useState<ApproverItem[]>([
    {
      id: 1,
      initials: 'RB',
      avatarBg: '#2563eb',
      name: 'Ramesh Kumar',
      designation: 'Managing Director',
      department: 'Board',
      approvalTypes: 'All Types',
      approvalLimit: 'Unlimited',
      status: 'Active',
      email: 'ramesh.kumar@atirathholdings.com',
      phone: '+91 98765 43210',
      effectiveFrom: '01 Jan 2025',
      createdBy: 'Admin User',
      createdOn: '10 Dec 2024, 11:30 AM',
      lastUpdated: '15 Sep 2026, 04:20 PM',
      remarks: 'Primary approver for all major corporate actions.'
    },
    {
      id: 2,
      initials: 'PV',
      avatarBg: '#7c3aed',
      name: 'Priya Verma',
      designation: 'Director - Finance',
      department: 'Finance',
      approvalTypes: 'Share Issuance, Buyback',
      approvalLimit: '50,00,00,000',
      status: 'Active',
      email: 'priya.verma@atirathholdings.com',
      phone: '+91 98765 43211',
      effectiveFrom: '01 Jan 2025',
      createdBy: 'Admin User',
      createdOn: '12 Dec 2024, 02:15 PM',
      lastUpdated: '18 Aug 2026, 01:45 PM',
      remarks: 'Oversees large financial issuances and capital returns.'
    },
    {
      id: 3,
      initials: 'AS',
      avatarBg: '#db2777',
      name: 'Amit Singh',
      designation: 'Director - Legal',
      department: 'Legal',
      approvalTypes: 'Share Transfer, Compliance',
      approvalLimit: '25,00,00,000',
      status: 'Active',
      email: 'amit.singh@atirathholdings.com',
      phone: '+91 98765 43212',
      effectiveFrom: '01 Jan 2025',
      createdBy: 'Admin User',
      createdOn: '15 Dec 2024, 09:45 AM',
      lastUpdated: '10 Sep 2026, 11:20 AM',
      remarks: 'Ensures legal due diligence on share transfers.'
    },
    {
      id: 4,
      initials: 'MR',
      avatarBg: '#059669',
      name: 'Meera Reddy',
      designation: 'Chief Operating Officer',
      department: 'Operations',
      approvalTypes: 'ESOP, Employee Transfer',
      approvalLimit: '10,00,00,000',
      status: 'Active',
      email: 'meera.reddy@atirathholdings.com',
      phone: '+91 98765 43213',
      effectiveFrom: '01 Jan 2025',
      createdBy: 'Admin User',
      createdOn: '18 Dec 2024, 04:30 PM',
      lastUpdated: '12 Jul 2026, 03:15 PM',
      remarks: 'Administers internal employee share pools.'
    },
    {
      id: 5,
      initials: 'DB',
      avatarBg: '#10b981',
      name: 'David Brown',
      designation: 'Independent Director',
      department: 'Board',
      approvalTypes: 'Strategic Issuance, M&A',
      approvalLimit: 'Unlimited',
      status: 'Active',
      email: 'david.brown@atirathholdings.com',
      phone: '+91 98765 43214',
      effectiveFrom: '01 Jan 2025',
      createdBy: 'Admin User',
      createdOn: '20 Dec 2024, 10:00 AM',
      lastUpdated: '05 Jun 2026, 05:00 PM',
      remarks: 'Board level oversight on mergers and acquisitions.'
    },
    {
      id: 6,
      initials: 'SK',
      avatarBg: '#0891b2',
      name: 'Suresh K',
      designation: 'Company Secretary',
      department: 'Compliance',
      approvalTypes: 'All Types (Compliance)',
      approvalLimit: '5,00,00,000',
      status: 'Active',
      email: 'suresh.k@atirathholdings.com',
      phone: '+91 98765 43215',
      effectiveFrom: '01 Jan 2025',
      createdBy: 'Admin User',
      createdOn: '02 Jan 2025, 03:20 PM',
      lastUpdated: '22 Aug 2026, 09:10 AM',
      remarks: 'Regulatory filings and statutory compliance confirmations.'
    },
    {
      id: 7,
      initials: 'NP',
      avatarBg: '#ea580c',
      name: 'Neha Patel',
      designation: 'VP - Investments',
      department: 'Strategy',
      approvalTypes: 'Series A, B Issuance',
      approvalLimit: '20,00,00,000',
      status: 'Inactive',
      email: 'neha.patel@atirathholdings.com',
      phone: '+91 98765 43216',
      effectiveFrom: '01 Jan 2025',
      createdBy: 'Admin User',
      createdOn: '05 Jan 2025, 11:00 AM',
      lastUpdated: '01 Sep 2026, 02:40 PM',
      remarks: 'On temporary sabbatical, approvals delegated to Amit Singh.'
    },
    {
      id: 8,
      initials: 'LK',
      avatarBg: '#4f46e5',
      name: 'Lokesh Kumar',
      designation: 'Finance Manager',
      department: 'Finance',
      approvalTypes: 'Routine Transfers',
      approvalLimit: '1,00,00,000',
      status: 'Inactive',
      email: 'lokesh.kumar@atirathholdings.com',
      phone: '+91 98765 43217',
      effectiveFrom: '01 Jan 2025',
      createdBy: 'Admin User',
      createdOn: '08 Jan 2025, 01:15 PM',
      lastUpdated: '28 Aug 2026, 04:55 PM',
      remarks: 'Pending profile re-certification.'
    }
  ]);

  // Tab Filtering
  const filteredApprovers = (approversList || []).filter((item) => {
    const q = (searchQuery || '').toLowerCase();
    const name = (item.name || (item as any).approverName || '').toLowerCase();
    const desig = (item.designation || (item as any).roleOrDesignation || '').toLowerCase();
    const dept = (item.department || '').toLowerCase();
    const types = (item.approvalTypes || '').toLowerCase();
    const matchesSearch = name.includes(q) || desig.includes(q) || dept.includes(q) || types.includes(q);

    if (!matchesSearch) return false;

    if (activeTab === 'Inactive') return item.status === 'Inactive';
    if (activeTab === 'By Department') return true; // show all grouped
    if (activeTab === 'By Approval Type') return true; // show all grouped
    return true; // All Approvers
  });

  const selectedApprover = (approversList && approversList.find(a => a.id === selectedApproverId)) || approversList[0] || ({} as ApproverItem);

  // Selection handlers
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedRowIds(filteredApprovers.map(a => a.id));
    } else {
      setSelectedRowIds([]);
    }
  };

  const handleRowCheckbox = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedRowIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleAddApproverSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const newId = approversList.length + 1;
    const names = newName.trim().split(' ');
    const initials = names.length > 1 
      ? `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase()
      : newName.slice(0, 2).toUpperCase();

    const newApprover: ApproverItem = {
      id: newId,
      initials,
      avatarBg: '#2563eb',
      name: newName,
      designation: newDesignation || 'Officer',
      department: newDepartment,
      approvalTypes: newApprovalTypes,
      approvalLimit: newApprovalLimit,
      status: 'Active',
      email: newEmail || `${newName.toLowerCase().replace(/\s+/g, '.')}@atirathholdings.com`,
      phone: newPhone || '+91 98765 43299',
      effectiveFrom: '27 Oct 2026',
      createdBy: 'Admin User',
      createdOn: '27 Oct 2026, 05:00 PM',
      lastUpdated: '27 Oct 2026, 05:00 PM',
      remarks: 'Newly added approver authority.'
    };

    setApproversList([newApprover, ...approversList]);
    setSelectedApproverId(newId);
    setIsAddModalOpen(false);
    setNewName('');
    setNewDesignation('');
    setNewEmail('');
    setNewPhone('');
  };

  return (
    <div className="ca-container">
      {/* Top Application Header */}
      <Header />

      <div className="ca-content">
        {/* Title Area */}
        <div className="ca-header-row">
          <div className="ca-title-area">
            <h1>Company Approvers</h1>
            <p>Manage approval authorities for share issuances, transfers, corporate actions and other key transactions.</p>
          </div>

          {/* Right Action Controls */}
          <div className="ca-actions-area">
            <button className="ca-select-btn" type="button">
              <span>{selectedSubsidiary}</span>
              <ChevronDown size={14} />
            </button>

            <div className="ca-status-pill">
              <span className="ca-status-dot"></span>
              <span>Active</span>
              <ChevronDown size={13} style={{ marginLeft: 2 }} />
            </div>

            <button 
              className="ca-btn-add"
              onClick={() => setIsAddModalOpen(true)}
              type="button"
            >
              <Plus size={15} />
              <span>Add Approver</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Top Stat Cards */}
        <div className="ca-kpi-grid">
          {/* Total Approvers */}
          <div className="ca-kpi-card card-blue">
            <div className="ca-kpi-icon-box blue">
              <Users size={22} />
            </div>
            <div className="ca-kpi-info">
              <span className="ca-kpi-title">Total Approvers</span>
              <span className="ca-kpi-value">8</span>
              <div className="ca-kpi-trend">
                <ArrowUp size={12} />
                <span>+14%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Active Approvers */}
          <div className="ca-kpi-card card-green">
            <div className="ca-kpi-icon-box green">
              <ShieldCheck size={22} />
            </div>
            <div className="ca-kpi-info">
              <span className="ca-kpi-title">Active Approvers</span>
              <span className="ca-kpi-value">6</span>
              <div className="ca-kpi-trend">
                <ArrowUp size={12} />
                <span>+20%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Inactive Approvers */}
          <div className="ca-kpi-card card-rose">
            <div className="ca-kpi-icon-box rose">
              <PauseCircle size={22} />
            </div>
            <div className="ca-kpi-info">
              <span className="ca-kpi-title">Inactive Approvers</span>
              <span className="ca-kpi-value">2</span>
              <div className="ca-kpi-trend negative">
                <ArrowDown size={12} />
                <span>-33%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Approval Workflows */}
          <div className="ca-kpi-card card-blue-alt">
            <div className="ca-kpi-icon-box blue">
              <FileCheck size={22} />
            </div>
            <div className="ca-kpi-info">
              <span className="ca-kpi-title">Approval Workflows</span>
              <span className="ca-kpi-value">5</span>
              <div className="ca-kpi-trend">
                <ArrowUp size={12} />
                <span>+25%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Top Section: Table (Left) + Approver Details (Right) Equal Height Grid */}
        <div className={`ca-table-details-grid ${!isDetailsOpen ? 'details-closed' : ''}`}>
          
          {/* Left: Table Card */}
          <div className="ca-card ca-table-card">
            {/* Header: Tabs & Search / Filter */}
            <div className="ca-card-header">
              <div className="ca-tabs-nav">
                <button 
                  className={`ca-tab-btn ${activeTab === 'All Approvers' ? 'active' : ''}`}
                  onClick={() => setActiveTab('All Approvers')}
                >
                  All Approvers ({approversList.length})
                </button>
                <button 
                  className={`ca-tab-btn ${activeTab === 'By Department' ? 'active' : ''}`}
                  onClick={() => setActiveTab('By Department')}
                >
                  By Department (5)
                </button>
                <button 
                  className={`ca-tab-btn ${activeTab === 'By Approval Type' ? 'active' : ''}`}
                  onClick={() => setActiveTab('By Approval Type')}
                >
                  By Approval Type (5)
                </button>
                <button 
                  className={`ca-tab-btn ${activeTab === 'Inactive' ? 'active' : ''}`}
                  onClick={() => setActiveTab('Inactive')}
                >
                  Inactive (2)
                </button>
              </div>

              <div className="ca-table-controls">
                <div className="ca-search-box">
                  <Search size={13} />
                  <input 
                    type="text" 
                    placeholder="Search by name, role, department..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Table Data */}
            <div className="ca-table-wrapper">
              <table className="ca-table">
                <thead>
                  <tr>
                    <th className="ca-th-num">#</th>
                    <th>Approver Name</th>
                    <th>Role / Designation</th>
                    <th>Department</th>
                    <th>Approval Types</th>
                    <th>Approval Limit (₹)</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApprovers.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                        No approvers found
                      </td>
                    </tr>
                  ) : (
                    filteredApprovers.map((item, idx) => {
                      const isSelected = selectedApproverId === item.id;

                      return (
                        <tr 
                          key={item.id} 
                          className={`${isSelected ? 'selected-row' : ''}`}
                          onClick={() => {
                            setSelectedApproverId(item.id);
                            if (!isDetailsOpen) setIsDetailsOpen(true);
                          }}
                        >
                          <td className="ca-td-num">{idx + 1}</td>
                          <td>
                            <div className="ca-user-cell">
                              <div 
                                className="ca-avatar-circle" 
                                style={{ backgroundColor: item.avatarBg }}
                              >
                                {item.initials}
                              </div>
                              <span className="ca-user-name">{item.name}</span>
                            </div>
                          </td>
                          <td>
                            <span className="ca-role-text">{item.designation}</span>
                          </td>
                          <td>
                            <span className="ca-dept-text">{item.department}</span>
                          </td>
                          <td>
                            {item.approvalTypes === 'All Types' ? (
                              <span className="ca-type-badge-all">All Types</span>
                            ) : (
                              <span className="ca-type-text">{item.approvalTypes}</span>
                            )}
                          </td>
                          <td>
                            <span className="ca-limit-text">{item.approvalLimit}</span>
                          </td>
                          <td>
                            <span className={`ca-status-badge ${item.status === 'Active' ? 'active' : 'inactive'}`}>
                              {item.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <button 
                              className="ca-btn-more" 
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedApproverId(item.id);
                              }}
                              title="Actions"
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
            </div>

            {/* Table Footer */}
            <div className="ca-table-footer">
              <div>
                Showing {filteredApprovers.length === 0 ? 0 : 1} to {filteredApprovers.length} of {approversList.length} approvers
              </div>

              <div className="ca-pagination-controls">
                <div className="ca-page-btns">
                  <button 
                    className="ca-page-btn" 
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  >
                    &lt;
                  </button>
                  <button className="ca-page-btn active">1</button>
                  <button 
                    className="ca-page-btn" 
                    disabled={true}
                  >
                    &gt;
                  </button>
                </div>

                <select className="ca-page-size-select" defaultValue="10">
                  <option value="10">10 / page</option>
                  <option value="25">25 / page</option>
                  <option value="50">50 / page</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right: Approver Details Card (Equal Height) */}
          {isDetailsOpen && selectedApprover && selectedApprover.name && (
            <div className="ca-card ca-details-card">
              <div className="ca-details-body">
                {/* Top Header */}
                <div className="ca-details-header">
                  <h3>Approver Details</h3>
                  <button 
                    className="ca-close-btn" 
                    onClick={() => setIsDetailsOpen(false)}
                    title="Close"
                    type="button"
                  >
                    <X size={15} />
                  </button>
                </div>

                {/* Profile Banner Box */}
                <div className="ca-details-user-box">
                  <div 
                    className="ca-details-avatar"
                    style={{ backgroundColor: selectedApprover.avatarBg }}
                  >
                    {selectedApprover.initials}
                  </div>
                  <div className="ca-details-user-meta">
                    <div className="ca-user-meta-top">
                      <span className="ca-details-name">{selectedApprover.name}</span>
                      <span className={`ca-status-pill-small ${selectedApprover.status === 'Active' ? 'active' : 'inactive'}`}>
                        ● {selectedApprover.status}
                      </span>
                    </div>
                    <span className="ca-details-subtitle">{selectedApprover.designation} | {selectedApprover.department}</span>
                  </div>
                </div>

                {/* Sub-Tabs */}
                <div className="ca-details-tabs">
                  <button 
                    className={`ca-dtab-btn ${activeDetailsTab === 'Details' ? 'active' : ''}`}
                    onClick={() => setActiveDetailsTab('Details')}
                  >
                    Details
                  </button>
                  <button 
                    className={`ca-dtab-btn ${activeDetailsTab === 'Approval Limits' ? 'active' : ''}`}
                    onClick={() => setActiveDetailsTab('Approval Limits')}
                  >
                    Approval Limits
                  </button>
                  <button 
                    className={`ca-dtab-btn ${activeDetailsTab === 'Approval Types' ? 'active' : ''}`}
                    onClick={() => setActiveDetailsTab('Approval Types')}
                  >
                    Approval Types
                  </button>
                  <button 
                    className={`ca-dtab-btn ${activeDetailsTab === 'History' ? 'active' : ''}`}
                    onClick={() => setActiveDetailsTab('History')}
                  >
                    History
                  </button>
                </div>

                {/* Key-Value Details List */}
                <div className="ca-details-list">
                  <div className="ca-kv-row">
                    <span className="ca-kv-label">Full Name</span>
                    <span className="ca-kv-value">{selectedApprover.name}</span>
                  </div>

                  <div className="ca-kv-row">
                    <span className="ca-kv-label">Designation</span>
                    <span className="ca-kv-value">{selectedApprover.designation}</span>
                  </div>

                  <div className="ca-kv-row">
                    <span className="ca-kv-label">Department</span>
                    <span className="ca-kv-value">{selectedApprover.department}</span>
                  </div>

                  <div className="ca-kv-row">
                    <span className="ca-kv-label">Email</span>
                    <span className="ca-kv-value email">{selectedApprover.email}</span>
                  </div>

                  <div className="ca-kv-row">
                    <span className="ca-kv-label">Phone</span>
                    <span className="ca-kv-value">{selectedApprover.phone}</span>
                  </div>

                  <div className="ca-kv-row">
                    <span className="ca-kv-label">Approval Limit</span>
                    <span className="ca-kv-value">{selectedApprover.approvalLimit}</span>
                  </div>

                  <div className="ca-kv-row">
                    <span className="ca-kv-label">Approval Types</span>
                    <span className="ca-kv-value">{selectedApprover.approvalTypes}</span>
                  </div>

                  <div className="ca-kv-row">
                    <span className="ca-kv-label">Effective From</span>
                    <span className="ca-kv-value">{selectedApprover.effectiveFrom}</span>
                  </div>

                  <div className="ca-kv-row">
                    <span className="ca-kv-label">Status</span>
                    <span className={`ca-status-pill-small ${selectedApprover.status === 'Active' ? 'active' : 'inactive'}`}>
                      ● {selectedApprover.status}
                    </span>
                  </div>

                  <div className="ca-kv-row">
                    <span className="ca-kv-label">Created By</span>
                    <span className="ca-kv-value">{selectedApprover.createdBy}</span>
                  </div>

                  <div className="ca-kv-row">
                    <span className="ca-kv-label">Created On</span>
                    <span className="ca-kv-value">{selectedApprover.createdOn}</span>
                  </div>

                  <div className="ca-kv-row">
                    <span className="ca-kv-label">Last Updated</span>
                    <span className="ca-kv-value">{selectedApprover.lastUpdated}</span>
                  </div>

                  <div className="ca-kv-row">
                    <span className="ca-kv-label">Remarks</span>
                    <span className="ca-kv-value" style={{ color: '#475569' }}>
                      {selectedApprover.remarks}
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Action Buttons */}
              <div className="ca-details-actions">
                <button className="ca-btn-edit-approver" type="button">
                  <Edit2 size={12} />
                  <span>Edit</span>
                </button>

                <button className="ca-btn-deact-approver" type="button">
                  <Power size={12} />
                  <span>Deactivate</span>
                </button>

                <button className="ca-btn-more-approver" type="button">
                  <span>More</span>
                  <ChevronDown size={12} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom 3 Analytics Cards (Full Width Row) */}
        <div className="ca-analytics-row">
              {/* Card 1: Approvers by Department */}
              <div className="ca-chart-card">
                <div className="ca-chart-header">
                  <PieChartIcon size={14} className="ca-chart-icon" />
                  <h3>Approvers by Department</h3>
                </div>

                <div className="ca-donut-container">
                  <div className="ca-donut-svg-wrapper">
                    <svg viewBox="0 0 100 100">
                      {/* Donut Segments for Department */}
                      {/* Board: 25% (stroke-dasharray="25 75", offset 25) */}
                      <circle cx="50" cy="50" r="38" fill="none" stroke="#2563eb" strokeWidth="16" strokeDasharray="25 75" strokeDashoffset="25" />
                      {/* Finance: 25% (offset 0) */}
                      <circle cx="50" cy="50" r="38" fill="none" stroke="#a855f7" strokeWidth="16" strokeDasharray="25 75" strokeDashoffset="0" />
                      {/* Legal: 12.5% (offset -25) */}
                      <circle cx="50" cy="50" r="38" fill="none" stroke="#ec4899" strokeWidth="16" strokeDasharray="12.5 87.5" strokeDashoffset="-25" />
                      {/* Operations: 12.5% (offset -37.5) */}
                      <circle cx="50" cy="50" r="38" fill="none" stroke="#10b981" strokeWidth="16" strokeDasharray="12.5 87.5" strokeDashoffset="-37.5" />
                      {/* Compliance: 12.5% (offset -50) */}
                      <circle cx="50" cy="50" r="38" fill="none" stroke="#06b6d4" strokeWidth="16" strokeDasharray="12.5 87.5" strokeDashoffset="-50" />
                      {/* Strategy: 12.5% (offset -62.5) */}
                      <circle cx="50" cy="50" r="38" fill="none" stroke="#f97316" strokeWidth="16" strokeDasharray="12.5 87.5" strokeDashoffset="-62.5" />
                      
                      <text x="50" y="46" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">8</text>
                      <text x="50" y="58" textAnchor="middle" fontSize="7" fill="#64748b">Approvers</text>
                    </svg>
                  </div>

                  <div className="ca-donut-legend-col">
                    <div className="ca-legend-row">
                      <div className="ca-legend-left">
                        <span className="ca-legend-dot" style={{ backgroundColor: '#2563eb' }}></span>
                        <span className="ca-legend-name">Board</span>
                      </div>
                      <span className="ca-legend-val">25.0% (2)</span>
                    </div>
                    <div className="ca-legend-row">
                      <div className="ca-legend-left">
                        <span className="ca-legend-dot" style={{ backgroundColor: '#a855f7' }}></span>
                        <span className="ca-legend-name">Finance</span>
                      </div>
                      <span className="ca-legend-val">25.0% (2)</span>
                    </div>
                    <div className="ca-legend-row">
                      <div className="ca-legend-left">
                        <span className="ca-legend-dot" style={{ backgroundColor: '#ec4899' }}></span>
                        <span className="ca-legend-name">Legal</span>
                      </div>
                      <span className="ca-legend-val">12.5% (1)</span>
                    </div>
                    <div className="ca-legend-row">
                      <div className="ca-legend-left">
                        <span className="ca-legend-dot" style={{ backgroundColor: '#10b981' }}></span>
                        <span className="ca-legend-name">Operations</span>
                      </div>
                      <span className="ca-legend-val">12.5% (1)</span>
                    </div>
                    <div className="ca-legend-row">
                      <div className="ca-legend-left">
                        <span className="ca-legend-dot" style={{ backgroundColor: '#06b6d4' }}></span>
                        <span className="ca-legend-name">Compliance</span>
                      </div>
                      <span className="ca-legend-val">12.5% (1)</span>
                    </div>
                    <div className="ca-legend-row">
                      <div className="ca-legend-left">
                        <span className="ca-legend-dot" style={{ backgroundColor: '#f97316' }}></span>
                        <span className="ca-legend-name">Strategy</span>
                      </div>
                      <span className="ca-legend-val">12.5% (1)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 2: Approvers by Approval Type */}
              <div className="ca-chart-card">
                <div className="ca-chart-header">
                  <PieChartIcon size={14} className="ca-chart-icon" />
                  <h3>Approvers by Approval Type</h3>
                </div>

                <div className="ca-donut-container">
                  <div className="ca-donut-svg-wrapper">
                    <svg viewBox="0 0 100 100">
                      {/* Donut Segments for Approval Types */}
                      {/* Share Issuance: 25% (stroke-dasharray="25 75", offset 25) */}
                      <circle cx="50" cy="50" r="38" fill="none" stroke="#2563eb" strokeWidth="16" strokeDasharray="25 75" strokeDashoffset="25" />
                      {/* Share Transfer: 25% (offset 0) */}
                      <circle cx="50" cy="50" r="38" fill="none" stroke="#06b6d4" strokeWidth="16" strokeDasharray="25 75" strokeDashoffset="0" />
                      {/* ESOP: 12.5% (offset -25) */}
                      <circle cx="50" cy="50" r="38" fill="none" stroke="#10b981" strokeWidth="16" strokeDasharray="12.5 87.5" strokeDashoffset="-25" />
                      {/* Strategic Issuance: 12.5% (offset -37.5) */}
                      <circle cx="50" cy="50" r="38" fill="none" stroke="#eab308" strokeWidth="16" strokeDasharray="12.5 87.5" strokeDashoffset="-37.5" />
                      {/* Routine Transfer: 12.5% (offset -50) */}
                      <circle cx="50" cy="50" r="38" fill="none" stroke="#f97316" strokeWidth="16" strokeDasharray="12.5 87.5" strokeDashoffset="-50" />
                      {/* Others: 12.5% (offset -62.5) */}
                      <circle cx="50" cy="50" r="38" fill="none" stroke="#f43f5e" strokeWidth="16" strokeDasharray="12.5 87.5" strokeDashoffset="-62.5" />
                      
                      <text x="50" y="46" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">8</text>
                      <text x="50" y="58" textAnchor="middle" fontSize="7" fill="#64748b">Approvers</text>
                    </svg>
                  </div>

                  <div className="ca-donut-legend-col">
                    <div className="ca-legend-row">
                      <div className="ca-legend-left">
                        <span className="ca-legend-dot" style={{ backgroundColor: '#2563eb' }}></span>
                        <span className="ca-legend-name">Share Issuance</span>
                      </div>
                      <span className="ca-legend-val">25.0% (2)</span>
                    </div>
                    <div className="ca-legend-row">
                      <div className="ca-legend-left">
                        <span className="ca-legend-dot" style={{ backgroundColor: '#06b6d4' }}></span>
                        <span className="ca-legend-name">Share Transfer</span>
                      </div>
                      <span className="ca-legend-val">25.0% (2)</span>
                    </div>
                    <div className="ca-legend-row">
                      <div className="ca-legend-left">
                        <span className="ca-legend-dot" style={{ backgroundColor: '#10b981' }}></span>
                        <span className="ca-legend-name">ESOP</span>
                      </div>
                      <span className="ca-legend-val">12.5% (1)</span>
                    </div>
                    <div className="ca-legend-row">
                      <div className="ca-legend-left">
                        <span className="ca-legend-dot" style={{ backgroundColor: '#eab308' }}></span>
                        <span className="ca-legend-name">Strategic Issuance</span>
                      </div>
                      <span className="ca-legend-val">12.5% (1)</span>
                    </div>
                    <div className="ca-legend-row">
                      <div className="ca-legend-left">
                        <span className="ca-legend-dot" style={{ backgroundColor: '#f97316' }}></span>
                        <span className="ca-legend-name">Routine Transfer</span>
                      </div>
                      <span className="ca-legend-val">12.5% (1)</span>
                    </div>
                    <div className="ca-legend-row">
                      <div className="ca-legend-left">
                        <span className="ca-legend-dot" style={{ backgroundColor: '#f43f5e' }}></span>
                        <span className="ca-legend-name">Others</span>
                      </div>
                      <span className="ca-legend-val">12.5% (1)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3: Approval Limit Distribution */}
              <div className="ca-chart-card">
                <div className="ca-chart-header">
                  <BarChart2 size={14} className="ca-chart-icon" />
                  <h3>Approval Limit Distribution</h3>
                </div>

                <div className="ca-barchart-wrapper">
                  <div className="ca-y-axis-title">No. of Approvers</div>
                  
                  <div className="ca-barchart-inner">
                    {/* Bar 1: < 1 Cr (2) */}
                    <div className="ca-bar-item">
                      <span className="ca-bar-num">2</span>
                      <div className="ca-bar-rect" style={{ height: '50%' }}></div>
                      <span className="ca-bar-label">&lt; 1 Cr</span>
                    </div>

                    {/* Bar 2: 1 - 10 Cr (2) */}
                    <div className="ca-bar-item">
                      <span className="ca-bar-num">2</span>
                      <div className="ca-bar-rect" style={{ height: '50%' }}></div>
                      <span className="ca-bar-label">1 - 10 Cr</span>
                    </div>

                    {/* Bar 3: 10 - 50 Cr (1) */}
                    <div className="ca-bar-item">
                      <span className="ca-bar-num">1</span>
                      <div className="ca-bar-rect" style={{ height: '25%' }}></div>
                      <span className="ca-bar-label">10 - 50 Cr</span>
                    </div>

                    {/* Bar 4: > 50 Cr (3) */}
                    <div className="ca-bar-item">
                      <span className="ca-bar-num">3</span>
                      <div className="ca-bar-rect" style={{ height: '75%' }}></div>
                      <span className="ca-bar-label">&gt; 50 Cr</span>
                    </div>
                  </div>

                  <div className="ca-x-axis-title">Approval Limit (₹)</div>
                </div>
              </div>
            </div>
          </div>

        {/* Add Approver Modal */}
      {isAddModalOpen && (
        <div className="ca-modal-overlay" onClick={() => setIsAddModalOpen(false)}>
          <div className="ca-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ca-modal-header">
              <h3>Add Company Approver</h3>
              <button 
                className="ca-close-btn" 
                onClick={() => setIsAddModalOpen(false)}
                type="button"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddApproverSubmit}>
              <div className="ca-modal-body">
                <div className="ca-form-group">
                  <label>Approver Name *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Ramesh Kumar"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                  />
                </div>

                <div className="ca-form-group">
                  <label>Role / Designation *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Managing Director"
                    value={newDesignation}
                    onChange={(e) => setNewDesignation(e.target.value)}
                  />
                </div>

                <div className="ca-form-group">
                  <label>Department *</label>
                  <select 
                    value={newDepartment}
                    onChange={(e) => setNewDepartment(e.target.value)}
                  >
                    <option value="Board">Board</option>
                    <option value="Finance">Finance</option>
                    <option value="Legal">Legal</option>
                    <option value="Operations">Operations</option>
                    <option value="Compliance">Compliance</option>
                    <option value="Strategy">Strategy</option>
                  </select>
                </div>

                <div className="ca-form-group">
                  <label>Approval Types</label>
                  <input 
                    type="text" 
                    placeholder="e.g. All Types or Share Issuance, Buyback"
                    value={newApprovalTypes}
                    onChange={(e) => setNewApprovalTypes(e.target.value)}
                  />
                </div>

                <div className="ca-form-group">
                  <label>Approval Limit (₹)</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Unlimited or 50,00,00,000"
                    value={newApprovalLimit}
                    onChange={(e) => setNewApprovalLimit(e.target.value)}
                  />
                </div>

                <div className="ca-form-group">
                  <label>Email Address</label>
                  <input 
                    type="email" 
                    placeholder="e.g. user@atirathholdings.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                  />
                </div>

                <div className="ca-form-group">
                  <label>Phone Number</label>
                  <input 
                    type="text" 
                    placeholder="e.g. +91 98765 43210"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="ca-modal-footer">
                <button 
                  type="button" 
                  className="ca-modal-btn-cancel"
                  onClick={() => setIsAddModalOpen(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="ca-modal-btn-submit"
                >
                  Save Approver
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyApprovers;
