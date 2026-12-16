import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  ChevronDown,
  Search,
  X,
  FileText,
  BarChart2,
  Download,
  Edit3,
  Plus,
  CheckCircle2,
  FileCheck2,
  PieChart as PieChartIcon
} from 'lucide-react';
import Header from '../../components/Header';
import { adminSubsidiaryApi, adminParentApi } from '../adminApi';
import '../../adminstyle/subsidarystyle/CompanyTransactions.css';

interface TransactionItem {
  id: number;
  transactionId: string;
  type: string;
  date: string;
  shares: string;
  value: string;
  pricePerShare: string;
  counterparty: string;
  status: string;
  paymentMode: string;
  referenceNo: string;
  approvedBy: string;
  approvedOn: string;
  remarks: string;
}

interface PieSlice {
  name: string;
  count: number;
  pct: number;
  color: string;
}

const SolidPieChart: React.FC<{ slices: PieSlice[] }> = ({ slices }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const nonZero = slices.filter((s) => s.count > 0);
  if (nonZero.length === 0) {
    return (
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        <svg viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="#e2e8f0" />
        </svg>
      </div>
    );
  }

  const total = nonZero.reduce((sum, s) => sum + s.count, 0);
  const hoveredSlice = hoveredIdx !== null ? nonZero[hoveredIdx] : null;

  if (nonZero.length === 1) {
    const only = nonZero[0];
    return (
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        <svg viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            fill={only.color}
            style={{
              cursor: 'pointer',
              transition: 'transform 0.15s ease',
              transformOrigin: '50px 50px',
              transform: hoveredIdx === 0 ? 'scale(1.04)' : 'scale(1)',
            }}
            onMouseEnter={() => setHoveredIdx(0)}
            onMouseLeave={() => setHoveredIdx(null)}
          />
        </svg>
        {hoveredSlice && (
          <div
            style={{
              position: 'absolute',
              top: '-6px',
              left: '50%',
              transform: 'translateX(-50%)',
              backgroundColor: '#0f172a',
              color: '#ffffff',
              fontSize: '10px',
              fontWeight: 600,
              padding: '4px 8px',
              borderRadius: '6px',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.2)',
              zIndex: 20,
            }}
          >
            {hoveredSlice.name}: {hoveredSlice.pct.toFixed(1)}% ({hoveredSlice.count})
          </div>
        )}
      </div>
    );
  }

  let cumulativeAngle = -90;
  const cx = 50;
  const cy = 50;
  const r = 45;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <svg viewBox="0 0 100 100">
        {nonZero.map((slice, idx) => {
          const angle = (slice.count / total) * 360;
          const startRad = (cumulativeAngle * Math.PI) / 180;
          const endRad = ((cumulativeAngle + angle) * Math.PI) / 180;
          const x1 = cx + r * Math.cos(startRad);
          const y1 = cy + r * Math.sin(startRad);
          const x2 = cx + r * Math.cos(endRad);
          const y2 = cy + r * Math.sin(endRad);
          const largeArc = angle > 180 ? 1 : 0;
          const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
          cumulativeAngle += angle;
          const isHovered = hoveredIdx === idx;
          return (
            <path
              key={slice.name}
              d={d}
              fill={slice.color}
              stroke="#ffffff"
              strokeWidth="1"
              style={{
                cursor: 'pointer',
                transition: 'transform 0.15s ease, opacity 0.15s ease',
                transformOrigin: '50px 50px',
                transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                opacity: hoveredIdx !== null && !isHovered ? 0.78 : 1,
              }}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
          );
        })}
      </svg>
      {hoveredSlice && (
        <div
          style={{
            position: 'absolute',
            top: '-6px',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: '#0f172a',
            color: '#ffffff',
            fontSize: '10px',
            fontWeight: 600,
            padding: '4px 8px',
            borderRadius: '6px',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            boxShadow: '0 4px 12px rgba(15, 23, 42, 0.2)',
            zIndex: 20,
          }}
        >
          {hoveredSlice.name}: {hoveredSlice.pct.toFixed(1)}% ({hoveredSlice.count})
        </div>
      )}
    </div>
  );
};

const CompanyTransactions: React.FC = () => {
  const [selectedSubsidiary, setSelectedSubsidiary] = useState('Atirath Holdings');
  const [subsidiaryOptions, setSubsidiaryOptions] = useState<string[]>([]);
  const [isSubsidiaryMenuOpen, setIsSubsidiaryMenuOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [isStatusMenuOpen, setIsStatusMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTxnId, setSelectedTxnId] = useState<number | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [activeDetailsTab, setActiveDetailsTab] = useState<'Details' | 'Documents' | 'Approvals' | 'History'>('Details');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  const actionsRef = useRef<HTMLDivElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  // Record New Transaction Form State
  const [newType, setNewType] = useState<string>('Share Issuance');
  const [newCounterparty, setNewCounterparty] = useState('');
  const [newShares, setNewShares] = useState('');
  const [newPrice, setNewPrice] = useState('100');
  const [newPaymentMode, setNewPaymentMode] = useState('Bank Transfer');
  const [newRemarks, setNewRemarks] = useState('');

  // Edit Transaction Form State
  const [editType, setEditType] = useState('Share Issuance');
  const [editCounterparty, setEditCounterparty] = useState('');
  const [editShares, setEditShares] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editPaymentMode, setEditPaymentMode] = useState('Bank Transfer');
  const [editReferenceNo, setEditReferenceNo] = useState('');
  const [editStatus, setEditStatus] = useState('Completed');
  const [editRemarks, setEditRemarks] = useState('');

  const formatRupee = (val: string) => {
    const str = String(val || '-').trim();
    if (!str || str === '-') return '-';
    return str.startsWith('₹') ? str : `₹ ${str}`;
  };

  const parseNumericValue = (val: string) => parseFloat(String(val || '0').replace(/[^0-9.]/g, '')) || 0;

  const mapTxn = (t: any, idx: number): TransactionItem => ({
    id: t.number || Number(t.id) || idx + 1,
    transactionId: t.transactionId || `TXN-${String(t.number || t.id || idx + 1).padStart(3, '0')}`,
    type: t.transactionType || t.type || '-',
    date: t.date || '-',
    shares: t.shares !== undefined && t.shares !== null ? String(t.shares) : '-',
    value: t.value !== undefined && t.value !== null ? String(t.value) : '-',
    pricePerShare: t.pricePerShare || t.price || '-',
    counterparty: t.counterparty || '-',
    status: t.status || 'Completed',
    paymentMode: t.paymentMode || '-',
    referenceNo: t.referenceNo || `REF-${String(t.number || t.id || idx + 1).padStart(5, '0')}`,
    approvedBy: t.approvedBy || 'Admin User',
    approvedOn: t.approvedOn || t.date || '-',
    remarks: t.remarks || 'Standard corporate transaction execution.'
  });

  const [transactionsList, setTransactionsList] = useState<TransactionItem[]>([]);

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
    setSelectedTxnId(null);
    setIsDetailsOpen(false);
    adminSubsidiaryApi.getCompanyTransactions(selectedSubsidiary).then((data: any) => {
      if (isMounted && Array.isArray(data?.transactions)) {
        setTransactionsList(data.transactions.map(mapTxn));
      } else if (isMounted) {
        setTransactionsList([]);
      }
    });
    return () => { isMounted = false; };
  }, [selectedSubsidiary]);

  const statusOptions = useMemo(() => {
    const unique = Array.from(new Set(transactionsList.map((t) => t.status).filter(Boolean)));
    return ['All', ...unique];
  }, [transactionsList]);

  const typeTabs = useMemo(() => {
    const counts: Record<string, number> = {};
    transactionsList.forEach((t) => {
      const tp = t.type || 'Others';
      counts[tp] = (counts[tp] || 0) + 1;
    });
    return Object.entries(counts);
  }, [transactionsList]);

  // Tab & Status Filtering
  const filteredTransactions = (transactionsList || []).filter((txn) => {
    if (statusFilter !== 'All' && (txn.status || '') !== statusFilter) return false;

    const q = (searchQuery || '').toLowerCase();
    const matchesSearch =
      (txn.transactionId || '').toLowerCase().includes(q) ||
      (txn.counterparty || '').toLowerCase().includes(q) ||
      (txn.type || '').toLowerCase().includes(q) ||
      (txn.status || '').toLowerCase().includes(q);

    if (!matchesSearch) return false;

    if (activeTab !== 'All') return txn.type === activeTab;
    return true;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery, selectedSubsidiary, statusFilter, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / pageSize));
  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const selectedTxn = selectedTxnId !== null
    ? transactionsList.find(t => t.id === selectedTxnId) || null
    : null;

  const handleCreateTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCounterparty.trim()) return;

    const sharesNum = parseInt(newShares.replace(/,/g, ''), 10) || 0;
    const priceNum = parseFloat(newPrice) || 0;
    const totalValNum = sharesNum * priceNum;

    const newTxn: TransactionItem = {
      id: Date.now(),
      transactionId: `TXN-2026-${String(transactionsList.length + 1).padStart(3, '0')}`,
      type: newType,
      date: '04 Dec 2026',
      shares: sharesNum > 0 ? sharesNum.toLocaleString('en-IN') : '-',
      value: totalValNum > 0 ? `₹ ${totalValNum.toLocaleString('en-IN')}` : '-',
      pricePerShare: priceNum > 0 ? `₹ ${priceNum.toLocaleString('en-IN')}` : '-',
      counterparty: newCounterparty,
      status: 'Completed',
      paymentMode: newPaymentMode,
      referenceNo: `REF/2026/TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      approvedBy: 'Admin User',
      approvedOn: '04 Dec 2026, Just now',
      remarks: newRemarks || 'Newly recorded transaction via subsidiary portal.'
    };

    setTransactionsList(prev => [newTxn, ...prev]);
    setSelectedTxnId(newTxn.id);
    setIsDetailsOpen(true);
    setIsRecordModalOpen(false);
    setNewCounterparty('');
    setNewShares('');
    setNewPrice('100');
    setNewRemarks('');
  };

  const openEditModal = (txn: TransactionItem) => {
    setEditType(txn.type || 'Share Issuance');
    setEditCounterparty(txn.counterparty === '-' ? '' : txn.counterparty);
    setEditShares(txn.shares === '-' ? '' : txn.shares);
    const cleanPrice = String(txn.pricePerShare || '').replace(/[^0-9.]/g, '');
    setEditPrice(cleanPrice);
    setEditPaymentMode(txn.paymentMode === '-' ? 'Bank Transfer' : txn.paymentMode);
    setEditReferenceNo(txn.referenceNo || '');
    setEditStatus(txn.status || 'Completed');
    setEditRemarks(txn.remarks || '');
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTxn) return;
    const sharesNum = parseInt(String(editShares).replace(/,/g, ''), 10) || 0;
    const priceNum = parseFloat(editPrice) || 0;
    const totalValNum = sharesNum * priceNum;

    setTransactionsList(prev =>
      prev.map(t =>
        t.id === selectedTxn.id
          ? {
              ...t,
              type: editType,
              counterparty: editCounterparty || t.counterparty,
              shares: sharesNum > 0 ? sharesNum.toLocaleString('en-IN') : editShares || t.shares,
              pricePerShare: priceNum > 0 ? `₹ ${priceNum.toLocaleString('en-IN')}` : t.pricePerShare,
              value: totalValNum > 0 ? `₹ ${totalValNum.toLocaleString('en-IN')}` : t.value,
              paymentMode: editPaymentMode || t.paymentMode,
              referenceNo: editReferenceNo || t.referenceNo,
              status: editStatus,
              remarks: editRemarks
            }
          : t
      )
    );
    setIsEditModalOpen(false);
  };

  const handleDownloadStatement = (txn: TransactionItem, docName?: string) => {
    const content = [
      `Transaction ID: ${txn.transactionId}`,
      `Subsidiary: ${selectedSubsidiary}`,
      `Type: ${txn.type}`,
      `Date: ${txn.date}`,
      `Shares: ${txn.shares}`,
      `Price per Share: ${formatRupee(txn.pricePerShare)}`,
      `Total Value: ${formatRupee(txn.value)}`,
      `Counterparty: ${txn.counterparty}`,
      `Payment Mode: ${txn.paymentMode}`,
      `Reference No.: ${txn.referenceNo}`,
      `Status: ${txn.status}`,
      `Approved By: ${txn.approvedBy}`,
      `Remarks: ${txn.remarks}`
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = docName || `${txn.transactionId}_Statement.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDuplicateTxn = (txn: TransactionItem) => {
    const copy: TransactionItem = {
      ...txn,
      id: Date.now(),
      transactionId: `${txn.transactionId}-COPY`,
      date: '04 Dec 2026',
      status: 'Pending'
    };
    setTransactionsList(prev => [copy, ...prev]);
    setSelectedTxnId(copy.id);
    setIsMoreMenuOpen(false);
  };

  const handleChangeStatus = (txnId: number, status: string) => {
    setTransactionsList(prev => prev.map(t => (t.id === txnId ? { ...t, status } : t)));
    setIsMoreMenuOpen(false);
  };

  const handleRemoveTxn = (txnId: number) => {
    setTransactionsList(prev => prev.filter(t => t.id !== txnId));
    setIsMoreMenuOpen(false);
    setIsDetailsOpen(false);
    setSelectedTxnId(null);
  };

  const getTypeBadgeClass = (type: string) => {
    const t = (type || '').toLowerCase();
    if (t.includes('issuance')) return 'issuance';
    if (t.includes('transfer') || t.includes('trade')) return 'transfer';
    if (t.includes('buyback')) return 'buyback';
    if (t.includes('corporate')) return 'corporate';
    return 'others';
  };

  const getStatusBadgeClass = (status: string) => {
    const s = (status || '').toLowerCase();
    if (s === 'executed') return 'executed';
    if (s === 'completed') return 'completed';
    if (s.includes('review')) return 'review';
    if (s === 'rejected') return 'rejected';
    if (s === 'pending') return 'pending';
    if (s === 'cancelled') return 'cancelled';
    return 'completed';
  };

  // Dynamic Analytics from API data (no hardcoded fallback)
  const typeSlices: PieSlice[] = useMemo(() => {
    const palette = ['#3b82f6', '#06b6d4', '#f97316', '#a855f7', '#64748b', '#10b981'];
    const counts: Record<string, number> = {};
    transactionsList.forEach((t) => {
      const key = t.type || 'Others';
      counts[key] = (counts[key] || 0) + 1;
    });
    const total = transactionsList.length || 1;
    return Object.entries(counts).map(([name, count], idx) => ({
      name,
      count,
      pct: (count / total) * 100,
      color: palette[idx % palette.length]
    }));
  }, [transactionsList]);

  const statusSlices: PieSlice[] = useMemo(() => {
    const colorMap: Record<string, string> = {
      Completed: '#10b981',
      Executed: '#10b981',
      'Under Review': '#f59e0b',
      Pending: '#eab308',
      Rejected: '#ef4444',
      Cancelled: '#8b5cf6'
    };
    const palette = ['#10b981', '#f59e0b', '#eab308', '#ef4444', '#8b5cf6', '#3b82f6'];
    const counts: Record<string, number> = {};
    transactionsList.forEach((t) => {
      const key = t.status || 'Completed';
      counts[key] = (counts[key] || 0) + 1;
    });
    const total = transactionsList.length || 1;
    return Object.entries(counts).map(([name, count], idx) => ({
      name,
      count,
      pct: (count / total) * 100,
      color: colorMap[name] || palette[idx % palette.length]
    }));
  }, [transactionsList]);

  const monthlyBars = useMemo(() => {
    const monthTotals: Record<string, number> = {};
    transactionsList.forEach((t) => {
      const val = parseNumericValue(t.value);
      const parts = (t.date || '').split(' ');
      const monthLabel = parts.length >= 2 ? parts[1] : (t.date || 'N/A');
      monthTotals[monthLabel] = (monthTotals[monthLabel] || 0) + val;
    });
    const entries = Object.entries(monthTotals);
    const maxVal = Math.max(1, ...entries.map(([, v]) => v));
    return entries.map(([label, val]) => ({
      label,
      displayVal: val >= 10000000 ? `${(val / 10000000).toFixed(2)} Cr` : val.toLocaleString('en-IN'),
      heightPct: Math.max(12, Math.round((val / maxVal) * 85))
    }));
  }, [transactionsList]);

  const totalTxValue = useMemo(
    () => transactionsList.reduce((sum, t) => sum + parseNumericValue(t.value), 0),
    [transactionsList]
  );

  return (
    <div className="ctx-container">
      <Header />

      <div className="ctx-content">
        {/* Title Area */}
        <div className="ctx-header-row">
          <div className="ctx-title-area">
            <h1>Company Transactions</h1>
            <p>Track and manage all share-related and corporate transactions.</p>
          </div>

          {/* Right Action Controls */}
          <div className="ctx-actions-area" ref={actionsRef}>
            <div style={{ position: 'relative' }}>
              <button
                className="ctx-select-btn"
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
                className="ctx-status-pill"
                type="button"
                onClick={() => {
                  setIsStatusMenuOpen((prev) => !prev);
                  setIsSubsidiaryMenuOpen(false);
                }}
                style={{
                  cursor: 'pointer',
                  ...(statusFilter === 'Rejected' || statusFilter === 'Cancelled'
                    ? { backgroundColor: '#fee2e2', color: '#dc2626', borderColor: '#fecaca' }
                    : statusFilter === 'Pending' || statusFilter === 'Under Review'
                    ? { backgroundColor: '#fef3c7', color: '#d97706', borderColor: '#fde68a' }
                    : statusFilter === 'All'
                    ? { backgroundColor: '#f1f5f9', color: '#334155', borderColor: '#cbd5e1' }
                    : {}),
                }}
              >
                <span
                  className="ctx-status-dot"
                  style={{
                    backgroundColor:
                      statusFilter === 'Rejected' || statusFilter === 'Cancelled'
                        ? '#dc2626'
                        : statusFilter === 'Pending' || statusFilter === 'Under Review'
                        ? '#d97706'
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
                    minWidth: '150px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.12)',
                    zIndex: 50,
                    padding: '4px',
                  }}
                >
                  {statusOptions.map((opt) => (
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
                            opt === 'Completed' || opt === 'Executed'
                              ? '#22c55e'
                              : opt === 'Rejected' || opt === 'Cancelled'
                              ? '#ef4444'
                              : opt === 'Pending' || opt === 'Under Review'
                              ? '#f59e0b'
                              : '#2563eb',
                        }}
                      />
                      <span>{opt === 'All' ? 'All Status' : opt}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              className="ctx-btn-record"
              onClick={() => setIsRecordModalOpen(true)}
              type="button"
            >
              <FileText size={15} />
              <span>Record Transaction</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Top Stat Cards */}
        <div className="ctx-kpi-grid">
          <div className="ctx-kpi-card card-blue">
            <div className="ctx-kpi-icon-box blue">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 8h15M15 4l4 4-4 4" />
                <path d="M20 16H5M9 20l-4-4 4-4" />
              </svg>
            </div>
            <div className="ctx-kpi-info">
              <span className="ctx-kpi-title">Total Transactions</span>
              <span className="ctx-kpi-value">{transactionsList.length}</span>
              <div className="ctx-kpi-trend">
                <span className="ctx-trend-val">↑ +0%</span>
                <span className="ctx-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>

          <div className="ctx-kpi-card card-green">
            <div className="ctx-kpi-icon-box green">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 3h12M6 8h12M6 13h5a4 4 0 0 0 4-4M9 13l6 8" />
              </svg>
            </div>
            <div className="ctx-kpi-info">
              <span className="ctx-kpi-title">Total Transaction Value</span>
              <span className="ctx-kpi-value">
                {totalTxValue >= 10000000
                  ? `₹ ${(totalTxValue / 10000000).toFixed(2)} Cr`
                  : `₹ ${totalTxValue.toLocaleString('en-IN')}`}
              </span>
              <div className="ctx-kpi-trend">
                <span className="ctx-trend-val">↑ +0%</span>
                <span className="ctx-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>

          <div className="ctx-kpi-card card-rose">
            <div className="ctx-kpi-icon-box rose">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <ellipse cx="9" cy="6" rx="5.5" ry="2.2" fill="#ff4d6d" />
                <path d="M3.5 6v3.2c0 1.2 2.46 2.2 5.5 2.2s5.5-1 5.5-2.2V6" fill="#e01e4a" />
                <ellipse cx="9" cy="9.2" rx="5.5" ry="2" fill="#ff4d6d" />
                <path d="M3.5 9.2v3.2c0 1.2 2.46 2.2 5.5 2.2s5.5-1 5.5-2.2V9.2" fill="#e01e4a" />
                <ellipse cx="9" cy="12.4" rx="5.5" ry="2" fill="#ff4d6d" />
                <path d="M3.5 12.4v3.2c0 1.2 2.46 2.2 5.5 2.2 1.4 0 2.6-.2 3.6-.55v-2.3c-1 .35-2.2.55-3.6.55-3.04 0-5.5-1-5.5-2.2z" fill="#c9184a" />
                <circle cx="16.5" cy="15.5" r="4.5" fill="#ff4d6d" stroke="#ffffff" strokeWidth="1.2" />
                <circle cx="16.5" cy="15.5" r="2.8" stroke="#ffffff" strokeWidth="1" />
                <text x="16.5" y="17.2" textAnchor="middle" fontSize="5" fontWeight="900" fill="#ffffff">1</text>
              </svg>
            </div>
            <div className="ctx-kpi-info">
              <span className="ctx-kpi-title">Share Issuances</span>
              <span className="ctx-kpi-value">
                {transactionsList.filter(t => (t.type || '').toLowerCase().includes('issuance')).length}
              </span>
              <div className="ctx-kpi-trend">
                <span className="ctx-trend-val">↑ +0%</span>
                <span className="ctx-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>

          <div className="ctx-kpi-card card-blue">
            <div className="ctx-kpi-icon-box blue">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 20V4M3 8l4-4 4 4" />
                <path d="M17 4v16m-4-4l4 4 4-4" />
              </svg>
            </div>
            <div className="ctx-kpi-info">
              <span className="ctx-kpi-title">Share Transfers</span>
              <span className="ctx-kpi-value">
                {transactionsList.filter(t => {
                  const tp = (t.type || '').toLowerCase();
                  return tp.includes('transfer') || tp.includes('trade');
                }).length}
              </span>
              <div className="ctx-kpi-trend">
                <span className="ctx-trend-val">↑ +0%</span>
                <span className="ctx-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Top Section: Table + Side Details Panel */}
        <div className={`ctx-table-details-grid ${!isDetailsOpen ? 'details-closed' : ''}`}>
          <div className="ctx-card ctx-table-card">
            <div className="ctx-tabs-search-bar">
              <div className="ctx-tabs-group">
                <button
                  className={`ctx-tab-btn ${activeTab === 'All' ? 'active' : ''}`}
                  onClick={() => setActiveTab('All')}
                >
                  All Transactions ({transactionsList.length})
                </button>
                {typeTabs.map(([typeName, count]) => (
                  <button
                    key={typeName}
                    className={`ctx-tab-btn ${activeTab === typeName ? 'active' : ''}`}
                    onClick={() => setActiveTab(typeName)}
                  >
                    {typeName} ({count})
                  </button>
                ))}
              </div>

              <div className="ctx-search-filter-box">
                <div className="ctx-search-wrapper">
                  <Search size={13} color="#94a3b8" />
                  <input
                    type="text"
                    placeholder="Search by transaction ID, type..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <X size={12} color="#94a3b8" style={{ cursor: 'pointer' }} onClick={() => setSearchQuery('')} />
                  )}
                </div>
              </div>
            </div>

            <div className="ctx-table-wrapper">
              <table className="ctx-table">
                <thead>
                  <tr>
                    <th>Transaction ID</th>
                    <th>Transaction Type</th>
                    <th>Date</th>
                    <th>Shares</th>
                    <th>Value (₹)</th>
                    <th>Price/Share (₹)</th>
                    <th>Counterparty</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                        No transactions found
                      </td>
                    </tr>
                  ) : (
                    paginatedTransactions.map((item, idx) => {
                      const isSelected = isDetailsOpen && selectedTxnId === item.id;
                      const typeClass = getTypeBadgeClass(item.type);
                      const statusClass = getStatusBadgeClass(item.status);
                      const rowNum = (currentPage - 1) * pageSize + idx + 1;

                      return (
                        <tr
                          key={item.id}
                          className={`${isSelected ? 'selected-row' : ''}`}
                          onClick={() => {
                            setSelectedTxnId(item.id);
                            setIsDetailsOpen(true);
                          }}
                        >
                          <td className="ctx-id-text">{item.transactionId}</td>
                          <td>
                            <span className={`ctx-type-badge ${typeClass}`}>
                              <FileText size={10} />
                              <span>{item.type}</span>
                            </span>
                          </td>
                          <td>{item.date}</td>
                          <td>{item.shares}</td>
                          <td>{item.value}</td>
                          <td>{item.pricePerShare}</td>
                          <td style={{ fontWeight: 500, color: '#0f172a' }}>{item.counterparty}</td>
                          <td>
                            <span className={`ctx-status-pill-badge ${statusClass}`}>
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="ctx-table-footer">
              <div>
                Showing {filteredTransactions.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} to{' '}
                {Math.min(currentPage * pageSize, filteredTransactions.length)} of {filteredTransactions.length} transactions
              </div>

              <div className="ctx-pagination-controls">
                <div className="ctx-page-btns">
                  <button
                    className="ctx-page-btn"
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
                      className={`ctx-page-btn ${currentPage === page ? 'active' : ''}`}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    className="ctx-page-btn"
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  >
                    &gt;
                  </button>
                </div>

                <select
                  className="ctx-page-size-select"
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

          {/* Side Column: Transaction Details Card */}
          {isDetailsOpen && selectedTxn && (
            <div className="ctx-card ctx-details-card">
              <div className="ctx-details-header">
                <h3>Transaction Details</h3>
                <button
                  className="ctx-close-btn"
                  onClick={() => setIsDetailsOpen(false)}
                  title="Close panel"
                  type="button"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="ctx-details-banner">
                <div className="ctx-details-banner-icon">
                  <FileText size={18} />
                </div>
                <div className="ctx-details-banner-meta">
                  <div className="ctx-details-banner-top">
                    <span className="ctx-details-banner-name">{selectedTxn.type}</span>
                    <span className={`ctx-status-pill-badge ${getStatusBadgeClass(selectedTxn.status)}`}>
                      <span className="ctx-dot-inline" />
                      {selectedTxn.status}
                    </span>
                  </div>
                  <span className="ctx-details-banner-sub">{selectedTxn.transactionId}</span>
                </div>
              </div>

              <div className="ctx-details-tabs">
                {(['Details', 'Documents', 'Approvals', 'History'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    className={`ctx-dtab-btn ${activeDetailsTab === tab ? 'active' : ''}`}
                    onClick={() => setActiveDetailsTab(tab)}
                  >
                    {tab === 'Documents' ? 'Documents (3)' : tab === 'Approvals' ? 'Approvals (3)' : tab}
                  </button>
                ))}
              </div>

              {activeDetailsTab === 'Details' && (
                <>
                  <div className="ctx-details-list">
                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Transaction ID</span>
                      <span className="ctx-kv-val">{selectedTxn.transactionId}</span>
                    </div>
                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Transaction Type</span>
                      <span className="ctx-kv-val">{selectedTxn.type}</span>
                    </div>
                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Transaction Date</span>
                      <span className="ctx-kv-val">{selectedTxn.date}</span>
                    </div>
                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Number of Shares</span>
                      <span className="ctx-kv-val">{selectedTxn.shares}</span>
                    </div>
                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Price per Share</span>
                      <span className="ctx-kv-val">{formatRupee(selectedTxn.pricePerShare)}</span>
                    </div>
                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Total Value</span>
                      <span className="ctx-kv-val">{formatRupee(selectedTxn.value)}</span>
                    </div>
                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Counterparty</span>
                      <span className="ctx-kv-val" style={{ color: '#1d4ed8' }}>{selectedTxn.counterparty}</span>
                    </div>
                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Payment Mode</span>
                      <span className="ctx-kv-val">{selectedTxn.paymentMode}</span>
                    </div>
                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Reference No.</span>
                      <span className="ctx-kv-val">{selectedTxn.referenceNo}</span>
                    </div>
                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Status</span>
                      <span className={`ctx-status-pill-badge ${getStatusBadgeClass(selectedTxn.status)}`}>
                        <span className="ctx-dot-inline" />
                        {selectedTxn.status}
                      </span>
                    </div>
                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Approved By</span>
                      <span className="ctx-kv-val">{selectedTxn.approvedBy}</span>
                    </div>
                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Approved On</span>
                      <span className="ctx-kv-val">{selectedTxn.approvedOn}</span>
                    </div>
                  </div>

                  <div className="ctx-remarks-box">
                    <div className="ctx-remarks-label">Remarks</div>
                    <p className="ctx-remarks-content">{selectedTxn.remarks}</p>
                  </div>
                </>
              )}

              {activeDetailsTab === 'Documents' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '6px 0', fontSize: '11px' }}>
                  {['Board_Resolution_Approval.txt', 'Allotment_Notice_Stamped.txt', 'Bank_Settlement_Challan.txt'].map((doc) => (
                    <div key={doc} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 8px', background: '#f8fafc', borderRadius: '6px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <FileCheck2 size={14} color="#16a34a" />
                        <span>{doc}</span>
                      </div>
                      <Download
                        size={13}
                        style={{ cursor: 'pointer', color: '#2563eb' }}
                        onClick={() => handleDownloadStatement(selectedTxn, doc)}
                      />
                    </div>
                  ))}
                </div>
              )}

              {activeDetailsTab === 'Approvals' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '6px 0', fontSize: '11px' }}>
                  {['Company Secretary', 'Managing Director', 'Statutory Compliance Officer'].map((role) => (
                    <div key={role} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px', background: '#f0fdf4', borderRadius: '6px' }}>
                      <CheckCircle2 size={16} color="#16a34a" />
                      <div>
                        <div style={{ fontWeight: 600, color: '#15803d' }}>{role}</div>
                        <div style={{ fontSize: '9.5px', color: '#64748b' }}>Verified on {selectedTxn.approvedOn}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeDetailsTab === 'History' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '6px 0', fontSize: '11px' }}>
                  <div style={{ borderLeft: '2px solid #2563eb', paddingLeft: '8px', marginLeft: '4px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>Transaction {selectedTxn.status}</div>
                    <div style={{ fontSize: '9.5px', color: '#64748b' }}>{selectedTxn.approvedOn}</div>
                  </div>
                  <div style={{ borderLeft: '2px solid #94a3b8', paddingLeft: '8px', marginLeft: '4px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>Submitted by {selectedTxn.approvedBy}</div>
                    <div style={{ fontSize: '9.5px', color: '#64748b' }}>{selectedTxn.date}</div>
                  </div>
                </div>
              )}

              <div className="ctx-details-actions">
                <button
                  className="ctx-btn-edit"
                  type="button"
                  onClick={() => openEditModal(selectedTxn)}
                >
                  <Edit3 size={13} />
                  <span>Edit</span>
                </button>

                <button
                  className="ctx-btn-down"
                  type="button"
                  onClick={() => handleDownloadStatement(selectedTxn)}
                >
                  <Download size={13} />
                  <span>Download</span>
                </button>

                <div style={{ position: 'relative' }} ref={moreMenuRef}>
                  <button
                    className="ctx-btn-more"
                    type="button"
                    onClick={() => setIsMoreMenuOpen((prev) => !prev)}
                  >
                    <span>More</span>
                    <ChevronDown size={13} />
                  </button>

                  {isMoreMenuOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 'calc(100% + 6px)',
                        right: 0,
                        minWidth: '165px',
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
                        onClick={() => handleDuplicateTxn(selectedTxn)}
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
                        Duplicate Transaction
                      </button>
                      <button
                        type="button"
                        onClick={() => handleChangeStatus(selectedTxn.id, 'Completed')}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '7px 10px',
                          border: 'none',
                          borderRadius: '6px',
                          backgroundColor: 'transparent',
                          color: '#15803d',
                          fontSize: '11.5px',
                          fontWeight: 500,
                          cursor: 'pointer',
                        }}
                      >
                        Mark as Completed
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
                        onClick={() => handleRemoveTxn(selectedTxn.id)}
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
                        Remove Transaction
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom 3 Analytics Cards (100% API-driven + Solid Pie Charts) */}
        <div className="ctx-analytics-row">
          <div className="ctx-chart-card">
            <div className="ctx-chart-header">
              <PieChartIcon size={15} className="ctx-chart-icon" />
              <h3>Transactions by Type</h3>
            </div>

            <div className="ctx-donut-container">
              <div className="ctx-donut-svg-wrapper">
                <SolidPieChart slices={typeSlices} />
              </div>

              <div className="ctx-donut-legend-col">
                {typeSlices.length === 0 ? (
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>No transaction data</div>
                ) : (
                  typeSlices.map((seg) => (
                    <div className="ctx-legend-row" key={seg.name}>
                      <div className="ctx-legend-left">
                        <span className="ctx-legend-dot" style={{ backgroundColor: seg.color }}></span>
                        <span className="ctx-legend-name">{seg.name}</span>
                      </div>
                      <span className="ctx-legend-val">{seg.pct.toFixed(1)}% ({seg.count})</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="ctx-chart-card">
            <div className="ctx-chart-header">
              <BarChart2 size={15} className="ctx-chart-icon" />
              <h3>Monthly Transaction Value</h3>
            </div>

            <div className="ctx-barchart-wrapper">
              <span className="ctx-y-axis-title">Value (₹)</span>

              <div className="ctx-barchart-inner">
                <div className="ctx-barchart-gridline" style={{ bottom: '75%' }}></div>
                <div className="ctx-barchart-gridline" style={{ bottom: '50%' }}></div>
                <div className="ctx-barchart-gridline" style={{ bottom: '25%' }}></div>

                {monthlyBars.length === 0 ? (
                  <div style={{ margin: 'auto', fontSize: '11px', color: '#94a3b8' }}>No monthly data</div>
                ) : (
                  monthlyBars.map((bar) => (
                    <div className="ctx-bar-col" key={bar.label}>
                      <span className="ctx-bar-val">{bar.displayVal}</span>
                      <div className="ctx-bar-fill" style={{ height: `${bar.heightPct}%` }}></div>
                      <span className="ctx-bar-lbl">{bar.label}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="ctx-chart-card">
            <div className="ctx-chart-header">
              <PieChartIcon size={15} className="ctx-chart-icon" />
              <h3>Transaction Status</h3>
            </div>

            <div className="ctx-donut-container">
              <div className="ctx-donut-svg-wrapper">
                <SolidPieChart slices={statusSlices} />
              </div>

              <div className="ctx-donut-legend-col">
                {statusSlices.length === 0 ? (
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>No status data</div>
                ) : (
                  statusSlices.map((seg) => (
                    <div className="ctx-legend-row" key={seg.name}>
                      <div className="ctx-legend-left">
                        <span className="ctx-legend-dot" style={{ backgroundColor: seg.color }}></span>
                        <span className="ctx-legend-name">{seg.name}</span>
                      </div>
                      <span className="ctx-legend-val">{seg.pct.toFixed(1)}% ({seg.count})</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Record Transaction Modal */}
      {isRecordModalOpen && (
        <div className="ctx-modal-overlay" onClick={() => setIsRecordModalOpen(false)}>
          <div className="ctx-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ctx-modal-header">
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
                    <path d="M17 1l4 4-4 4" />
                    <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                    <path d="M7 23l-4-4 4-4" />
                    <path d="M21 13v2a4 4 0 0 1-4 4H3" />
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>Record New Transaction</h3>
                  <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>Log a share issuance, transfer, or corporate transaction</p>
                </div>
              </div>
              <button className="ctx-close-btn" onClick={() => setIsRecordModalOpen(false)} type="button">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateTransaction}>
              <div className="ctx-modal-body">
                <div className="ctx-form-grid">
                  <div className="ctx-form-group">
                    <label>Transaction Type</label>
                    <select value={newType} onChange={(e) => setNewType(e.target.value)}>
                      <option value="Share Issuance">Share Issuance</option>
                      <option value="Share Transfer">Share Transfer</option>
                      <option value="Secondary Trade">Secondary Trade</option>
                      <option value="Share Buyback">Share Buyback</option>
                      <option value="Corporate Action">Corporate Action</option>
                      <option value="Others">Others</option>
                    </select>
                  </div>

                  <div className="ctx-form-group">
                    <label>Counterparty / Investor</label>
                    <input
                      type="text"
                      placeholder="e.g. Apex Global Ventures"
                      value={newCounterparty}
                      onChange={(e) => setNewCounterparty(e.target.value)}
                      required
                    />
                  </div>

                  <div className="ctx-form-group">
                    <label>Number of Shares</label>
                    <input
                      type="text"
                      placeholder="e.g. 50,000"
                      value={newShares}
                      onChange={(e) => setNewShares(e.target.value)}
                    />
                  </div>

                  <div className="ctx-form-group">
                    <label>Price per Share (₹)</label>
                    <input
                      type="number"
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                    />
                  </div>

                  <div className="ctx-form-group">
                    <label>Payment Mode</label>
                    <select value={newPaymentMode} onChange={(e) => setNewPaymentMode(e.target.value)}>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Escrow Settlement">Escrow Settlement</option>
                      <option value="Wire Transfer">Wire Transfer</option>
                      <option value="RTGS / Bank">RTGS / Bank</option>
                      <option value="Corporate Account">Corporate Account</option>
                    </select>
                  </div>

                  <div className="ctx-form-group">
                    <label>Reference Code</label>
                    <input type="text" placeholder="Auto-generated" disabled />
                  </div>

                  <div className="ctx-form-group full">
                    <label>Remarks / Board Approval Notes</label>
                    <textarea
                      rows={3}
                      placeholder="Details of the board resolution or transaction rationale..."
                      value={newRemarks}
                      onChange={(e) => setNewRemarks(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="ctx-modal-footer">
                <button type="button" className="ctx-btn-cancel" onClick={() => setIsRecordModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="ctx-btn-submit">
                  Save Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && selectedTxn && (
        <div className="ctx-modal-overlay" onClick={() => setIsEditModalOpen(false)}>
          <div className="ctx-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ctx-modal-header">
              <h3>Edit Transaction ({selectedTxn.transactionId})</h3>
              <button className="ctx-close-btn" onClick={() => setIsEditModalOpen(false)} type="button">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit}>
              <div className="ctx-modal-body">
                <div className="ctx-form-grid">
                  <div className="ctx-form-group">
                    <label>Transaction Type</label>
                    <select value={editType} onChange={(e) => setEditType(e.target.value)}>
                      <option value="Share Issuance">Share Issuance</option>
                      <option value="Share Transfer">Share Transfer</option>
                      <option value="Secondary Trade">Secondary Trade</option>
                      <option value="Share Buyback">Share Buyback</option>
                      <option value="Corporate Action">Corporate Action</option>
                      <option value="Others">Others</option>
                    </select>
                  </div>
                  <div className="ctx-form-group">
                    <label>Counterparty / Investor</label>
                    <input
                      type="text"
                      value={editCounterparty}
                      onChange={(e) => setEditCounterparty(e.target.value)}
                      required
                    />
                  </div>
                  <div className="ctx-form-group">
                    <label>Number of Shares</label>
                    <input
                      type="text"
                      value={editShares}
                      onChange={(e) => setEditShares(e.target.value)}
                    />
                  </div>
                  <div className="ctx-form-group">
                    <label>Price per Share (₹)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                    />
                  </div>
                  <div className="ctx-form-group">
                    <label>Payment Mode</label>
                    <select value={editPaymentMode} onChange={(e) => setEditPaymentMode(e.target.value)}>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Escrow Settlement">Escrow Settlement</option>
                      <option value="Wire Transfer">Wire Transfer</option>
                      <option value="RTGS / Bank">RTGS / Bank</option>
                      <option value="Corporate Account">Corporate Account</option>
                    </select>
                  </div>
                  <div className="ctx-form-group">
                    <label>Reference Code</label>
                    <input
                      type="text"
                      value={editReferenceNo}
                      onChange={(e) => setEditReferenceNo(e.target.value)}
                    />
                  </div>
                  <div className="ctx-form-group">
                    <label>Status</label>
                    <select value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
                      <option value="Executed">Executed</option>
                      <option value="Completed">Completed</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Pending">Pending</option>
                      <option value="Rejected">Rejected</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                  <div className="ctx-form-group full">
                    <label>Remarks</label>
                    <textarea
                      rows={3}
                      value={editRemarks}
                      onChange={(e) => setEditRemarks(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="ctx-modal-footer">
                <button type="button" className="ctx-btn-cancel" onClick={() => setIsEditModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="ctx-btn-submit">
                  Update Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyTransactions;
