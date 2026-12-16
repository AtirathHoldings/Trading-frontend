import React, { useState, useEffect, useRef, useMemo } from 'react';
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
  Power,
  Shield
} from 'lucide-react';
import Header from '../../components/Header';
import { adminSubsidiaryApi, adminParentApi } from '../adminApi';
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
  const [subsidiaryOptions, setSubsidiaryOptions] = useState<string[]>([]);
  const [isSubsidiaryMenuOpen, setIsSubsidiaryMenuOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All');
  const [isStatusMenuOpen, setIsStatusMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'All Approvers' | 'By Department' | 'By Approval Type' | 'Inactive'>('All Approvers');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedApproverId, setSelectedApproverId] = useState<number | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [activeDetailsTab, setActiveDetailsTab] = useState<'Details' | 'Approval Limits' | 'Approval Types' | 'History'>('Details');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingApproverId, setEditingApproverId] = useState<number | null>(null);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  const actionsRef = useRef<HTMLDivElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  // New / Edit Approver Modal State
  const [newName, setNewName] = useState('');
  const [newDesignation, setNewDesignation] = useState('');
  const [newDepartment, setNewDepartment] = useState('Board');
  const [newApprovalTypes, setNewApprovalTypes] = useState('All Types');
  const [newApprovalLimit, setNewApprovalLimit] = useState('Unlimited');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newRemarks, setNewRemarks] = useState('');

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
    const handleClickOutside = (e: MouseEvent) => {
      if (actionsRef.current && !actionsRef.current.contains(e.target as Node)) {
        setIsSubsidiaryMenuOpen(false);
        setIsStatusMenuOpen(false);
      }
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getDashboard().then((data: any) => {
      if (!isMounted || !data || !Array.isArray(data.subsidiaries)) return;
      const names = data.subsidiaries
        .map((s: any) => s.name || s.companyName)
        .filter((n: any): n is string => Boolean(n));
      if (names.length > 0) {
        setSubsidiaryOptions(names);
      }
    });
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    let isMounted = true;
    setSelectedApproverId(null);
    setIsDetailsOpen(false);
    adminSubsidiaryApi.getCompanyApprovers(selectedSubsidiary).then((data: any) => {
      if (isMounted && data?.approvers) {
        setApproversList(data.approvers.map(mapApprover));
      } else if (isMounted) {
        setApproversList([]);
      }
    });
    return () => { isMounted = false; };
  }, [selectedSubsidiary]);

  // Tab & Status Filtering
  const filteredApprovers = (approversList || []).filter((item) => {
    if (statusFilter !== 'All' && (item.status || 'Active') !== statusFilter) return false;

    const q = (searchQuery || '').toLowerCase();
    const name = (item.name || (item as any).approverName || '').toLowerCase();
    const desig = (item.designation || (item as any).roleOrDesignation || '').toLowerCase();
    const dept = (item.department || '').toLowerCase();
    const types = (item.approvalTypes || '').toLowerCase();
    const matchesSearch = name.includes(q) || desig.includes(q) || dept.includes(q) || types.includes(q);

    if (!matchesSearch) return false;

    if (activeTab === 'Inactive') return item.status === 'Inactive';
    if (activeTab === 'By Department') return true;
    if (activeTab === 'By Approval Type') return true;
    return true;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery, selectedSubsidiary, statusFilter, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredApprovers.length / pageSize));
  const paginatedApprovers = filteredApprovers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const selectedApprover = selectedApproverId !== null
    ? approversList.find(a => a.id === selectedApproverId) || null
    : null;

  const openAddModal = () => {
    setEditingApproverId(null);
    setNewName('');
    setNewDesignation('');
    setNewDepartment('Board');
    setNewApprovalTypes('All Types');
    setNewApprovalLimit('Unlimited');
    setNewEmail('');
    setNewPhone('');
    setNewRemarks('');
    setIsAddModalOpen(true);
  };

  const openEditModal = (approver: ApproverItem) => {
    setEditingApproverId(approver.id);
    setNewName(approver.name);
    setNewDesignation(approver.designation);
    setNewDepartment(approver.department || 'Board');
    setNewApprovalTypes(approver.approvalTypes || 'All Types');
    setNewApprovalLimit(approver.approvalLimit || 'Unlimited');
    setNewEmail(approver.email || '');
    setNewPhone(approver.phone || '');
    setNewRemarks(approver.remarks || '');
    setIsAddModalOpen(true);
  };

  const openDuplicateModal = (approver: ApproverItem) => {
    setEditingApproverId(null);
    setNewName(`${approver.name} (Copy)`);
    setNewDesignation(approver.designation);
    setNewDepartment(approver.department || 'Board');
    setNewApprovalTypes(approver.approvalTypes || 'All Types');
    setNewApprovalLimit(approver.approvalLimit || 'Unlimited');
    setNewEmail(approver.email || '');
    setNewPhone(approver.phone || '');
    setNewRemarks(approver.remarks || '');
    setIsMoreMenuOpen(false);
    setIsAddModalOpen(true);
  };

  const handleToggleStatus = (approver: ApproverItem) => {
    const nextStatus: 'Active' | 'Inactive' = approver.status === 'Active' ? 'Inactive' : 'Active';
    setApproversList(prev =>
      prev.map(a =>
        a.id === approver.id
          ? { ...a, status: nextStatus, lastUpdated: 'Just now' }
          : a
      )
    );
  };

  const handleRemoveApprover = (id: number) => {
    setApproversList(prev => prev.filter(a => a.id !== id));
    setIsMoreMenuOpen(false);
    setIsDetailsOpen(false);
    setSelectedApproverId(null);
  };

  const handleAddApproverSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const names = newName.trim().split(' ');
    const initials = names.length > 1
      ? `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase()
      : newName.slice(0, 2).toUpperCase();

    if (editingApproverId !== null) {
      setApproversList(prev =>
        prev.map(a =>
          a.id === editingApproverId
            ? {
                ...a,
                name: newName,
                initials,
                designation: newDesignation || 'Officer',
                department: newDepartment,
                approvalTypes: newApprovalTypes,
                approvalLimit: newApprovalLimit,
                email: newEmail || a.email,
                phone: newPhone || a.phone,
                remarks: newRemarks || a.remarks,
                lastUpdated: 'Just now'
              }
            : a
        )
      );
      setSelectedApproverId(editingApproverId);
      setIsDetailsOpen(true);
    } else {
      const newId = approversList.reduce((max, a) => Math.max(max, a.id), 0) + 1;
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
        effectiveFrom: '04 Dec 2026',
        createdBy: 'Admin User',
        createdOn: 'Just now',
        lastUpdated: 'Just now',
        remarks: newRemarks || 'Newly added approver authority.'
      };
      setApproversList(prev => [newApprover, ...prev]);
      setSelectedApproverId(newId);
      setIsDetailsOpen(true);
    }

    setIsAddModalOpen(false);
    setEditingApproverId(null);
    setNewName('');
    setNewDesignation('');
    setNewEmail('');
    setNewPhone('');
    setNewRemarks('');
  };

  // Dynamic Analytics Computations
  const deptBreakdown = useMemo(() => {
    const palette = ['#2563eb', '#a855f7', '#ec4899', '#10b981', '#06b6d4', '#f97316'];
    const counts: Record<string, number> = {};
    approversList.forEach(a => {
      const key = a.department || 'Other';
      counts[key] = (counts[key] || 0) + 1;
    });
    const total = approversList.length || 1;
    let offset = 25;
    return Object.entries(counts).map(([name, count], idx) => {
      const pct = (count / total) * 100;
      const item = {
        name,
        count,
        pct,
        color: palette[idx % palette.length],
        dasharray: `${pct} ${100 - pct}`,
        dashoffset: offset
      };
      offset -= pct;
      return item;
    });
  }, [approversList]);

  const typeBreakdown = useMemo(() => {
    const palette = ['#2563eb', '#06b6d4', '#10b981', '#eab308', '#f97316', '#f43f5e'];
    const counts: Record<string, number> = {};
    approversList.forEach(a => {
      const key = a.approvalTypes || 'Other';
      counts[key] = (counts[key] || 0) + 1;
    });
    const total = approversList.length || 1;
    let offset = 25;
    return Object.entries(counts).map(([name, count], idx) => {
      const pct = (count / total) * 100;
      const item = {
        name,
        count,
        pct,
        color: palette[idx % palette.length],
        dasharray: `${pct} ${100 - pct}`,
        dashoffset: offset
      };
      offset -= pct;
      return item;
    });
  }, [approversList]);

  const limitBreakdown = useMemo(() => {
    const buckets = [
      { label: '< 1 Cr', count: 0 },
      { label: '1 - 10 Cr', count: 0 },
      { label: '10 - 50 Cr', count: 0 },
      { label: '> 50 Cr / Unlimited', count: 0 }
    ];
    approversList.forEach(a => {
      const val = (a.approvalLimit || '').toLowerCase();
      if (val.includes('unlimited') || val.includes('board')) {
        buckets[3].count += 1;
      } else {
        const num = parseFloat(val.replace(/[^0-9.]/g, '')) || 0;
        if (val.includes('cr')) {
          if (num < 1) buckets[0].count += 1;
          else if (num <= 10) buckets[1].count += 1;
          else if (num <= 50) buckets[2].count += 1;
          else buckets[3].count += 1;
        } else {
          if (num < 10000000) buckets[0].count += 1;
          else if (num <= 100000000) buckets[1].count += 1;
          else if (num <= 500000000) buckets[2].count += 1;
          else buckets[3].count += 1;
        }
      }
    });
    const maxCount = Math.max(1, ...buckets.map(b => b.count));
    return buckets.map(b => ({ ...b, heightPct: Math.max(8, Math.round((b.count / maxCount) * 85)) }));
  }, [approversList]);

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
          <div className="ca-actions-area" ref={actionsRef}>
            <div style={{ position: 'relative' }}>
              <button
                className="ca-select-btn"
                type="button"
                onClick={() => {
                  setIsSubsidiaryMenuOpen((prev) => !prev);
                  setIsStatusMenuOpen(false);
                }}
              >
                <span>{selectedSubsidiary}</span>
                <ChevronDown size={14} />
              </button>

              {isSubsidiaryMenuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 4px)',
                    right: 0,
                    minWidth: '200px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.12)',
                    zIndex: 50,
                    padding: '4px',
                    maxHeight: '240px',
                    overflowY: 'auto',
                  }}
                >
                  {subsidiaryOptions.length === 0 ? (
                    <div style={{ padding: '8px 10px', fontSize: '12px', color: '#64748b' }}>
                      No subsidiaries available
                    </div>
                  ) : (
                    subsidiaryOptions.map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => {
                          setSelectedSubsidiary(sub);
                          setIsSubsidiaryMenuOpen(false);
                        }}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '7px 10px',
                          border: 'none',
                          borderRadius: '6px',
                          backgroundColor: selectedSubsidiary === sub ? '#eff6ff' : 'transparent',
                          color: selectedSubsidiary === sub ? '#2563eb' : '#334155',
                          fontSize: '12px',
                          fontWeight: selectedSubsidiary === sub ? 600 : 500,
                          cursor: 'pointer',
                        }}
                      >
                        {sub}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <div style={{ position: 'relative' }}>
              <button
                className="ca-status-pill"
                type="button"
                onClick={() => {
                  setIsStatusMenuOpen((prev) => !prev);
                  setIsSubsidiaryMenuOpen(false);
                }}
                style={{
                  cursor: 'pointer',
                  ...(statusFilter === 'Inactive'
                    ? { backgroundColor: '#fee2e2', color: '#dc2626', borderColor: '#fecaca' }
                    : statusFilter === 'All'
                    ? { backgroundColor: '#f1f5f9', color: '#334155', borderColor: '#cbd5e1' }
                    : {}),
                }}
              >
                <span
                  className="ca-status-dot"
                  style={{
                    backgroundColor:
                      statusFilter === 'Inactive'
                        ? '#dc2626'
                        : statusFilter === 'All'
                        ? '#2563eb'
                        : undefined,
                  }}
                ></span>
                <span>{statusFilter === 'All' ? 'All Status' : statusFilter}</span>
                <ChevronDown size={13} style={{ marginLeft: 2 }} />
              </button>

              {isStatusMenuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 4px)',
                    right: 0,
                    minWidth: '140px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.12)',
                    zIndex: 50,
                    padding: '4px',
                  }}
                >
                  {(['All', 'Active', 'Inactive'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setStatusFilter(opt);
                        setIsStatusMenuOpen(false);
                      }}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '7px 10px',
                        border: 'none',
                        borderRadius: '6px',
                        backgroundColor: statusFilter === opt ? '#eff6ff' : 'transparent',
                        color: statusFilter === opt ? '#2563eb' : '#334155',
                        fontSize: '12px',
                        fontWeight: statusFilter === opt ? 600 : 500,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <span
                        style={{
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          backgroundColor:
                            opt === 'Active' ? '#22c55e' : opt === 'Inactive' ? '#ef4444' : '#2563eb',
                        }}
                      />
                      <span>{opt === 'All' ? 'All Status' : opt}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              className="ca-btn-add"
              onClick={openAddModal}
              type="button"
            >
              <Shield size={15} />
              <span>Add Approver</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Top Stat Cards */}
        <div className="ca-kpi-grid">
          <div className="ca-kpi-card card-blue">
            <div className="ca-kpi-icon-box blue">
              <Users size={22} />
            </div>
            <div className="ca-kpi-info">
              <span className="ca-kpi-title">Total Approvers</span>
              <span className="ca-kpi-value">{approversList.length}</span>
              <div className="ca-kpi-trend">
                <ArrowUp size={12} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          <div className="ca-kpi-card card-green">
            <div className="ca-kpi-icon-box green">
              <ShieldCheck size={22} />
            </div>
            <div className="ca-kpi-info">
              <span className="ca-kpi-title">Active Approvers</span>
              <span className="ca-kpi-value">{approversList.filter(a => a.status === 'Active').length}</span>
              <div className="ca-kpi-trend">
                <ArrowUp size={12} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          <div className="ca-kpi-card card-rose">
            <div className="ca-kpi-icon-box rose">
              <PauseCircle size={22} />
            </div>
            <div className="ca-kpi-info">
              <span className="ca-kpi-title">Inactive Approvers</span>
              <span className="ca-kpi-value">{approversList.filter(a => a.status === 'Inactive').length}</span>
              <div className="ca-kpi-trend negative">
                <ArrowDown size={12} />
                <span>0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          <div className="ca-kpi-card card-blue-alt">
            <div className="ca-kpi-icon-box blue">
              <FileCheck size={22} />
            </div>
            <div className="ca-kpi-info">
              <span className="ca-kpi-title">Approval Workflows</span>
              <span className="ca-kpi-value">{new Set(approversList.map(a => a.approvalTypes).filter(Boolean)).size}</span>
              <div className="ca-kpi-trend">
                <ArrowUp size={12} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Top Section: Table (Left) + Approver Details (Right) Equal Height Grid */}
        <div className={`ca-table-details-grid ${!isDetailsOpen ? 'details-closed' : ''}`}>
          {/* Left: Table Card */}
          <div className="ca-card ca-table-card">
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
                  By Department ({new Set(approversList.map(a => a.department).filter(Boolean)).size})
                </button>
                <button
                  className={`ca-tab-btn ${activeTab === 'By Approval Type' ? 'active' : ''}`}
                  onClick={() => setActiveTab('By Approval Type')}
                >
                  By Approval Type ({new Set(approversList.map(a => a.approvalTypes).filter(Boolean)).size})
                </button>
                <button
                  className={`ca-tab-btn ${activeTab === 'Inactive' ? 'active' : ''}`}
                  onClick={() => setActiveTab('Inactive')}
                >
                  Inactive ({approversList.filter(a => a.status === 'Inactive').length})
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
                  {paginatedApprovers.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                        No approvers found
                      </td>
                    </tr>
                  ) : (
                    paginatedApprovers.map((item, idx) => {
                      const isSelected = isDetailsOpen && selectedApproverId === item.id;
                      const rowNum = (currentPage - 1) * pageSize + idx + 1;

                      return (
                        <tr
                          key={item.id}
                          className={`${isSelected ? 'selected-row' : ''}`}
                          onClick={() => {
                            setSelectedApproverId(item.id);
                            setIsDetailsOpen(true);
                          }}
                        >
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
                                setIsDetailsOpen(true);
                              }}
                              title="View Approver Details"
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
                Showing {filteredApprovers.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} to{' '}
                {Math.min(currentPage * pageSize, filteredApprovers.length)} of {filteredApprovers.length} approvers
              </div>

              <div className="ca-pagination-controls">
                <div className="ca-page-btns">
                  <button
                    className="ca-page-btn"
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  >
                    &lt;
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      className={`ca-page-btn ${currentPage === page ? 'active' : ''}`}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    className="ca-page-btn"
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  >
                    &gt;
                  </button>
                </div>

                <select
                  className="ca-page-size-select"
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                >
                  <option value={10}>10 / page</option>
                  <option value={25}>25 / page</option>
                  <option value={50}>50 / page</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right: Approver Details Card */}
          {isDetailsOpen && selectedApprover && selectedApprover.name && (
            <div className="ca-card ca-details-card" style={{ height: 'fit-content' }}>
              <div className="ca-details-body">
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
                        <span className="ca-status-dot-inline" />{selectedApprover.status}
                      </span>
                    </div>
                    <span className="ca-details-subtitle">{selectedApprover.designation} | {selectedApprover.department}</span>
                  </div>
                </div>

                <div className="ca-details-tabs">
                  {(['Details', 'Approval Limits', 'Approval Types', 'History'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      className={`ca-dtab-btn ${activeDetailsTab === tab ? 'active' : ''}`}
                      onClick={() => setActiveDetailsTab(tab)}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                {activeDetailsTab === 'Details' && (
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
                        <span className="ca-status-dot-inline" />{selectedApprover.status}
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
                      <span className="ca-kv-value" style={{ color: '#475569' }}>{selectedApprover.remarks}</span>
                    </div>
                  </div>
                )}

                {activeDetailsTab === 'Approval Limits' && (
                  <div className="ca-details-list">
                    <div className="ca-kv-row">
                      <span className="ca-kv-label">Max Limit</span>
                      <span className="ca-kv-value">{selectedApprover.approvalLimit}</span>
                    </div>
                    <div className="ca-kv-row">
                      <span className="ca-kv-label">Authority Scope</span>
                      <span className="ca-kv-value">{selectedApprover.designation}</span>
                    </div>
                    <div className="ca-kv-row">
                      <span className="ca-kv-label">Subsidiary</span>
                      <span className="ca-kv-value">{selectedSubsidiary}</span>
                    </div>
                    <div className="ca-kv-row">
                      <span className="ca-kv-label">Effective From</span>
                      <span className="ca-kv-value">{selectedApprover.effectiveFrom}</span>
                    </div>
                  </div>
                )}

                {activeDetailsTab === 'Approval Types' && (
                  <div className="ca-details-list">
                    <div className="ca-kv-row">
                      <span className="ca-kv-label">Assigned Types</span>
                      <span className="ca-kv-value">{selectedApprover.approvalTypes || 'All Types'}</span>
                    </div>
                    <div className="ca-kv-row">
                      <span className="ca-kv-label">Department</span>
                      <span className="ca-kv-value">{selectedApprover.department}</span>
                    </div>
                    <div className="ca-kv-row">
                      <span className="ca-kv-label">Status</span>
                      <span className={`ca-status-pill-small ${selectedApprover.status === 'Active' ? 'active' : 'inactive'}`}>
                        <span className="ca-status-dot-inline" />{selectedApprover.status}
                      </span>
                    </div>
                  </div>
                )}

                {activeDetailsTab === 'History' && (
                  <div className="ca-details-list">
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
                      <span className="ca-kv-value" style={{ color: '#475569' }}>{selectedApprover.remarks}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="ca-details-actions">
                <button
                  className="ca-btn-edit-approver"
                  type="button"
                  onClick={() => openEditModal(selectedApprover)}
                >
                  <Edit2 size={12} />
                  <span>Edit</span>
                </button>

                <button
                  className="ca-btn-deact-approver"
                  type="button"
                  onClick={() => handleToggleStatus(selectedApprover)}
                  style={
                    selectedApprover.status === 'Inactive'
                      ? { backgroundColor: '#ecfdf5', color: '#15803d', borderColor: '#bbf7d0' }
                      : undefined
                  }
                >
                  <Power size={12} />
                  <span>{selectedApprover.status === 'Active' ? 'Deactivate' : 'Activate'}</span>
                </button>

                <div style={{ position: 'relative' }} ref={moreMenuRef}>
                  <button
                    className="ca-btn-more-approver"
                    type="button"
                    onClick={() => setIsMoreMenuOpen((prev) => !prev)}
                  >
                    <span>More</span>
                    <ChevronDown size={12} />
                  </button>

                  {isMoreMenuOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 'calc(100% + 6px)',
                        right: 0,
                        minWidth: '150px',
                        backgroundColor: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        boxShadow: '0 8px 20px rgba(15, 23, 42, 0.14)',
                        zIndex: 60,
                        padding: '4px',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => openDuplicateModal(selectedApprover)}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '7px 10px',
                          border: 'none',
                          borderRadius: '6px',
                          backgroundColor: 'transparent',
                          color: '#334155',
                          fontSize: '11.5px',
                          fontWeight: 500,
                          cursor: 'pointer',
                        }}
                      >
                        Duplicate Approver
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveDetailsTab('History');
                          setIsMoreMenuOpen(false);
                        }}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '7px 10px',
                          border: 'none',
                          borderRadius: '6px',
                          backgroundColor: 'transparent',
                          color: '#334155',
                          fontSize: '11.5px',
                          fontWeight: 500,
                          cursor: 'pointer',
                        }}
                      >
                        View History
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveApprover(selectedApprover.id)}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '7px 10px',
                          border: 'none',
                          borderRadius: '6px',
                          backgroundColor: 'transparent',
                          color: '#dc2626',
                          fontSize: '11.5px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Remove Approver
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom 3 Analytics Cards (Full Width Row) */}
        <div className="ca-analytics-row" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
          <div className="ca-chart-card">
            <div className="ca-chart-header">
              <PieChartIcon size={14} className="ca-chart-icon" />
              <h3>Approvers by Department</h3>
            </div>

            <div className="ca-donut-container">
              <div className="ca-donut-svg-wrapper">
                <svg viewBox="0 0 100 100">
                  {deptBreakdown.length === 0 ? (
                    <circle cx="50" cy="50" r="38" fill="none" stroke="#e2e8f0" strokeWidth="16" />
                  ) : (
                    deptBreakdown.map((seg) => (
                      <circle
                        key={seg.name}
                        cx="50"
                        cy="50"
                        r="38"
                        fill="none"
                        stroke={seg.color}
                        strokeWidth="16"
                        strokeDasharray={seg.dasharray}
                        strokeDashoffset={seg.dashoffset}
                      />
                    ))
                  )}
                  <text x="50" y="46" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">
                    {approversList.length}
                  </text>
                  <text x="50" y="58" textAnchor="middle" fontSize="7" fill="#64748b">Approvers</text>
                </svg>
              </div>

              <div className="ca-donut-legend-col">
                {deptBreakdown.length === 0 ? (
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>No department data</div>
                ) : (
                  deptBreakdown.map((seg) => (
                    <div className="ca-legend-row" key={seg.name}>
                      <div className="ca-legend-left">
                        <span className="ca-legend-dot" style={{ backgroundColor: seg.color }}></span>
                        <span className="ca-legend-name">{seg.name}</span>
                      </div>
                      <span className="ca-legend-val">{seg.pct.toFixed(1)}% ({seg.count})</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="ca-chart-card">
            <div className="ca-chart-header">
              <PieChartIcon size={14} className="ca-chart-icon" />
              <h3>Approvers by Approval Type</h3>
            </div>

            <div className="ca-donut-container">
              <div className="ca-donut-svg-wrapper">
                <svg viewBox="0 0 100 100">
                  {typeBreakdown.length === 0 ? (
                    <circle cx="50" cy="50" r="38" fill="none" stroke="#e2e8f0" strokeWidth="16" />
                  ) : (
                    typeBreakdown.map((seg) => (
                      <circle
                        key={seg.name}
                        cx="50"
                        cy="50"
                        r="38"
                        fill="none"
                        stroke={seg.color}
                        strokeWidth="16"
                        strokeDasharray={seg.dasharray}
                        strokeDashoffset={seg.dashoffset}
                      />
                    ))
                  )}
                  <text x="50" y="46" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">
                    {approversList.length}
                  </text>
                  <text x="50" y="58" textAnchor="middle" fontSize="7" fill="#64748b">Approvers</text>
                </svg>
              </div>

              <div className="ca-donut-legend-col">
                {typeBreakdown.length === 0 ? (
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>No approval type data</div>
                ) : (
                  typeBreakdown.map((seg) => (
                    <div className="ca-legend-row" key={seg.name}>
                      <div className="ca-legend-left">
                        <span className="ca-legend-dot" style={{ backgroundColor: seg.color }}></span>
                        <span className="ca-legend-name">{seg.name}</span>
                      </div>
                      <span className="ca-legend-val">{seg.pct.toFixed(1)}% ({seg.count})</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="ca-chart-card" style={{ gridColumn: '1 / -1', minHeight: '260px' }}>
            <div className="ca-chart-header">
              <BarChart2 size={14} className="ca-chart-icon" />
              <h3>Approval Limit Distribution</h3>
            </div>

            <div className="ca-barchart-wrapper" style={{ width: '100%', overflowX: 'auto', minHeight: '190px' }}>
              <div className="ca-y-axis-title" style={{ flexShrink: 0, marginRight: '10px', alignSelf: 'center', position: 'static', writingMode: 'vertical-rl', transform: 'rotate(180deg)', whiteSpace: 'nowrap', height: 'auto' }}>No. of Approvers</div>

              <div className="ca-barchart-inner" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', gap: '12px', flex: 1, minWidth: '280px' }}>
                {limitBreakdown.map((b) => (
                  <div className="ca-bar-item" key={b.label} style={{ flex: 1, minWidth: '56px', textAlign: 'center' }}>
                    <span className="ca-bar-num">{b.count}</span>
                    <div className="ca-bar-rect" style={{ height: `${b.heightPct}%` }}></div>
                    <span className="ca-bar-label" style={{ fontSize: '11px', lineHeight: 1.2, wordBreak: 'break-word' }}>{b.label}</span>
                  </div>
                ))}
              </div>

              <div className="ca-x-axis-title" style={{ marginTop: '10px' }}>Approval Limit (₹)</div>
            </div>
          </div>
        </div>
      </div>

      {/* Add / Edit Approver Modal */}
      {isAddModalOpen && (
        <div className="ca-modal-overlay" onClick={() => setIsAddModalOpen(false)}>
          <div className="ca-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ca-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    background: '#2563eb',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="8.5" cy="7" r="4" />
                    <polyline points="17 11 19 13 23 9" />
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>
                    {editingApproverId !== null ? 'Edit Company Approver' : 'Add Company Approver'}
                  </h3>
                  <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>
                    Assign approval authority, limits, and department permissions
                  </p>
                </div>
              </div>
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

                <div className="ca-form-group">
                  <label>Remarks</label>
                  <input
                    type="text"
                    placeholder="e.g. Standard approver authorization."
                    value={newRemarks}
                    onChange={(e) => setNewRemarks(e.target.value)}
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
                  {editingApproverId !== null ? 'Update Approver' : 'Save Approver'}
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
