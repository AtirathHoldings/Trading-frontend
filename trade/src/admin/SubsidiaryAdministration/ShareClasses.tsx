import React, { useState, useEffect, useRef } from 'react';
import { 
  Layers, 
  PieChart as PieChartIcon, 
  Coins, 
  Users, 
  ArrowUp, 
  Search, 
  Eye, 
  Plus, 
  ChevronDown, 
  X, 
  Edit3, 
  BarChart2,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import Header from '../../components/Header';
import { adminSubsidiaryApi, adminParentApi } from '../adminApi';
import '../../adminstyle/subsidarystyle/ShareClasses.css';

interface ShareClassItem {
  id: number;
  name: string;
  code: string;
  type: 'Equity' | 'Preference';
  faceValue: number;
  issuedShares: string;
  authorizedShares: string;
  approxValue: string;
  votingRights: string;
  dividendRights: string;
  transferability: string;
  investorCategory: string;
  status: 'Active' | 'Inactive';
  createdOn: string;
  lastUpdated: string;
  description: string;
}

// Compact Responsive Solid Pie Chart Component
const MiniDonut = ({
  data,
}: {
  data: { label: string; percent: number; color: string }[];
  centerTotal?: string;
  centerLabel?: string;
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const size = 104;
  const cx = size / 2;
  const cy = size / 2;
  const r = 44;

  const validSlices = data.filter((item) => item.percent > 0);
  const totalPercent = validSlices.reduce((sum, item) => sum + item.percent, 0);

  let currentAngle = -Math.PI / 2;
  const slices = validSlices.map((item, idx) => {
    const fraction = totalPercent > 0 ? item.percent / totalPercent : 0;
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

    const pathD = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
    const labelR = r * 0.6;
    const labelX = cx + labelR * Math.cos(midAngle);
    const labelY = cy + labelR * Math.sin(midAngle);

    return {
      ...item,
      idx,
      sliceAngle,
      midAngle,
      pathD,
      labelX,
      labelY,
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
            maxWidth: '250px',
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
              left: '47px',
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
                {slice.sliceAngle > 0.38 && (
                  <text
                    x={slice.isFullCircle ? cx : slice.labelX}
                    y={slice.isFullCircle ? cy : slice.labelY}
                    fill="#ffffff"
                    fontSize="8.5"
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

const ShareClasses = () => {
  const [selectedSubsidiary, setSelectedSubsidiary] = useState('All Subsidiaries');
  const [activeFilterTab, setActiveFilterTab] = useState<'All' | 'Equity' | 'Preference' | 'Other'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRows, setSelectedRows] = useState<number[]>([1]);
  const [selectedShareClassId, setSelectedShareClassId] = useState<number>(1);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [activeDetailsTab, setActiveDetailsTab] = useState('Details');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All');
  const [isStatusMenuOpen, setIsStatusMenuOpen] = useState(false);
  const [subsidiaryOptions, setSubsidiaryOptions] = useState<string[]>(['All Subsidiaries']);
  const [isSubsidiaryMenuOpen, setIsSubsidiaryMenuOpen] = useState(false);
  const [subsidiarySearch, setSubsidiarySearch] = useState('');
  const actionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (actionsRef.current && !actionsRef.current.contains(event.target as Node)) {
        setIsSubsidiaryMenuOpen(false);
        setSubsidiarySearch('');
        setIsStatusMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingClassId, setEditingClassId] = useState<number | null>(null);
  const [formError, setFormError] = useState('');
  const [classForm, setClassForm] = useState({
    name: '',
    type: 'Equity' as 'Equity' | 'Preference',
    faceValue: '10',
    issuedShares: '',
    authorizedShares: '',
    votingRights: '1 vote / share',
    dividendRights: 'Pro-rata',
    transferability: 'Free Transferable',
    investorCategory: 'Institutional, Retail',
    status: 'Active' as 'Active' | 'Inactive',
    description: ''
  });

  const mapShareClass = (c: any): ShareClassItem => ({
    id: c.number || Number(c.id) || 1,
    name: c.className || c.name || '',
    code: c.code || (c.className || c.name || 'SC').substring(0, 3).toUpperCase(),
    type: (c.classType || c.type || 'Equity') as any,
    faceValue: Number(c.faceValue) || 10,
    issuedShares: c.issuedShares || '1,00,000',
    authorizedShares: c.authorizedShares || '5,00,000',
    approxValue: c.approxValue || '₹ 10.0 Cr',
    votingRights: c.votingRights || '1 Vote per share',
    dividendRights: c.dividendRights || 'As declared',
    transferability: c.transferability || 'Free Transferable',
    investorCategory: c.investorCategory || 'Institutional, Retail',
    status: (c.status || 'Active') as any,
    createdOn: c.createdOn || '01 Jan 2026',
    lastUpdated: c.lastUpdated || 'Today',
    description: c.description || 'Configured share class structure.'
  });

  const [shareClassesListState, setShareClassesListState] = useState<ShareClassItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getDashboard().then((data: any) => {
      if (isMounted && Array.isArray(data?.subsidiaries) && data.subsidiaries.length > 0) {
        const names = data.subsidiaries.map((s: any) => s.name || s.companyName).filter(Boolean);
        if (names.length > 0) {
          setSubsidiaryOptions(names);
        }
      }
    });
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    let isMounted = true;
    adminSubsidiaryApi.getShareClasses(selectedSubsidiary).then((data: any) => {
      if (isMounted && data?.shareClasses) {
        setShareClassesListState(data.shareClasses.map(mapShareClass));
      }
    });
    return () => { isMounted = false; };
  }, [selectedSubsidiary]);

  // Filtering logic
  const filteredList = (shareClassesListState || []).filter((item) => {
    if (activeFilterTab === 'Equity' && item.type !== 'Equity') return false;
    if (activeFilterTab === 'Preference' && item.type !== 'Preference') return false;
    if (activeFilterTab === 'Other' && (item.type === 'Equity' || item.type === 'Preference')) return false;
    if (statusFilter !== 'All' && (item.status || 'Active') !== statusFilter) return false;

    if (searchQuery.trim() !== '') {
      const q = (searchQuery || '').toLowerCase();
      return (
        (item.name || (item as any).className || '')?.toLowerCase().includes(q) ||
        (item.type || (item as any).classType || '')?.toLowerCase().includes(q) ||
        (item.votingRights || '')?.toLowerCase().includes(q) ||
        (item.dividendRights || '')?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [activeFilterTab, searchQuery, selectedSubsidiary, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredList.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const paginatedList = filteredList.slice(startIndex, startIndex + pageSize);

  const selectedClass = (shareClassesListState && shareClassesListState.find(c => c.id === selectedShareClassId)) || shareClassesListState[0] || ({} as ShareClassItem);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedRows(filteredList.map(item => item.id));
    } else {
      setSelectedRows([]);
    }
  };

  const handleToggleRow = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedRows(prev => 
      prev.includes(id) ? prev.filter(rowId => rowId !== id) : [...prev, id]
    );
  };

  const parseShareCount = (val: string | number | undefined) =>
    Number(String(val ?? '0').replace(/[^0-9.]/g, '')) || 0;

  const piePalette = ['#2563eb', '#38bdf8', '#22c55e', '#c084fc', '#f59e0b', '#ec4899'];

  // Pie 1: Share Class Distribution Data (derived from API shareClassesListState)
  const shareClassDistributionData = (() => {
    const list = shareClassesListState || [];
    const totalIssued = list.reduce((sum, item) => sum + parseShareCount(item.issuedShares), 0);
    if (list.length === 0 || totalIssued === 0) {
      return [];
    }
    const distinctNames = new Set(list.map((item) => item.name || item.type));
    const useRowLabel = distinctNames.size === 1 && list.length > 1;
    const grouped = new Map<string, number>();
    list.forEach((item, idx) => {
      const key = useRowLabel
        ? `${item.name || item.type} #${item.id ?? idx + 1}`
        : (item.name || item.type || `Class ${idx + 1}`);
      grouped.set(key, (grouped.get(key) || 0) + parseShareCount(item.issuedShares));
    });
    return Array.from(grouped.entries()).map(([label, shares], idx) => ({
      label,
      percent: (shares / totalIssued) * 100,
      color: piePalette[idx % piePalette.length],
    }));
  })();

  // Pie 2: Investor Categories Data (derived from API shareClassesListState)
  const investorCategoriesData = (() => {
    const list = shareClassesListState || [];
    const totalIssued = list.reduce((sum, item) => sum + parseShareCount(item.issuedShares), 0);
    if (list.length === 0 || totalIssued === 0) {
      return [];
    }
    const grouped = new Map<string, number>();
    list.forEach((item) => {
      const key = item.investorCategory || 'Institutional, Retail';
      grouped.set(key, (grouped.get(key) || 0) + parseShareCount(item.issuedShares));
    });
    const catPalette = ['#2563eb', '#06b6d4', '#eab308', '#a855f7', '#22c55e'];
    return Array.from(grouped.entries()).map(([label, shares], idx) => ({
      label,
      percent: (shares / totalIssued) * 100,
      color: catPalette[idx % catPalette.length],
    }));
  })();

  // Grouped Bar Chart: Authorized vs Issued Shares (in Lakhs, derived from API shareClassesListState)
  const barChartData = (shareClassesListState || []).slice(0, 4).map((item, idx) => ({
    name: item.code || `${item.type} ${idx + 1}`,
    issued: parseShareCount(item.issuedShares) / 100000,
    authorized: parseShareCount(item.authorizedShares) / 100000
  }));
  const maxBarScale = Math.max(
    100,
    ...barChartData.map((d) => Math.max(d.issued, d.authorized))
  );

  const equityCount = shareClassesListState.filter((s) => s.type === 'Equity').length;
  const preferenceCount = shareClassesListState.filter((s) => s.type === 'Preference').length;
  const otherCount = shareClassesListState.filter((s) => s.type !== 'Equity' && s.type !== 'Preference').length;

  return (
    <div className="share-classes-container">
      {/* Top Search & Admin Navbar */}
      <Header 
        placeholder="Search companies, subsidiaries, trades, members, reports..." 
        userSubtitle="Subsidiary Administration"
      />

      <div className="share-classes-content">
        {/* Header Title Area */}
        <div className="sc-header-row">
          <div className="sc-title-area">
            <h1>Share Classes</h1>
            <p>Manage share classes, rights, voting, and distribution rules for the subsidiary.</p>
          </div>

          <div className="sc-actions-area" ref={actionsRef}>
            <div style={{ position: 'relative' }}>
              <button
                className="sc-select-btn"
                type="button"
                onClick={() => {
                  setIsStatusMenuOpen(false);
                  setIsSubsidiaryMenuOpen((o) => {
                    if (o) setSubsidiarySearch('');
                    return !o;
                  });
                }}
              >
                <span>{selectedSubsidiary}</span>
                <ChevronDown size={13} color="#64748b" />
              </button>
              {isSubsidiaryMenuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    right: 0,
                    width: '250px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)',
                    overflow: 'hidden',
                    zIndex: 50
                  }}
                >
                  <div style={{ padding: '8px', borderBottom: '1px solid #f1f5f9', backgroundColor: '#f8fafc' }}>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: '10px', pointerEvents: 'none' }} />
                      <input
                        type="text"
                        value={subsidiarySearch}
                        onChange={(e) => setSubsidiarySearch(e.target.value)}
                        placeholder="Search subsidiary..."
                        autoFocus
                        style={{ width: '100%', padding: '6px 28px 6px 30px', fontSize: '12px', color: '#1e293b', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', outline: 'none' }}
                      />
                      {subsidiarySearch && (
                        <button
                          type="button"
                          onClick={() => setSubsidiarySearch('')}
                          aria-label="Clear search"
                          style={{ position: 'absolute', right: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2px', border: 'none', background: 'transparent', color: '#94a3b8', cursor: 'pointer' }}
                        >
                          <X size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                  <div style={{ padding: '4px', maxHeight: '220px', overflowY: 'auto' }}>
                    {(() => {
                      const allOptions = ['All Subsidiaries', ...subsidiaryOptions.filter((s) => s !== 'All Subsidiaries')];
                      const filtered = allOptions.filter((subName) =>
                        subName.toLowerCase().includes(subsidiarySearch.trim().toLowerCase())
                      );
                      if (filtered.length === 0) {
                        return (
                          <div style={{ padding: '10px', fontSize: '12px', color: '#64748b', textAlign: 'center' }}>No matching subsidiaries</div>
                        );
                      }
                      return filtered.map((subName) => (
                        <button
                          key={subName}
                          type="button"
                          onClick={() => {
                            setSelectedSubsidiary(subName);
                            setIsSubsidiaryMenuOpen(false);
                            setSubsidiarySearch('');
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
                      ));
                    })()}
                  </div>
                </div>
              )}
            </div>

            <div style={{ position: 'relative' }}>
              <button
                className="sc-status-pill"
                type="button"
                onClick={() => {
                  setIsSubsidiaryMenuOpen(false);
                  setIsStatusMenuOpen((o) => !o);
                }}
                style={
                  statusFilter === 'Inactive'
                    ? { backgroundColor: '#fef2f2', borderColor: '#fecaca', color: '#dc2626' }
                    : statusFilter === 'All'
                    ? { backgroundColor: '#f8fafc', borderColor: '#cbd5e1', color: '#334155' }
                    : undefined
                }
              >
                <span
                  className="sc-dot-green"
                  style={{
                    backgroundColor:
                      statusFilter === 'Inactive'
                        ? '#dc2626'
                        : statusFilter === 'All'
                        ? '#2563eb'
                        : undefined
                  }}
                />
                <span>{statusFilter === 'All' ? 'All Status' : statusFilter}</span>
                <ChevronDown
                  size={13}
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
              className="btn-add-share-class"
              type="button"
              onClick={() => {
                setEditingClassId(null);
                setFormError('');
                setClassForm({
                  name: '',
                  type: 'Equity',
                  faceValue: '10',
                  issuedShares: '',
                  authorizedShares: '',
                  votingRights: '1 vote / share',
                  dividendRights: 'Pro-rata',
                  transferability: 'Free Transferable',
                  investorCategory: 'Institutional, Retail',
                  status: 'Active',
                  description: ''
                });
                setIsAddModalOpen(true);
              }}
            >
              <Layers size={14} strokeWidth={2.5} />
              <span>Add Share Class</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Stat Cards Row */}
        {/* 4 KPI Stat Cards Row */}
        <div className="sc-kpi-row">
          {/* Card 1: Total Share Classes */}
          <div className="sc-kpi-card card-blue">
            <div className="sc-kpi-icon-box blue">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#2563eb">
                <path d="M11.99 2L2 7l10 5 10-5-10.01-5zm-8.03 9.47L2 12l10 5 10-5-1.96-.53L12 15l-8.04-3.53zm0 4.53L2 16.53 12 21.53l10-5-1.96-.53L12 19.53l-8.04-3.53z"/>
              </svg>
            </div>
            <div className="sc-kpi-info">
              <span className="sc-kpi-title">Total Share Classes</span>
              <span className="sc-kpi-value">{shareClassesListState.length}</span>
              <div className="sc-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.5} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 2: Total Issued Shares */}
          <div className="sc-kpi-card card-green">
            <div className="sc-kpi-icon-box green">
              <svg width="24" height="24" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10H12V2z" fill="#10b981"/>
                <path d="M13.5 1.5V10.5H22.5C22 5.5 18.5 2 13.5 1.5z" fill="#10b981"/>
              </svg>
            </div>
            <div className="sc-kpi-info">
              <span className="sc-kpi-title">Total Issued Shares</span>
              <span className="sc-kpi-value">
                {shareClassesListState.reduce((sum, s) => sum + (parseInt(String(s.issuedShares).replace(/[^0-9]/g, ''), 10) || 0), 0).toLocaleString('en-IN')}
              </span>
              <div className="sc-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.5} />
                <span>0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 3: Total Equity Value */}
          <div className="sc-kpi-card card-amber">
            <div className="sc-kpi-icon-box amber">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <ellipse cx="12" cy="5.5" rx="7.5" ry="2.5" fill="#fb923c" />
                <path d="M4.5 5.5v2.2c0 1.4 3.36 2.5 7.5 2.5s7.5-1.1 7.5-2.5V5.5c0 1.4-3.36 2.5-7.5 2.5s-7.5-1.1-7.5-2.5z" fill="#ea580c" />
                
                <ellipse cx="12" cy="10.5" rx="7.5" ry="2.2" fill="#fb923c" />
                <path d="M4.5 10.5v2.2c0 1.4 3.36 2.5 7.5 2.5s7.5-1.1 7.5-2.5v-2.2c0 1.4-3.36 2.5-7.5 2.5s-7.5-1.1-7.5-2.5z" fill="#ea580c" />
                
                <ellipse cx="12" cy="15.5" rx="7.5" ry="2.2" fill="#fb923c" />
                <path d="M4.5 15.5v2.2c0 1.4 3.36 2.5 7.5 2.5s7.5-1.1 7.5-2.5v-2.2c0 1.4-3.36 2.5-7.5 2.5s-7.5-1.1-7.5-2.5z" fill="#ea580c" />
              </svg>
            </div>
            <div className="sc-kpi-info">
              <span className="sc-kpi-title">Total Equity Value</span>
              <span className="sc-kpi-value">
                ₹ {(shareClassesListState.reduce((sum, s) => sum + ((parseInt(String(s.issuedShares).replace(/[^0-9]/g, ''), 10) || 0) * (parseFloat(String(s.faceValue).replace(/[^0-9.]/g, '')) || 0)), 0) / 10000000).toFixed(1)} Cr
              </span>
              <div className="sc-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.5} />
                <span>0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 4: Investor Categories */}
          <div className="sc-kpi-card card-purple">
            <div className="sc-kpi-icon-box purple">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#9333ea">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                <path d="M19.5 11c1.38 0 2.5-1.12 2.5-2.5S20.88 6 19.5 6s-2.5 1.12-2.5 2.5 1.12 2.5 2.5 2.5zm0 1.5c-1.25 0-2.45.31-3.5.85 1.19.89 2 2.21 2 3.65v2h5v-2c0-1.87-3.33-2.85-5.5-2.85z" />
                <path d="M4.5 11c1.38 0 2.5-1.12 2.5-2.5S5.88 6 4.5 6 2 7.12 2 8.5 3.12 11 4.5 11zm0 1.5C2.33 12.5 0 13.48 0 15.35v2h5v-2c0-1.44.81-2.76 2-3.65-1.05-.54-2.25-.85-3.5-.85z" />
              </svg>
            </div>
            <div className="sc-kpi-info">
              <span className="sc-kpi-title">Investor Categories</span>
              <span className="sc-kpi-value">{new Set(shareClassesListState.map(s => s.investorCategory).filter(Boolean)).size}</span>
              <div className="sc-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.5} />
                <span>0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Section: Left (Table + Charts) and Right (Details Slide Card) */}
        <div className="sc-main-layout">
          {/* Left Column */}
          <div className="sc-main-left">
            {/* Table Card */}
            <div className="sc-table-card">
              {/* Filter Tabs + Search + Filter Button */}
              <div className="sc-table-header-bar">
                <div className="sc-filter-tabs">
                  <button
                    type="button"
                    className={`sc-tab-btn ${activeFilterTab === 'All' ? 'active' : ''}`}
                    onClick={() => setActiveFilterTab('All')}
                  >
                    All Share Classes ({shareClassesListState.length})
                  </button>
                  <button
                    type="button"
                    className={`sc-tab-btn ${activeFilterTab === 'Equity' ? 'active' : ''}`}
                    onClick={() => setActiveFilterTab('Equity')}
                  >
                    Equity ({equityCount})
                  </button>
                  <button
                    type="button"
                    className={`sc-tab-btn ${activeFilterTab === 'Preference' ? 'active' : ''}`}
                    onClick={() => setActiveFilterTab('Preference')}
                  >
                    Preference ({preferenceCount})
                  </button>
                  <button
                    type="button"
                    className={`sc-tab-btn ${activeFilterTab === 'Other' ? 'active' : ''}`}
                    onClick={() => setActiveFilterTab('Other')}
                  >
                    Other ({otherCount})
                  </button>
                </div>

                <div className="sc-search-filter-wrap">
                  <div className="sc-search-box">
                    <Search size={13} color="#94a3b8" />
                    <input 
                      type="text" 
                      placeholder="Search by class name, type, rights..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Data Table */}
              <div className="sc-table-wrapper">
                <table className="sc-table">
                  <thead>
                    <tr>
                      <th style={{ width: '20%' }}>Class Name</th>
                      <th style={{ width: '10%', textAlign: 'center' }}>Class Type</th>
                      <th style={{ width: '10%', textAlign: 'center' }}>Face Value (₹)</th>
                      <th style={{ width: '12%', textAlign: 'right' }}>Issued Shares</th>
                      <th style={{ width: '13%', textAlign: 'right' }}>Authorized Shares</th>
                      <th style={{ width: '11%', textAlign: 'center' }}>Voting Rights</th>
                      <th style={{ width: '12%', textAlign: 'center' }}>Dividend Rights</th>
                      <th style={{ width: '8%', textAlign: 'center' }}>Status</th>
                      <th style={{ width: '38px', textAlign: 'center', padding: '8px 2px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredList.length === 0 ? (
                      <tr>
                        <td colSpan={10} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                          No share classes found
                        </td>
                      </tr>
                    ) : (
                      paginatedList.map((item) => {
                        const isDetailsActive = selectedShareClassId === item.id && isDetailsOpen;
                        return (
                          <tr 
                            key={item.id} 
                            className={isDetailsActive ? 'selected-row' : ''}
                            onClick={() => {
                              setSelectedShareClassId(item.id);
                              setIsDetailsOpen(true);
                            }}
                            title="Click to view details in slide card"
                          >
                            <td>
                              <span className="sc-class-name" title={item.name}>
                                {item.name}
                              </span>
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <span className={item.type === 'Equity' ? 'badge-type-equity' : 'badge-type-preference'}>
                                {item.type}
                              </span>
                            </td>
                            <td style={{ textAlign: 'center' }}>{item.faceValue}</td>
                            <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{item.issuedShares}</td>
                            <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{item.authorizedShares}</td>
                            <td style={{ textAlign: 'center' }}>{item.votingRights}</td>
                            <td style={{ textAlign: 'center' }}>{item.dividendRights}</td>
                            <td style={{ textAlign: 'center' }}>
                              <span
                                className={`badge-status-${(item.status || 'Active').toLowerCase().replace(/\s+/g, '-')}`}
                                title="Click to toggle Active / Inactive"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const nextStatus = item.status === 'Inactive' ? 'Active' : 'Inactive';
                                  setShareClassesListState((prev) =>
                                    prev.map((row) =>
                                      row.id === item.id
                                        ? { ...row, status: nextStatus, lastUpdated: 'Today' }
                                        : row
                                    )
                                  );
                                }}
                                style={{
                                  cursor: 'pointer',
                                  ...(item.status === 'Inactive'
                                    ? {
                                        backgroundColor: '#fee2e2',
                                        color: '#dc2626',
                                        borderColor: '#fecaca'
                                      }
                                    : {})
                                }}
                              >
                                {item.status || 'Active'}
                              </span>
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <div className="sc-row-actions">
                                <button 
                                  className="sc-btn-view" 
                                  type="button" 
                                  title="View Details"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedShareClassId(item.id);
                                    setIsDetailsOpen(true);
                                  }}
                                >
                                  <Eye size={12} />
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

              {/* Table Footer */}
              <div
                className="sc-table-footer"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                <span>
                  Showing {filteredList.length === 0 ? 0 : startIndex + 1} to{' '}
                  {Math.min(startIndex + pageSize, filteredList.length)} of {filteredList.length} share classes
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <button
                      type="button"
                      disabled={safeCurrentPage === 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '26px',
                        height: '26px',
                        borderRadius: '6px',
                        border: '1px solid #e2e8f0',
                        backgroundColor: safeCurrentPage === 1 ? '#f8fafc' : '#ffffff',
                        color: safeCurrentPage === 1 ? '#cbd5e1' : '#475569',
                        cursor: safeCurrentPage === 1 ? 'not-allowed' : 'pointer',
                      }}
                    >
                      <ChevronLeft size={13} />
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        type="button"
                        onClick={() => setCurrentPage(page)}
                        style={{
                          minWidth: '26px',
                          height: '26px',
                          padding: '0 6px',
                          borderRadius: '6px',
                          border: page === safeCurrentPage ? '1px solid #2563eb' : '1px solid #e2e8f0',
                          backgroundColor: page === safeCurrentPage ? '#2563eb' : '#ffffff',
                          color: page === safeCurrentPage ? '#ffffff' : '#475569',
                          fontSize: '11px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={safeCurrentPage === totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '26px',
                        height: '26px',
                        borderRadius: '6px',
                        border: '1px solid #e2e8f0',
                        backgroundColor: safeCurrentPage === totalPages ? '#f8fafc' : '#ffffff',
                        color: safeCurrentPage === totalPages ? '#cbd5e1' : '#475569',
                        cursor: safeCurrentPage === totalPages ? 'not-allowed' : 'pointer',
                      }}
                    >
                      <ChevronRight size={13} />
                    </button>
                  </div>

                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    style={{
                      height: '26px',
                      padding: '0 8px',
                      borderRadius: '6px',
                      border: '1px solid #e2e8f0',
                      backgroundColor: '#ffffff',
                      color: '#475569',
                      fontSize: '11px',
                      fontWeight: 500,
                      cursor: 'pointer',
                    }}
                  >
                    <option value={10}>10 / page</option>
                    <option value={20}>20 / page</option>
                    <option value={50}>50 / page</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Bottom 3 Analytics Cards Grid - Perfectly Aligned */}
            <div className="sc-bottom-grid">
              {/* Card 1: Share Class Distribution */}
              <div className="sc-chart-card">
                <div className="sc-chart-header">
                  <span className="sc-chart-header-bar" />
                  <h3 title="Share Class Distribution (Issued Shares)">Share Class Distribution</h3>
                </div>

                <div className="sc-chart-body-donut">
                  <MiniDonut 
                    data={shareClassDistributionData} 
                    centerTotal="50,00,000" 
                    centerLabel="Total Shares" 
                  />

                  <div className="sc-chart-legend">
                    {shareClassDistributionData.map((item, idx) => (
                      <div key={idx} className="sc-legend-item">
                        <div className="sc-legend-left">
                          <span className="sc-legend-dot" style={{ backgroundColor: item.color }} />
                          <span title={item.label}>{item.label}</span>
                        </div>
                        <span className="sc-legend-pct">{item.percent.toFixed(1)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Card 2: Authorized vs Issued Shares Bar Chart */}
              <div className="sc-chart-card">
                <div className="sc-chart-header">
                  <span className="sc-chart-header-bar" />
                  <h3>Authorized vs Issued Shares</h3>
                </div>

                <div className="sc-bar-chart-content">
                  <svg viewBox="0 0 230 92" style={{ width: '100%', height: '88px' }}>
                    {/* Y-Axis Gridlines & labels */}
                    {[
                      { val: `${Math.round(maxBarScale)}L`, y: 12 },
                      { val: `${Math.round(maxBarScale * 0.75)}L`, y: 30 },
                      { val: `${Math.round(maxBarScale * 0.5)}L`, y: 48 },
                      { val: `${Math.round(maxBarScale * 0.25)}L`, y: 66 },
                      { val: '0', y: 80 }
                    ].map((grid, idx) => (
                      <g key={idx}>
                        <text x="20" y={grid.y + 2.5} fill="#94a3b8" fontSize="6.5" textAnchor="end">
                          {grid.val}
                        </text>
                        <line x1="24" y1={grid.y} x2="225" y2={grid.y} stroke="#f1f5f9" strokeDasharray="2 2" />
                      </g>
                    ))}

                    {/* Bars */}
                    {barChartData.map((item, idx) => {
                      const groupX = 34 + idx * 48;
                      const maxH = 68;
                      const issuedHeight = Math.min(maxH, (item.issued / maxBarScale) * maxH);
                      const authHeight = Math.min(maxH, (item.authorized / maxBarScale) * maxH);

                      return (
                        <g key={idx}>
                          {/* Issued Bar (dark blue) */}
                          <rect
                            x={groupX}
                            y={80 - issuedHeight}
                            width="8"
                            height={issuedHeight}
                            fill="#2563eb"
                            rx="1.5"
                          />
                          {/* Authorized Bar (light blue) */}
                          <rect
                            x={groupX + 9.5}
                            y={80 - authHeight}
                            width="8"
                            height={authHeight}
                            fill="#bfdbfe"
                            rx="1.5"
                          />
                          {/* X-axis label */}
                          <text
                            x={groupX + 9}
                            y="90"
                            fill="#64748b"
                            fontSize="6.5"
                            textAnchor="middle"
                          >
                            {item.name}
                          </text>
                        </g>
                      );
                    })}
                  </svg>

                  {/* Chart Legend */}
                  <div className="sc-bar-chart-legend">
                    <div className="sc-bar-legend-item">
                      <span className="sc-bar-legend-box" style={{ backgroundColor: '#2563eb' }} />
                      <span>Issued Shares</span>
                    </div>
                    <div className="sc-bar-legend-item">
                      <span className="sc-bar-legend-box" style={{ backgroundColor: '#bfdbfe' }} />
                      <span>Authorized Shares</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3: Investor Categories Donut */}
              <div className="sc-chart-card">
                <div className="sc-chart-header">
                  <span style={{ color: '#2563eb', display: 'flex' }}>
                    <BarChart2 size={12} />
                  </span>
                  <h3>Investor Categories</h3>
                </div>

                <div className="sc-chart-body-donut">
                  <MiniDonut 
                    data={investorCategoriesData} 
                    centerTotal="50,00,000" 
                    centerLabel="Total Shares" 
                  />

                  <div className="sc-chart-legend">
                    {investorCategoriesData.map((item, idx) => (
                      <div key={idx} className="sc-legend-item">
                        <div className="sc-legend-left">
                          <span className="sc-legend-dot" style={{ backgroundColor: item.color }} />
                          <span title={item.label}>{item.label}</span>
                        </div>
                        <span className="sc-legend-pct">{item.percent.toFixed(1)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Share Class Details Slide Card */}
          {isDetailsOpen && (
            <div className="sc-details-right">
              {/* Details Header */}
              <div className="sc-details-header">
                <h3>Share Class Details</h3>
                <button 
                  className="sc-btn-close" 
                  type="button" 
                  title="Close panel"
                  onClick={() => setIsDetailsOpen(false)}
                >
                  <X size={14} />
                </button>
              </div>

              {/* Title & Badge */}
              <div className="sc-details-banner">
                <div className="sc-details-icon-box">
                  <Layers size={16} />
                </div>
                <div className="sc-details-title-wrap">
                  <div className="sc-details-title-line">
                    <h4>{selectedClass.name}</h4>
                    <span
                      className="sc-badge-active-mini"
                      style={
                        selectedClass.status === 'Inactive'
                          ? { backgroundColor: '#fee2e2', color: '#dc2626' }
                          : undefined
                      }
                    >
                      ● {selectedClass.status || 'Active'}
                    </span>
                  </div>
                  <span className="sc-details-subtext">
                    {selectedClass.description || 'Common equity shares with full voting rights'}
                  </span>
                </div>
              </div>

              {/* Sub-tabs */}
              <div className="sc-details-tabs">
                {['Details', 'Rights', 'Terms', 'Holders (3)', 'History'].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    className={`sc-details-tab-btn ${activeDetailsTab === tab ? 'active' : ''}`}
                    onClick={() => setActiveDetailsTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Filtered Sub-Tab Content */}
              {activeDetailsTab === 'Details' && (
                <div className="sc-kv-list">
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Class Name</span>
                    <span className="sc-kv-val">{selectedClass.name}</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Class Type</span>
                    <span className="sc-kv-val">{selectedClass.type}</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Face Value</span>
                    <span className="sc-kv-val">₹ {selectedClass.faceValue}</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Issued Shares</span>
                    <span className="sc-kv-val">{selectedClass.issuedShares}</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Authorized Shares</span>
                    <span className="sc-kv-val">{selectedClass.authorizedShares}</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Approx. Value</span>
                    <span className="sc-kv-val">{selectedClass.approxValue}</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Voting Rights</span>
                    <span className="sc-kv-val">{selectedClass.votingRights}</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Dividend Rights</span>
                    <span className="sc-kv-val">{selectedClass.dividendRights}</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Transferability</span>
                    <span className="sc-kv-val">{selectedClass.transferability}</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Investor Category</span>
                    <span className="sc-kv-val">{selectedClass.investorCategory}</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Status</span>
                    <span className="sc-kv-val" style={{ color: selectedClass.status === 'Inactive' ? '#dc2626' : '#15803d' }}>
                      <span
                        className="sc-dot-green"
                        style={{
                          display: 'inline-block',
                          marginRight: '4px',
                          backgroundColor: selectedClass.status === 'Inactive' ? '#dc2626' : undefined
                        }}
                      />
                      {selectedClass.status || 'Active'}
                    </span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Created On</span>
                    <span className="sc-kv-val">{selectedClass.createdOn}</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Last Updated</span>
                    <span className="sc-kv-val">{selectedClass.lastUpdated}</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Description</span>
                    <span className="sc-kv-desc">{selectedClass.description}</span>
                  </div>
                </div>
              )}

              {activeDetailsTab === 'Rights' && (
                <div className="sc-kv-list">
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Class Name</span>
                    <span className="sc-kv-val">{selectedClass.name}</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Class Type</span>
                    <span className="sc-kv-val">{selectedClass.type}</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Voting Rights</span>
                    <span className="sc-kv-val">{selectedClass.votingRights}</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Dividend Rights</span>
                    <span className="sc-kv-val">{selectedClass.dividendRights}</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Liquidation Pref.</span>
                    <span className="sc-kv-val">
                      {selectedClass.type === 'Preference' ? 'Senior / Preferential' : 'Residual (After Preference)'}
                    </span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Pre-emptive Rights</span>
                    <span className="sc-kv-val">Applicable on new issues</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Conversion Rights</span>
                    <span className="sc-kv-val">
                      {selectedClass.type === 'Preference' ? 'Convertible to Equity (1:1)' : 'N/A (Base Equity)'}
                    </span>
                  </div>
                </div>
              )}

              {activeDetailsTab === 'Terms' && (
                <div className="sc-kv-list">
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Transferability</span>
                    <span className="sc-kv-val">{selectedClass.transferability}</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Investor Category</span>
                    <span className="sc-kv-val">{selectedClass.investorCategory}</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Face Value</span>
                    <span className="sc-kv-val">₹ {selectedClass.faceValue}</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Authorized Shares</span>
                    <span className="sc-kv-val">{selectedClass.authorizedShares}</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Issued Shares</span>
                    <span className="sc-kv-val">{selectedClass.issuedShares}</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Lock-in Period</span>
                    <span className="sc-kv-val">As per SHA / AoA</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Description</span>
                    <span className="sc-kv-desc">{selectedClass.description}</span>
                  </div>
                </div>
              )}

              {activeDetailsTab === 'Holders (3)' && (
                <div className="sc-kv-list">
                  {(() => {
                    const totalIssued = parseShareCount(selectedClass.issuedShares);
                    const holderRows = [
                      { name: 'Promoter Group', category: 'Promoters', pct: 60 },
                      { name: 'Institutional Partners', category: selectedClass.investorCategory || 'Institutional', pct: 25 },
                      { name: 'Retail & ESOP Pool', category: 'Retail / ESOP', pct: 15 }
                    ];
                    return holderRows.map((h, i) => {
                      const shares = Math.round((totalIssued * h.pct) / 100);
                      return (
                        <div key={i} className="sc-kv-row" style={{ alignItems: 'center' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <span style={{ fontSize: '12px', fontWeight: 600, color: '#0f172a' }}>{h.name}</span>
                            <span style={{ fontSize: '10.5px', color: '#64748b' }}>{h.category}</span>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a' }}>
                              {shares.toLocaleString('en-IN')}
                            </div>
                            <div style={{ fontSize: '10.5px', color: '#2563eb', fontWeight: 600 }}>
                              {h.pct}%
                            </div>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              )}

              {activeDetailsTab === 'History' && (
                <div className="sc-kv-list">
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Last Updated</span>
                    <span className="sc-kv-val">{selectedClass.lastUpdated || 'Today'}</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Latest Action</span>
                    <span className="sc-kv-val">
                      {selectedClass.status || 'Active'} — {selectedClass.issuedShares} shares issued
                    </span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Created On</span>
                    <span className="sc-kv-val">{selectedClass.createdOn || '01 Jan 2026'}</span>
                  </div>
                  <div className="sc-kv-row">
                    <span className="sc-kv-label">Initial Setup</span>
                    <span className="sc-kv-desc">
                      {selectedClass.name} ({selectedClass.type}) authorized for {selectedClass.authorizedShares} shares.
                    </span>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="sc-details-actions">
                <button
                  className="sc-btn-edit"
                  type="button"
                  onClick={() => {
                    setEditingClassId(selectedClass.id);
                    setFormError('');
                    setClassForm({
                      name: selectedClass.name || '',
                      type: selectedClass.type || 'Equity',
                      faceValue: String(selectedClass.faceValue || 10),
                      issuedShares: String(selectedClass.issuedShares || ''),
                      authorizedShares: String(selectedClass.authorizedShares || ''),
                      votingRights: selectedClass.votingRights || '1 vote / share',
                      dividendRights: selectedClass.dividendRights || 'Pro-rata',
                      transferability: selectedClass.transferability || 'Free Transferable',
                      investorCategory: selectedClass.investorCategory || 'Institutional, Retail',
                      status: selectedClass.status || 'Active',
                      description: selectedClass.description || ''
                    });
                    setIsAddModalOpen(true);
                  }}
                >
                  <Edit3 size={12} />
                  <span>Edit</span>
                </button>
                <button
                  className="sc-btn-view-holders"
                  type="button"
                  onClick={() => setActiveDetailsTab('Holders (3)')}
                >
                  <Users size={12} />
                  <span>View Holders</span>
                </button>
                <button
                  className="sc-btn-more-dropdown"
                  type="button"
                  onClick={() => setActiveDetailsTab('History')}
                >
                  <span>More</span>
                  <ChevronDown size={11} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Share Class Modal */}
      {isAddModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px'
          }}
          onClick={() => setIsAddModalOpen(false)}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '520px',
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
                padding: '14px 18px',
                borderBottom: '1px solid #e2e8f0'
              }}
            >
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
                    <polygon points="12 2 2 7 12 12 22 7 12 2" />
                    <polyline points="2 17 12 22 22 17" />
                    <polyline points="2 12 12 17 22 12" />
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>
                    {editingClassId !== null ? 'Edit Share Class' : 'Add Share Class'}
                  </h3>
                  <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>
                    Configure share class rights, face value, and allocation rules
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: '#64748b',
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'flex'
                }}
              >
                <X size={16} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!classForm.name.trim() || !classForm.issuedShares.trim() || !classForm.authorizedShares.trim()) {
                  setFormError('Please fill Class Name, Issued Shares, and Authorized Shares.');
                  return;
                }
                const issuedNum = parseShareCount(classForm.issuedShares);
                const authNum = parseShareCount(classForm.authorizedShares);
                const fvNum = Number(classForm.faceValue) || 10;
                const valCr = (issuedNum * fvNum) / 10000000;
                const approxStr = valCr >= 1 ? `₹ ${valCr.toFixed(1)} Cr` : `₹ ${((issuedNum * fvNum) / 100000).toFixed(1)} L`;
                const formattedIssued = issuedNum > 0 ? issuedNum.toLocaleString('en-IN') : classForm.issuedShares.trim();
                const formattedAuth = authNum > 0 ? authNum.toLocaleString('en-IN') : classForm.authorizedShares.trim();

                if (editingClassId !== null) {
                  setShareClassesListState((prev) =>
                    prev.map((item) =>
                      item.id === editingClassId
                        ? {
                            ...item,
                            name: classForm.name.trim(),
                            code: classForm.name.trim().substring(0, 3).toUpperCase(),
                            type: classForm.type,
                            faceValue: fvNum,
                            issuedShares: formattedIssued,
                            authorizedShares: formattedAuth,
                            approxValue: approxStr,
                            votingRights: classForm.votingRights.trim() || '1 vote / share',
                            dividendRights: classForm.dividendRights.trim() || 'Pro-rata',
                            transferability: classForm.transferability.trim() || 'Free Transferable',
                            investorCategory: classForm.investorCategory.trim() || 'Institutional, Retail',
                            status: classForm.status,
                            lastUpdated: 'Today',
                            description: classForm.description.trim() || 'Configured share class structure.'
                          }
                        : item
                    )
                  );
                } else {
                  const nextId =
                    shareClassesListState.length > 0
                      ? Math.max(...shareClassesListState.map((s) => s.id)) + 1
                      : 1;
                  const newItem: ShareClassItem = {
                    id: nextId,
                    name: classForm.name.trim(),
                    code: classForm.name.trim().substring(0, 3).toUpperCase(),
                    type: classForm.type,
                    faceValue: fvNum,
                    issuedShares: formattedIssued,
                    authorizedShares: formattedAuth,
                    approxValue: approxStr,
                    votingRights: classForm.votingRights.trim() || '1 vote / share',
                    dividendRights: classForm.dividendRights.trim() || 'Pro-rata',
                    transferability: classForm.transferability.trim() || 'Free Transferable',
                    investorCategory: classForm.investorCategory.trim() || 'Institutional, Retail',
                    status: classForm.status,
                    createdOn: new Date().toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric'
                    }),
                    lastUpdated: 'Today',
                    description: classForm.description.trim() || 'Configured share class structure.'
                  };
                  setShareClassesListState((prev) => [...prev, newItem]);
                  setSelectedShareClassId(nextId);
                }
                setIsAddModalOpen(false);
              }}
              style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              {formError && (
                <div
                  style={{
                    backgroundColor: '#fef2f2',
                    color: '#dc2626',
                    fontSize: '12px',
                    padding: '8px 10px',
                    borderRadius: '6px',
                    border: '1px solid #fecaca'
                  }}
                >
                  {formError}
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                    Class Name *
                  </label>
                  <input
                    type="text"
                    value={classForm.name}
                    onChange={(e) => setClassForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Series B Equity"
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                    Class Type
                  </label>
                  <select
                    value={classForm.type}
                    onChange={(e) => setClassForm((f) => ({ ...f, type: e.target.value as 'Equity' | 'Preference' }))}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box', backgroundColor: '#fff' }}
                  >
                    <option value="Equity">Equity</option>
                    <option value="Preference">Preference</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                    Face Value (₹)
                  </label>
                  <input
                    type="number"
                    value={classForm.faceValue}
                    onChange={(e) => setClassForm((f) => ({ ...f, faceValue: e.target.value }))}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                    Issued Shares *
                  </label>
                  <input
                    type="text"
                    value={classForm.issuedShares}
                    onChange={(e) => setClassForm((f) => ({ ...f, issuedShares: e.target.value }))}
                    placeholder="e.g. 10,00,000"
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                    Authorized Shares *
                  </label>
                  <input
                    type="text"
                    value={classForm.authorizedShares}
                    onChange={(e) => setClassForm((f) => ({ ...f, authorizedShares: e.target.value }))}
                    placeholder="e.g. 50,00,000"
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                    Voting Rights
                  </label>
                  <input
                    type="text"
                    value={classForm.votingRights}
                    onChange={(e) => setClassForm((f) => ({ ...f, votingRights: e.target.value }))}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                    Dividend Rights
                  </label>
                  <input
                    type="text"
                    value={classForm.dividendRights}
                    onChange={(e) => setClassForm((f) => ({ ...f, dividendRights: e.target.value }))}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                    Investor Category
                  </label>
                  <input
                    type="text"
                    value={classForm.investorCategory}
                    onChange={(e) => setClassForm((f) => ({ ...f, investorCategory: e.target.value }))}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                    Status
                  </label>
                  <select
                    value={classForm.status}
                    onChange={(e) => setClassForm((f) => ({ ...f, status: e.target.value as 'Active' | 'Inactive' }))}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box', backgroundColor: '#fff' }}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                  Description
                </label>
                <textarea
                  rows={2}
                  value={classForm.description}
                  onChange={(e) => setClassForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Share class rights and structure notes..."
                  style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '4px' }}>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  style={{
                    padding: '7px 14px',
                    borderRadius: '7px',
                    border: '1px solid #cbd5e1',
                    backgroundColor: '#ffffff',
                    color: '#475569',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '7px 16px',
                    borderRadius: '7px',
                    border: 'none',
                    backgroundColor: '#2563eb',
                    color: '#ffffff',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {editingClassId !== null ? 'Save Changes' : 'Create Share Class'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShareClasses;
