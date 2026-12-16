import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  PieChart as PieChartIcon,
  IndianRupee,
  Users,
  Layers,
  Search,
  Plus,
  Download,
  ChevronDown,
  MoreVertical,
  BarChart2,
  BookOpen,
  Receipt,
  ArrowRight,
  X,
  ArrowUp,
  FileText
} from 'lucide-react';
import Header from '../../components/Header';
import { adminSubsidiaryApi, adminParentApi } from '../adminApi';
import '../../adminstyle/subsidarystyle/CapTable.css';

interface CapTableRow {
  id: number;
  initials: string;
  name: string;
  category: 'Institutional' | 'Individual' | 'Foreign';
  shareClass: string;
  shares: string;
  ownership: string;
  investedAmount: string;
  avgCost: string;
  status: 'Active' | 'Inactive';
  avatarBg: string;
  avatarColor: string;
}

interface TransactionItem {
  id: number;
  date: string;
  type: 'Issuance' | 'Transfer' | 'Buyback';
  title?: string;
  party?: string;
  shares: string;
  price: string;
  amount?: string;
  status?: string;
  iconType: 'green' | 'blue' | 'orange' | 'purple';
}

const CapTableSolidPie: React.FC<{
  data: { label: string; percent: number; color: string }[];
}> = ({ data }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const size = 136;
  const cx = size / 2;
  const cy = size / 2;
  const r = 58;

  const validSlices = data.filter((d) => d.percent > 0);
  const totalPct = validSlices.reduce((sum, d) => sum + d.percent, 0);
  let currentAngle = -Math.PI / 2;

  const slices = validSlices.map((item, idx) => {
    const fraction = totalPct > 0 ? item.percent / totalPct : 0;
    const sliceAngle = fraction * Math.PI * 2;
    const startAngle = currentAngle;
    const endAngle = currentAngle + sliceAngle;
    const midAngle = startAngle + sliceAngle / 2;
    currentAngle = endAngle;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArc = sliceAngle > Math.PI ? 1 : 0;
    return {
      ...item,
      idx,
      sliceAngle,
      midAngle,
      pathD: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`,
      labelX: cx + r * 0.6 * Math.cos(midAngle),
      labelY: cy + r * 0.6 * Math.sin(midAngle),
      isFullCircle: sliceAngle >= Math.PI * 2 - 0.001,
    };
  });

  const hoveredSlice = hoveredIdx !== null ? slices.find((s) => s.idx === hoveredIdx) : null;

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      {hoveredSlice && (
        <div
          style={{
            position: 'absolute',
            left: '0px',
            bottom: 'calc(100% + 4px)',
            maxWidth: '240px',
            backgroundColor: 'rgba(15, 23, 42, 0.94)',
            color: '#ffffff',
            fontSize: '10px',
            fontWeight: 600,
            padding: '4px 8px',
            borderRadius: '6px',
            whiteSpace: 'nowrap',
            boxShadow: '0 4px 10px rgba(15, 23, 42, 0.2)',
            pointerEvents: 'none',
            zIndex: 30,
          }}
        >
          <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {hoveredSlice.label}: {hoveredSlice.percent.toFixed(1)}%
          </div>
          <div
            style={{
              position: 'absolute',
              top: '100%',
              left: '63px',
              width: 0,
              height: 0,
              borderLeft: '5px solid transparent',
              borderRight: '5px solid transparent',
              borderTop: '5px solid rgba(15, 23, 42, 0.94)',
            }}
          />
        </div>
      )}
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ overflow: 'visible' }}
        onMouseLeave={() => setHoveredIdx(null)}
      >
        {slices.length === 0 ? (
          <circle cx={cx} cy={cy} r={r} fill="#e2e8f0" />
        ) : (
          slices.map((slice) => {
            const isHovered = hoveredIdx === slice.idx;
            const offset = isHovered ? 3 : 0;
            const tx = offset * Math.cos(slice.midAngle);
            const ty = offset * Math.sin(slice.midAngle);
            return (
              <g
                key={slice.idx}
                style={{
                  transform: `translate(${tx}px, ${ty}px)`,
                  transition: 'transform 0.18s ease',
                  cursor: 'pointer',
                }}
                onMouseEnter={() => setHoveredIdx(slice.idx)}
              >
                {slice.isFullCircle ? (
                  <circle cx={cx} cy={cy} r={r} fill={slice.color} stroke="#ffffff" strokeWidth={1.5} />
                ) : (
                  <path d={slice.pathD} fill={slice.color} stroke="#ffffff" strokeWidth={1.5} />
                )}
                {slice.sliceAngle > 0.35 && (
                  <text
                    x={slice.isFullCircle ? cx : slice.labelX}
                    y={slice.isFullCircle ? cy : slice.labelY}
                    fill="#ffffff"
                    fontSize="10"
                    fontWeight={700}
                    textAnchor="middle"
                    dominantBaseline="central"
                    style={{ pointerEvents: 'none' }}
                  >
                    {slice.percent.toFixed(0)}%
                  </text>
                )}
              </g>
            );
          })
        )}
      </svg>
    </div>
  );
};

const CapTable: React.FC = () => {
  const [selectedSubsidiary, setSelectedSubsidiary] = useState('Atirath Holdings');
  const [activeTab, setActiveTab] = useState<'Current Cap Table' | 'Fully Diluted' | 'Investment Rounds' | 'Dilution Analysis' | 'Historical Cap Table'>('Current Cap Table');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isAddTxModalOpen, setIsAddTxModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All');
  const [isStatusMenuOpen, setIsStatusMenuOpen] = useState(false);
  const [subsidiaryOptions, setSubsidiaryOptions] = useState<string[]>(['Atirath Holdings']);
  const [isSubsidiaryMenuOpen, setIsSubsidiaryMenuOpen] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);
  const [txForm, setTxForm] = useState({
    type: 'Issuance',
    investorName: '',
    shareClass: 'Equity (ES)',
    shares: '',
    price: ''
  });

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (actionsRef.current && !actionsRef.current.contains(e.target as Node)) {
        setIsSubsidiaryMenuOpen(false);
        setIsStatusMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getDashboard().then((data: any) => {
      if (isMounted && Array.isArray(data?.subsidiaries) && data.subsidiaries.length > 0) {
        const names = data.subsidiaries.map((s: any) => s.name || s.companyName).filter(Boolean);
        if (names.length > 0) setSubsidiaryOptions(names);
      }
    });
    return () => { isMounted = false; };
  }, []);

  // Table Data matching user's Cap Table screenshot

  const [recentTransactions, setRecentTransactions] = useState<TransactionItem[]>([]);

  const mapCapTableRow = (row: any): CapTableRow => ({
    id: row.number || Number(row.id) || 1,
    initials: row.initials || 'SH',
    name: row.shareholderName || row.name || '',
    category: (row.category || 'Institutional') as any,
    shareClass: row.shareClass || 'Equity - A',
    shares: row.noOfShares || row.shares || '0',
    ownership: row.ownershipPercentage || row.ownership || '0.0%',
    investedAmount: row.investedAmountCr || row.investedAmount || '₹ 0',
    avgCost: row.avgCost || '₹ 0',
    status: (row.status || 'Active') as any,
    avatarBg: row.avatarBg || '#eff6ff',
    avatarColor: row.avatarColor || '#3b82f6'
  });

  const [capTableState, setCapTableState] = useState<CapTableRow[]>([]);

  const totalSharesCount = useMemo(
    () => capTableState.reduce((sum, r) => sum + (parseInt(String(r.shares).replace(/[^0-9]/g, ''), 10) || 0), 0),
    [capTableState]
  );
  const totalEquityCr = useMemo(
    () => capTableState.reduce((sum, r) => sum + (parseFloat(String(r.investedAmount).replace(/[^0-9.]/g, '')) || 0), 0),
    [capTableState]
  );
  const totalShareholdersCount = capTableState.length;
  const totalShareClassesCount = useMemo(
    () => new Set(capTableState.map(r => r.shareClass).filter(Boolean)).size,
    [capTableState]
  );

  useEffect(() => {
    let isMounted = true;
    adminSubsidiaryApi.getCapTable(selectedSubsidiary).then((data: any) => {
      const items = data?.capTableRows || data?.shareholders;
      if (isMounted && items && Array.isArray(items)) {
        setCapTableState(items.map(mapCapTableRow));
      }
      const txns = data?.recentTransactions || data?.transactions;
      if (isMounted && txns && Array.isArray(txns)) {
        setRecentTransactions(txns);
      }
    });
    return () => { isMounted = false; };
  }, [selectedSubsidiary]);

  // Filtered rows
  const filteredRows = capTableState.filter(row => {
    if (statusFilter !== 'All' && (row.status || 'Active') !== statusFilter) return false;
    if (!searchQuery) return true;
    const q = (searchQuery || '').toLowerCase();
    return (
      (row.name || (row as any).shareholderName || '')?.toLowerCase().includes(q) ||
      (row.category || '')?.toLowerCase().includes(q) ||
      (row.shareClass || '')?.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery, selectedSubsidiary, statusFilter]);

  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIdx = (safeCurrentPage - 1) * pageSize;
  const paginatedRows = filteredRows.slice(startIdx, startIdx + pageSize);

  const parseNum = (val: string | number | undefined) =>
    parseFloat(String(val ?? '0').replace(/[^0-9.]/g, '')) || 0;

  const investmentRounds = useMemo(() => {
    const grouped = new Map<string, { shareClass: string; investors: number; shares: number; amountCr: number; avgCosts: number[] }>();
    filteredRows.forEach((row) => {
      const key = row.shareClass || 'Equity';
      const existing = grouped.get(key) || { shareClass: key, investors: 0, shares: 0, amountCr: 0, avgCosts: [] };
      existing.investors += 1;
      existing.shares += parseNum(row.shares);
      existing.amountCr += parseNum(row.investedAmount);
      const cost = parseNum(row.avgCost);
      if (cost > 0) existing.avgCosts.push(cost);
      grouped.set(key, existing);
    });
    return Array.from(grouped.values()).map((r, idx) => ({
      id: idx + 1,
      ...r,
      avgCost: r.avgCosts.length > 0 ? Math.round(r.avgCosts.reduce((a, b) => a + b, 0) / r.avgCosts.length) : 0,
      ownershipPct: totalSharesCount > 0 ? ((r.shares / totalSharesCount) * 100).toFixed(2) : '0.00',
    }));
  }, [filteredRows, totalSharesCount]);

  const buildTopThreePieData = (entries: { label: string; value: number }[], palette: string[]) => {
    const total = entries.reduce((sum, e) => sum + e.value, 0);
    const sorted = [...entries].filter((e) => e.value > 0).sort((a, b) => b.value - a.value);
    const topThree = sorted.slice(0, 3);
    const rest = sorted.slice(3);
    const restValue = rest.reduce((sum, e) => sum + e.value, 0);
    return [
      ...topThree.map((item, idx) => ({
        label: item.label,
        percent: total > 0 ? (item.value / total) * 100 : 0,
        color: palette[idx % palette.length],
      })),
      ...(restValue > 0
        ? [
          {
            label: `Others (${rest.length})`,
            percent: total > 0 ? (restValue / total) * 100 : 0,
            color: palette[3 % palette.length],
          },
        ]
        : []),
    ];
  };

  const summaryPieData = useMemo(() => {
    const palette = ['#2563eb', '#10b981', '#c084fc', '#eab308'];
    return buildTopThreePieData(
      capTableState.map((item) => ({
        label: item.name,
        value: parseNum(item.shares) || parseNum(item.ownership),
      })),
      palette
    );
  }, [capTableState]);

  const shareClassPieData = useMemo(() => {
    const palette = ['#2563eb', '#8b5cf6', '#f59e0b', '#f43f5e'];
    const grouped = new Map<string, number>();
    capTableState.forEach((row) => {
      const key = row.shareClass || 'Equity';
      grouped.set(key, (grouped.get(key) || 0) + parseNum(row.shares));
    });
    return buildTopThreePieData(
      Array.from(grouped.entries()).map(([label, value]) => ({ label, value })),
      palette
    );
  }, [capTableState]);

  const categoryPieData = useMemo(() => {
    const palette = ['#2563eb', '#8b5cf6', '#f97316', '#10b981'];
    const grouped = new Map<string, number>();
    capTableState.forEach((row) => {
      const key = row.category || 'Institutional';
      grouped.set(key, (grouped.get(key) || 0) + parseNum(row.shares));
    });
    return buildTopThreePieData(
      Array.from(grouped.entries()).map(([label, value]) => ({ label, value })),
      palette
    );
  }, [capTableState]);

  const handleExportCsv = () => {
    const headers = ['#', 'Shareholder Name', 'Category', 'Share Class', 'No. of Shares', 'Ownership (%)', 'Invested Amount (₹ Cr)', 'Avg. Cost (₹)', 'Status'];
    const rows = filteredRows.map((r) => [
      r.id,
      `"${String(r.name || '').replace(/"/g, '""')}"`,
      `"${String(r.category || '').replace(/"/g, '""')}"`,
      `"${String(r.shareClass || '').replace(/"/g, '""')}"`,
      `"${String(r.shares || '').replace(/"/g, '""')}"`,
      `"${String(r.ownership || '').replace(/"/g, '""')}"`,
      `"${String(r.investedAmount || '').replace(/"/g, '""')}"`,
      `"${String(r.avgCost || '').replace(/"/g, '""')}"`,
      r.status || 'Active'
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cap-table-${selectedSubsidiary.toLowerCase().replace(/\s+/g, '-')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="captable-container">
      {/* Top Universal Header */}
      <Header
        placeholder="Search companies, subsidiaries, trades, members, reports..."
        userSubtitle="Subsidiary Administration"
      />

      {/* Main Page Content */}
      <div className="captable-content">
        {/* Title Row */}
        <div className="ct-header-row">
          <div className="ct-title-area">
            <h1>Cap Table</h1>
            <p>Complete shareholding structure, ownership, dilution and investment history.</p>
          </div>

          <div className="ct-actions-area" ref={actionsRef}>
            <div style={{ position: 'relative' }}>
              <button
                className="ct-select-btn"
                type="button"
                onClick={() => {
                  setIsStatusMenuOpen(false);
                  setIsSubsidiaryMenuOpen((o) => !o);
                }}
              >
                <span>{selectedSubsidiary}</span>
                <ChevronDown size={14} color="#64748b" />
              </button>
              {isSubsidiaryMenuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    right: 0,
                    minWidth: '210px',
                    maxHeight: '240px',
                    overflowY: 'auto',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)',
                    padding: '4px',
                    zIndex: 50
                  }}
                >
                  {subsidiaryOptions.map((subName) => (
                    <button
                      key={subName}
                      type="button"
                      onClick={() => {
                        setSelectedSubsidiary(subName);
                        setIsSubsidiaryMenuOpen(false);
                      }}
                      style={{
                        width: '100%',
                        padding: '7px 10px',
                        border: 'none',
                        borderRadius: '6px',
                        backgroundColor: selectedSubsidiary === subName ? '#eff6ff' : 'transparent',
                        color: selectedSubsidiary === subName ? '#2563eb' : '#334155',
                        fontSize: '12px',
                        fontWeight: selectedSubsidiary === subName ? 600 : 500,
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      {subName}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div style={{ position: 'relative' }}>
              <button
                className="ct-status-pill"
                type="button"
                onClick={() => {
                  setIsSubsidiaryMenuOpen(false);
                  setIsStatusMenuOpen((o) => !o);
                }}
                style={{
                  cursor: 'pointer',
                  ...(statusFilter === 'Inactive'
                    ? { backgroundColor: '#fef2f2', borderColor: '#fecaca', color: '#dc2626' }
                    : statusFilter === 'All'
                      ? { backgroundColor: '#f8fafc', borderColor: '#cbd5e1', color: '#334155' }
                      : {})
                }}
              >
                <span
                  className="ct-dot-green"
                  style={{
                    backgroundColor:
                      statusFilter === 'Inactive'
                        ? '#dc2626'
                        : statusFilter === 'All'
                          ? '#2563eb'
                          : undefined
                  }}
                ></span>
                <span>{statusFilter === 'All' ? 'All Status' : statusFilter}</span>
                <ChevronDown
                  size={12}
                  color={
                    statusFilter === 'Inactive'
                      ? '#dc2626'
                      : statusFilter === 'All'
                        ? '#475569'
                        : '#15803d'
                  }
                />
              </button>
              {isStatusMenuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    right: 0,
                    minWidth: '140px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)',
                    padding: '4px',
                    zIndex: 50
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
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '7px 10px',
                        border: 'none',
                        borderRadius: '6px',
                        backgroundColor: statusFilter === opt ? '#eff6ff' : 'transparent',
                        color: statusFilter === opt ? '#2563eb' : '#334155',
                        fontSize: '12px',
                        fontWeight: statusFilter === opt ? 600 : 500,
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <span
                        style={{
                          width: '7px',
                          height: '7px',
                          borderRadius: '50%',
                          backgroundColor:
                            opt === 'Active' ? '#22c55e' : opt === 'Inactive' ? '#ef4444' : '#3b82f6'
                        }}
                      />
                      <span>{opt === 'All' ? 'All Status' : opt}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              className="btn-add-transaction"
              type="button"
              onClick={() => setIsAddTxModalOpen(true)}
            >
              <FileText size={14} strokeWidth={2.5} />
              <span>Add Transaction</span>
            </button>

            <button className="btn-export" type="button" onClick={handleExportCsv}>
              <Download size={14} color="#475569" />
              <span>Export</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Cards in a Row */}
        <div className="ct-kpi-row">
          {/* Total Shares */}
          <div className="ct-kpi-card card-blue">
            <div className="ct-kpi-icon-box blue">
              <PieChartIcon size={22} color="#2563eb" />
            </div>
            <div className="ct-kpi-info">
              <span className="ct-kpi-title">Total Shares</span>
              <span className="ct-kpi-value">{totalSharesCount.toLocaleString('en-IN')}</span>
              <div className="ct-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Total Equity Value */}
          <div className="ct-kpi-card card-green">
            <div className="ct-kpi-icon-box green">
              <IndianRupee size={22} color="#16a34a" />
            </div>
            <div className="ct-kpi-info">
              <span className="ct-kpi-title">Total Equity Value</span>
              <span className="ct-kpi-value">₹ {totalEquityCr.toFixed(1)} Cr</span>
              <div className="ct-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Total Shareholders */}
          <div className="ct-kpi-card card-rose">
            <div className="ct-kpi-icon-box rose">
              <Users size={22} color="#e11d48" />
            </div>
            <div className="ct-kpi-info">
              <span className="ct-kpi-title">Total Shareholders</span>
              <span className="ct-kpi-value">{totalShareholdersCount}</span>
              <div className="ct-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Share Classes */}
          <div className="ct-kpi-card card-indigo">
            <div className="ct-kpi-icon-box indigo">
              <Layers size={22} color="#2563eb" />
            </div>
            <div className="ct-kpi-info">
              <span className="ct-kpi-title">Share Classes</span>
              <span className="ct-kpi-value">{totalShareClassesCount}</span>
              <div className="ct-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main 5-Section Vertical Layout */}
        <div className="captable-dashboard-grid">
          {/* ================= SECTION 1: Cap Table (Full Width) ================= */}
          <div className="ct-card ct-table-card">
            {/* Card Header with Tabs and Search/Filter */}
            <div className="ct-card-header">
              <div className="ct-tabs-nav">
                {(['Current Cap Table', 'Fully Diluted', 'Investment Rounds', 'Dilution Analysis', 'Historical Cap Table'] as const).map(tab => (
                  <button
                    key={tab}
                    type="button"
                    className={`ct-tab-item ${activeTab === tab ? 'active' : ''}`}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="ct-table-controls">
                <div className="ct-search-box">
                  <Search size={14} color="#94a3b8" />
                  <input
                    type="text"
                    placeholder="Search shareholder, investor..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Table Wrapper */}
            <div className="ct-table-wrapper">
              {activeTab === 'Current Cap Table' && (
                <table className="ct-data-table">
                  <thead>
                    <tr>
                      <th>Shareholder Name</th>
                      <th>Category</th>
                      <th>Share Class</th>
                      <th>No. of Shares</th>
                      <th>Ownership (%)</th>
                      <th>Invested Amount (₹ Cr)</th>
                      <th>Avg. Cost (₹)</th>
                      <th>Status</th>
                      <th style={{ width: '26px', textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedRows.length === 0 ? (
                      <tr>
                        <td colSpan={10} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                          No shareholders found
                        </td>
                      </tr>
                    ) : (
                      paginatedRows.map((row) => (
                        <tr key={row.id}>
                          <td>
                            <div className="ct-shareholder-cell">
                              <div
                                className="ct-avatar"
                                style={{ backgroundColor: row.avatarBg, color: row.avatarColor }}
                              >
                                {row.initials}
                              </div>
                              <span className="ct-shareholder-name">{row.name}</span>
                            </div>
                          </td>
                          <td>
                            <span className={`ct-badge-cat ${(row.category || '').toLowerCase()}`}>
                              {row.category}
                            </span>
                          </td>
                          <td>{row.shareClass}</td>
                          <td style={{ fontWeight: 500 }}>{row.shares}</td>
                          <td style={{ fontWeight: 500 }}>{row.ownership}</td>
                          <td style={{ fontWeight: 500 }}>{row.investedAmount}</td>
                          <td style={{ fontWeight: 500 }}>{row.avgCost}</td>
                          <td>
                              <span className={`ct-badge-status ${(row.status || 'Active').toLowerCase().replace(/\s+/g, '-')}`}>
                                {row.status || 'Active'}
                              </span>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <button className="ct-action-btn" type="button" title="Actions">
                              <MoreVertical size={14} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}

              {activeTab === 'Fully Diluted' && (
                <table className="ct-data-table">
                  <thead>
                    <tr>
                      <th>Shareholder Name</th>
                      <th>Category</th>
                      <th>Share Class</th>
                      <th>Basic Shares</th>
                      <th>Basic Ownership (%)</th>
                      <th>Diluted Ownership (%)</th>
                      <th>Invested Amount (₹ Cr)</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedRows.length === 0 ? (
                      <tr>
                        <td colSpan={9} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                          No shareholders found
                        </td>
                      </tr>
                    ) : (
                      paginatedRows.map((row) => {
                        const shareNum = parseNum(row.shares);
                        const basicPct = totalSharesCount > 0 ? (shareNum / totalSharesCount) * 100 : parseNum(row.ownership);
                        const dilutedPct = totalSharesCount > 0 ? (shareNum / totalSharesCount) * 100 : basicPct;
                        return (
                          <tr key={row.id}>
                              <td>
                              <div className="ct-shareholder-cell">
                                <div
                                  className="ct-avatar"
                                  style={{ backgroundColor: row.avatarBg, color: row.avatarColor }}
                                >
                                  {row.initials}
                                </div>
                                <span className="ct-shareholder-name">{row.name}</span>
                              </div>
                            </td>
                            <td>
                              <span className={`ct-badge-cat ${(row.category || '').toLowerCase()}`}>
                                {row.category}
                              </span>
                            </td>
                            <td>{row.shareClass}</td>
                            <td style={{ fontWeight: 500 }}>{row.shares}</td>
                            <td style={{ fontWeight: 500 }}>{basicPct.toFixed(2)}%</td>
                            <td style={{ fontWeight: 600, color: '#2563eb' }}>{dilutedPct.toFixed(2)}%</td>
                            <td style={{ fontWeight: 500 }}>{row.investedAmount}</td>
                            <td>
                              <span className={`ct-badge-status ${(row.status || 'Active').toLowerCase().replace(/\s+/g, '-')}`}>{row.status || 'Active'}</span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              )}

              {activeTab === 'Investment Rounds' && (
                <table className="ct-data-table">
                  <thead>
                    <tr>
                      <th>Round / Share Class</th>
                      <th>Investors</th>
                      <th>Shares Issued</th>
                      <th>Capital Raised (₹ Cr)</th>
                      <th>Avg. Issue Price (₹)</th>
                      <th>Pool Share (%)</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {investmentRounds.length === 0 ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                          No investment rounds found
                        </td>
                      </tr>
                    ) : (
                      investmentRounds.map((round) => (
                        <tr key={round.id}>
                          <td className="ct-col-num" style={{ textAlign: 'center' }}>{round.id}</td>
                          <td style={{ fontWeight: 600, color: '#0f172a' }}>{round.shareClass}</td>
                          <td>{round.investors}</td>
                          <td style={{ fontWeight: 500 }}>{round.shares.toLocaleString('en-IN')}</td>
                          <td style={{ fontWeight: 600, color: '#15803d' }}>₹ {round.amountCr.toFixed(2)} Cr</td>
                          <td>₹ {round.avgCost.toLocaleString('en-IN')}</td>
                          <td style={{ fontWeight: 500 }}>{round.ownershipPct}%</td>
                          <td>
                            <span className="ct-badge-status closed">Closed</span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}

              {activeTab === 'Dilution Analysis' && (
                <table className="ct-data-table">
                  <thead>
                    <tr>
                      <th>Shareholder Name</th>
                      <th>Share Class</th>
                      <th>Current Shares</th>
                      <th>Current (%)</th>
                      <th>Post-Issue (%)</th>
                      <th>Dilution Impact</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedRows.length === 0 ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                          No dilution records found
                        </td>
                      </tr>
                    ) : (
                      paginatedRows.map((row) => {
                        const currentPct = parseNum(row.ownership);
                        const shareNum = parseNum(row.shares);
                        const computedPct = totalSharesCount > 0 ? (shareNum / totalSharesCount) * 100 : currentPct;
                        const delta = computedPct - currentPct;
                        return (
                          <tr key={row.id}>
                              <td>
                              <div className="ct-shareholder-cell">
                                <div
                                  className="ct-avatar"
                                  style={{ backgroundColor: row.avatarBg, color: row.avatarColor }}
                                >
                                  {row.initials}
                                </div>
                                <span className="ct-shareholder-name">{row.name}</span>
                              </div>
                            </td>
                            <td>{row.shareClass}</td>
                            <td style={{ fontWeight: 500 }}>{row.shares}</td>
                            <td style={{ fontWeight: 500 }}>{currentPct.toFixed(2)}%</td>
                            <td style={{ fontWeight: 600, color: '#2563eb' }}>{computedPct.toFixed(2)}%</td>
                            <td style={{ fontWeight: 600, color: delta < 0 ? '#dc2626' : '#15803d' }}>
                              {delta >= 0 ? `+${delta.toFixed(2)}%` : `${delta.toFixed(2)}%`}
                            </td>
                            <td>
                              <span className={`ct-badge-status ${(row.status || 'Active').toLowerCase().replace(/\s+/g, '-')}`}>{row.status || 'Active'}</span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              )}

              {activeTab === 'Historical Cap Table' && (
                <table className="ct-data-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Event / Transaction</th>
                      <th>Shareholder / Party</th>
                      <th>Shares</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentTransactions.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                          No historical cap table events found
                        </td>
                      </tr>
                    ) : (
                      recentTransactions
                        .filter((tx) => {
                          if (!searchQuery) return true;
                          const q = searchQuery.toLowerCase();
                          return (
                            (tx.title || tx.type || '').toLowerCase().includes(q) ||
                            (tx.party || '').toLowerCase().includes(q) ||
                            (tx.date || '').toLowerCase().includes(q)
                          );
                        })
                        .map((tx, idx) => (
                          <tr key={tx.id || idx}>
                            <td style={{ color: '#64748b' }}>{tx.date}</td>
                            <td style={{ fontWeight: 600, color: '#0f172a' }}>{tx.title || tx.type || 'Transaction'}</td>
                            <td>{tx.party || selectedSubsidiary}</td>
                            <td style={{ fontWeight: 500 }}>{tx.shares}</td>
                            <td style={{ fontWeight: 600, color: '#15803d' }}>{tx.amount || tx.price}</td>
                            <td>
                              <span className={`ct-badge-status ${(tx.status || 'Recorded').toLowerCase().replace(/\s+/g, '-')}`}>{tx.status || 'Recorded'}</span>
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              )}
            </div>

            {/* Table Footer / Pagination */}
            <div className="ct-table-footer">
              <span>
                Showing {filteredRows.length === 0 ? 0 : startIdx + 1} to{' '}
                {Math.min(startIdx + pageSize, filteredRows.length)} of {filteredRows.length} shareholders
              </span>
              <div className="ct-pagination-group">
                <div className="ct-pagination-controls">
                  <button
                    className="ct-page-btn"
                    type="button"
                    disabled={safeCurrentPage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  >
                    &lt;
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      className={`ct-page-btn ${safeCurrentPage === page ? 'active' : ''}`}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    className="ct-page-btn"
                    type="button"
                    disabled={safeCurrentPage === totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  >
                    &gt;
                  </button>
                </div>

                <select className="ct-page-size-select" defaultValue="10">
                  <option value="10">10 / page</option>
                  <option value="20">20 / page</option>
                  <option value="50">50 / page</option>
                </select>
              </div>
            </div>
          </div>

          {/* ================= SECTION 2: Shareholding Summary & Key Information ================= */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
              gap: '12px',
              alignItems: 'stretch',
              width: '100%',
              minWidth: 0
            }}
          >
            {/* Card 1: Shareholding Summary */}
            <div className="ct-card ct-summary-card" style={{ minWidth: 0, boxSizing: 'border-box', padding: '18px 20px', minHeight: '220px' }}>
              <h3 className="ct-summary-title" style={{ fontSize: '14px', marginBottom: '14px' }}>Shareholding Summary</h3>

              <div className="ct-summary-donut-area">
                <CapTableSolidPie data={summaryPieData} />

                <div className="ct-donut-legend-col">
                  {summaryPieData.length === 0 ? (
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>No ownership data</div>
                  ) : (
                    summaryPieData.map((item, idx) => (
                      <div className="ct-legend-row" key={idx}>
                        <div className="ct-legend-label">
                          <span className="ct-legend-dot" style={{ backgroundColor: item.color }}></span>
                          <span title={item.label}>{item.label}</span>
                        </div>
                        <span className="ct-legend-val">{item.percent.toFixed(1)}%</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Card 2: Key Information */}
            <div className="ct-card ct-keyinfo-card" style={{ minWidth: 0, boxSizing: 'border-box', padding: '18px 20px', minHeight: '220px' }}>
              <div className="ct-keyinfo-header">
                <BookOpen size={16} color="#2563eb" />
                <h4>Key Information</h4>
              </div>

              <div className="ct-keyinfo-list">
                <div className="ct-keyinfo-row">
                  <span>Authorized Capital</span>
                  <span className="ct-keyinfo-val">₹ {totalEquityCr.toFixed(2)} Cr</span>
                </div>
                <div className="ct-keyinfo-row">
                  <span>Issued Capital</span>
                  <span className="ct-keyinfo-val">₹ {totalEquityCr.toFixed(2)} Cr</span>
                </div>
                <div className="ct-keyinfo-row">
                  <span>Paid-up Capital</span>
                  <span className="ct-keyinfo-val">₹ {totalEquityCr.toFixed(2)} Cr</span>
                </div>
                <div className="ct-keyinfo-row">
                  <span>Total Shares</span>
                  <span className="ct-keyinfo-val">{totalSharesCount.toLocaleString('en-IN')}</span>
                </div>
                <div className="ct-keyinfo-row">
                  <span>Face Value</span>
                  <span className="ct-keyinfo-val">{capTableState[0]?.avgCost || '₹ 0'}</span>
                </div>
                <div className="ct-keyinfo-row">
                  <span>Share Classes</span>
                  <span className="ct-keyinfo-val">{totalShareClassesCount}</span>
                </div>
                <div className="ct-keyinfo-row">
                  <span>Shareholders</span>
                  <span className="ct-keyinfo-val">{totalShareholdersCount}</span>
                </div>
                <div className="ct-keyinfo-row">
                  <span>Last Updated</span>
                  <span className="ct-keyinfo-val">{recentTransactions[0]?.date || '-'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* ================= SECTION 3: Ownership by Share Class & Ownership by Category ================= */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
              gap: '12px',
              alignItems: 'stretch',
              width: '100%',
              minWidth: 0
            }}
          >
            {/* Chart 1: Ownership by Share Class */}
            <div className="ct-card ct-chart-card" style={{ minWidth: 0, boxSizing: 'border-box', padding: '18px 20px', minHeight: '220px' }}>
              <div className="ct-chart-header">
                <div className="ct-chart-icon-badge">
                  <BarChart2 size={12} color="#ffffff" />
                </div>
                <h3>Ownership by Share Class</h3>
              </div>
              <div className="ct-donut-container">
                <CapTableSolidPie data={shareClassPieData} />

                <div className="ct-donut-legend-col">
                  {shareClassPieData.length === 0 ? (
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>No share class data</div>
                  ) : (
                    shareClassPieData.map((item, idx) => (
                      <div className="ct-legend-row" key={idx}>
                        <div className="ct-legend-label">
                          <span className="ct-legend-dot" style={{ backgroundColor: item.color }}></span>
                          <span title={item.label}>{item.label}</span>
                        </div>
                        <span className="ct-legend-val">{item.percent.toFixed(1)}%</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Chart 2: Ownership by Category */}
            <div className="ct-card ct-chart-card" style={{ minWidth: 0, boxSizing: 'border-box', padding: '18px 20px', minHeight: '220px' }}>
              <div className="ct-chart-header">
                <div className="ct-chart-icon-badge">
                  <PieChartIcon size={12} color="#ffffff" />
                </div>
                <h3>Ownership by Category</h3>
              </div>
              <div className="ct-donut-container">
                <CapTableSolidPie data={categoryPieData} />

                <div className="ct-donut-legend-col">
                  {categoryPieData.length === 0 ? (
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>No category data</div>
                  ) : (
                    categoryPieData.map((item, idx) => (
                      <div className="ct-legend-row" key={idx}>
                        <div className="ct-legend-label">
                          <span className="ct-legend-dot" style={{ backgroundColor: item.color }}></span>
                          <span title={item.label}>{item.label}</span>
                        </div>
                        <span className="ct-legend-val">{item.percent.toFixed(1)}%</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ================= SECTION 4: Investment vs Ownership (Full Width) ================= */}
          <div className="ct-card ct-chart-card" style={{ width: '100%', padding: '18px 20px' }}>
            <div className="ct-chart-header">
              <div className="ct-chart-icon-badge">
                <BarChart2 size={12} color="#ffffff" />
              </div>
              <h3>Investment vs Ownership</h3>
            </div>
            <div className="ct-combo-chart-wrapper">
              {(() => {
                const chartItems = [...capTableState]
                  .sort((a, b) => parseNum(b.investedAmount) - parseNum(a.investedAmount))
                  .slice(0, 6)
                  .map((r) => ({
                    label: (r.name || '').split(' ').slice(0, 2).join(' '),
                    investment: parseNum(r.investedAmount),
                    ownership: totalSharesCount > 0 ? (parseNum(r.shares) / totalSharesCount) * 100 : parseNum(r.ownership),
                  }));

                if (chartItems.length === 0) {
                  return (
                    <div style={{ padding: '32px', textAlign: 'center', color: '#94a3b8', fontSize: '12px' }}>
                      No investment vs ownership data
                    </div>
                  );
                }

                const maxInv = Math.max(1, ...chartItems.map((d) => d.investment));
                const maxOwn = Math.max(10, ...chartItems.map((d) => d.ownership));
                const plotLeft = 64;
                const plotRight = 936;
                const plotWidth = plotRight - plotLeft;
                const step = plotWidth / Math.max(1, chartItems.length);
                const chartTop = 24;
                const chartBottom = 208;
                const chartHeight = chartBottom - chartTop;

                const points = chartItems.map((d, i) => {
                  const x = plotLeft + step * i + step / 2;
                  const barH = Math.max(4, (d.investment / maxInv) * chartHeight);
                  const lineY = chartBottom - (d.ownership / maxOwn) * chartHeight;
                  return { ...d, x, barH, lineY };
                });

                const pathD = points
                  .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)},${p.lineY.toFixed(1)}`)
                  .join(' ');

                const gridYs = [24, 70, 116, 162, 208];

                return (
                  <svg className="ct-combo-chart-svg" viewBox="0 0 1000 245" style={{ width: '100%', height: 'auto', display: 'block' }}>
                    {gridYs.map((gy, gi) => (
                      <line
                        key={gi}
                        x1="54"
                        y1={gy}
                        x2="946"
                        y2={gy}
                        stroke={gi === 4 ? '#cbd5e1' : '#f1f5f9'}
                        strokeDasharray={gi === 4 ? undefined : '4 4'}
                      />
                    ))}

                    <text x="46" y="28" textAnchor="end" fontSize="11" fill="#64748b">{maxInv.toFixed(1)}</text>
                    <text x="46" y="74" textAnchor="end" fontSize="11" fill="#64748b">{(maxInv * 0.75).toFixed(1)}</text>
                    <text x="46" y="120" textAnchor="end" fontSize="11" fill="#64748b">{(maxInv * 0.5).toFixed(1)}</text>
                    <text x="46" y="166" textAnchor="end" fontSize="11" fill="#64748b">{(maxInv * 0.25).toFixed(1)}</text>
                    <text x="46" y="212" textAnchor="end" fontSize="11" fill="#64748b">0</text>

                    <text x="14" y="116" textAnchor="middle" fontSize="10.5" fill="#64748b" transform="rotate(-90 14 116)">
                      Investment (₹ Cr)
                    </text>

                    <text x="954" y="28" textAnchor="start" fontSize="11" fill="#64748b">{Math.round(maxOwn)}%</text>
                    <text x="954" y="74" textAnchor="start" fontSize="11" fill="#64748b">{Math.round(maxOwn * 0.75)}%</text>
                    <text x="954" y="120" textAnchor="start" fontSize="11" fill="#64748b">{Math.round(maxOwn * 0.5)}%</text>
                    <text x="954" y="166" textAnchor="start" fontSize="11" fill="#64748b">{Math.round(maxOwn * 0.25)}%</text>
                    <text x="954" y="212" textAnchor="start" fontSize="11" fill="#64748b">0%</text>

                    <text x="988" y="116" textAnchor="middle" fontSize="10.5" fill="#64748b" transform="rotate(90 988 116)">
                      Ownership (%)
                    </text>

                    {points.map((p, idx) => (
                      <g key={idx}>
                        <rect
                          x={p.x - 20}
                          y={chartBottom - p.barH}
                          width="40"
                          height={p.barH}
                          rx="4"
                          fill="#60a5fa"
                        />
                        <text x={p.x} y="229" textAnchor="middle" fontSize="11.5" fontWeight={500} fill="#475569">
                          {p.label.length > 16 ? `${p.label.slice(0, 15)}..` : p.label}
                        </text>
                      </g>
                    ))}

                    {points.length > 1 && (
                      <path d={pathD} fill="none" stroke="#f59e0b" strokeWidth="2.5" />
                    )}

                    {points.map((p, idx) => (
                      <circle
                        key={`dot-${idx}`}
                        cx={p.x}
                        cy={p.lineY}
                        r="4.5"
                        fill="#f59e0b"
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                    ))}
                  </svg>
                );
              })()}

              <div className="ct-combo-legend">
                <div className="ct-combo-legend-item">
                  <span className="ct-legend-box"></span>
                  <span>Investment (₹ Cr)</span>
                </div>
                <div className="ct-combo-legend-item">
                  <span className="ct-legend-dot-orange"></span>
                  <span>Ownership %</span>
                </div>
              </div>
            </div>
          </div>

          {/* ================= SECTION 5: Recent Transactions (Full Width) ================= */}
          <div className="ct-card ct-transactions-card" style={{ width: '100%' }}>
            <div className="ct-tx-header">
              <div className="ct-tx-title-group">
                <div className="ct-chart-icon-badge">
                  <Receipt size={12} color="#ffffff" />
                </div>
                <h4>Recent Transactions</h4>
              </div>
              <button
                className="ct-tx-view-all"
                type="button"
                onClick={() => {
                  setActiveTab('Historical Cap Table');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                View All
              </button>
            </div>

            <table className="ct-tx-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Shares</th>
                  <th>Price (₹)</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>
                      No recent transactions
                    </td>
                  </tr>
                ) : (
                  recentTransactions.map((tx) => (
                    <tr key={tx.id}>
                      <td>
                        <div className="ct-tx-date-cell">
                          <span className={`ct-tx-icon-circle ${tx.iconType}`}>
                            {tx.type === 'Issuance' ? (
                              <FileText size={10} strokeWidth={2.5} />
                            ) : (
                              <ArrowRight size={10} strokeWidth={2.5} />
                            )}
                          </span>
                          <span>{tx.date}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`ct-badge-tx ${(tx.type || '').toLowerCase()}`}>
                          {tx.type}
                        </span>
                      </td>
                      <td style={{ fontWeight: 500 }}>{tx.shares}</td>
                      <td style={{ fontWeight: 500 }}>{tx.price}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Transaction Modal */}
      {isAddTxModalOpen && (
        <div className="ct-modal-backdrop" onClick={() => setIsAddTxModalOpen(false)}>
          <div className="ct-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="ct-modal-header">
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
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="12" y1="18" x2="12" y2="12" />
                    <line x1="9" y1="15" x2="15" y2="15" />
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>Add New Transaction</h3>
                  <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>Record a share issuance, transfer, or buyback in the cap table</p>
                </div>
              </div>
              <button
                className="ct-modal-close"
                type="button"
                onClick={() => setIsAddTxModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="ct-modal-body">
              <div className="ct-form-group">
                <label>Transaction Type</label>
                <select
                  value={txForm.type}
                  onChange={(e) => setTxForm((f) => ({ ...f, type: e.target.value }))}
                >
                  <option value="Issuance">Issuance</option>
                  <option value="Transfer">Transfer</option>
                  <option value="Buyback">Buyback</option>
                </select>
              </div>
              <div className="ct-form-group">
                <label>Shareholder / Investor Name</label>
                <input
                  type="text"
                  placeholder="e.g. Green Future Fund"
                  value={txForm.investorName}
                  onChange={(e) => setTxForm((f) => ({ ...f, investorName: e.target.value }))}
                />
              </div>
              <div className="ct-form-group">
                <label>Share Class</label>
                <select
                  value={txForm.shareClass}
                  onChange={(e) => setTxForm((f) => ({ ...f, shareClass: e.target.value }))}
                >
                  <option value="Equity (ES)">Equity (ES)</option>
                  <option value="Preference (PS)">Preference (PS)</option>
                  <option value="Series A (A1)">Series A (A1)</option>
                  <option value="ESOP (ESOP)">ESOP (ESOP)</option>
                </select>
              </div>
              <div className="ct-form-group">
                <label>No. of Shares</label>
                <input
                  type="text"
                  placeholder="e.g. 1,00,000"
                  value={txForm.shares}
                  onChange={(e) => setTxForm((f) => ({ ...f, shares: e.target.value }))}
                />
              </div>
              <div className="ct-form-group">
                <label>Price per Share (₹)</label>
                <input
                  type="text"
                  placeholder="e.g. 100"
                  value={txForm.price}
                  onChange={(e) => setTxForm((f) => ({ ...f, price: e.target.value }))}
                />
              </div>
            </div>
            <div className="ct-modal-footer">
              <button
                className="btn-secondary"
                type="button"
                onClick={() => setIsAddTxModalOpen(false)}
              >
                Cancel
              </button>
              <button
                className="btn-primary"
                type="button"
                onClick={() => {
                  const shareNum = parseNum(txForm.shares);
                  const priceNum = parseNum(txForm.price);
                  if (txForm.investorName.trim() && shareNum > 0) {
                    const amountCr = ((shareNum * priceNum) / 10000000).toFixed(2);
                    const todayStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
                    const newTx: TransactionItem = {
                      id: Date.now(),
                      date: todayStr,
                      type: txForm.type as any,
                      title: `${txForm.type} - ${txForm.shareClass}`,
                      party: txForm.investorName.trim(),
                      shares: shareNum.toLocaleString('en-IN'),
                      price: priceNum.toLocaleString('en-IN'),
                      amount: `₹ ${amountCr} Cr`,
                      iconType: txForm.type === 'Issuance' ? 'blue' : 'purple'
                    };
                    setRecentTransactions((prev) => [newTx, ...prev]);

                    const nameTrim = txForm.investorName.trim();
                    const initials = nameTrim
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((w) => w[0]?.toUpperCase() || '')
                      .join('') || 'SH';
                    const newTotalShares = totalSharesCount + shareNum;
                    const newRow: CapTableRow = {
                      id: capTableState.length > 0 ? Math.max(...capTableState.map((r) => r.id)) + 1 : 1,
                      initials,
                      name: nameTrim,
                      category: 'Institutional',
                      shareClass: txForm.shareClass,
                      shares: shareNum.toLocaleString('en-IN'),
                      ownership: newTotalShares > 0 ? ((shareNum / newTotalShares) * 100).toFixed(2) : '0.00',
                      investedAmount: amountCr,
                      avgCost: String(priceNum),
                      status: 'Active',
                      avatarBg: '#eff6ff',
                      avatarColor: '#2563eb'
                    };
                    setCapTableState((prev) => [...prev, newRow]);
                    setTxForm({ type: 'Issuance', investorName: '', shareClass: 'Equity (ES)', shares: '', price: '' });
                  }
                  setIsAddTxModalOpen(false);
                }}
              >
                Save Transaction
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CapTable;
