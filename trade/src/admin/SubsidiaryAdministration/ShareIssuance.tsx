import React, { useState, useEffect } from 'react';
import {
  Plus,
  ChevronDown,
  Search,
  MoreVertical,
  Calendar,
  Minus,
  X,
  BarChart2,
  PieChart as PieChartIcon,
  Building2,
  BookOpen,
  ArrowUp,
  ArrowDown,
  FileText,
  Edit3,
  Check,
  CheckCircle2
} from 'lucide-react';
import Header from '../../components/Header';
import { adminSubsidiaryApi, adminParentApi } from '../adminApi';
import '../../adminstyle/subsidarystyle/ShareIssuance.css';

// Reusable Solid Pie Chart Component
const IssuanceDonut = ({
  data,
  isFormOpen = true
}: {
  data: { label: string; percent: number; count: string; color: string }[];
  isFormOpen?: boolean;
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const size = isFormOpen ? 108 : 132;
  const cx = size / 2;
  const cy = size / 2;
  const r = isFormOpen ? 46 : 56;

  const validSlices = data.filter((item) => item.percent > 0);
  const totalPct = validSlices.reduce((sum, item) => sum + item.percent, 0);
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
      isFullCircle: sliceAngle >= Math.PI * 2 - 0.001
    };
  });

  const hoveredSlice = hoveredIdx !== null ? slices.find((s) => s.idx === hoveredIdx) : null;

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: isFormOpen ? '10px' : '20px', flexWrap: 'wrap', flex: 1, minWidth: 0 }}>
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
              zIndex: 30
            }}
          >
            <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {hoveredSlice.label}: {hoveredSlice.percent.toFixed(1)}% {hoveredSlice.count}
            </div>
            <div
              style={{
                position: 'absolute',
                top: '100%',
                left: `${Math.round(size / 2) - 5}px`,
                width: 0,
                height: 0,
                borderLeft: '5px solid transparent',
                borderRight: '5px solid transparent',
                borderTop: '5px solid rgba(15, 23, 42, 0.94)'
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
                    cursor: 'pointer'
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
                      fontSize="9.5"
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

      {/* Legend with counts */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: isFormOpen ? '6px' : '9px', flex: 1, minWidth: '140px' }}>
        {data.length === 0 ? (
          <div style={{ fontSize: '12px', color: '#94a3b8' }}>No share class issuance data</div>
        ) : (
          data.map((item, idx) => (
            <div
              key={idx}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', color: '#475569', minWidth: 0, cursor: 'pointer' }}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: item.color, flexShrink: 0 }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '12px' }} title={item.label}>
                  {item.label}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0, marginLeft: '6px' }}>
                <span style={{ fontWeight: 600, color: '#0f172a', fontSize: '12px' }}>{item.percent.toFixed(1)}%</span>
                {item.count && <span style={{ color: '#64748b', fontSize: '11px' }}>{item.count}</span>}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const ShareIssuance = () => {
  const [selectedSubsidiary, setSelectedSubsidiary] = useState('All Subsidiaries');
  const [entityOptions, setEntityOptions] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getDashboard().then((data: any) => {
      if (!isMounted || !data || !Array.isArray(data.subsidiaries)) return;
      setEntityOptions(data.subsidiaries.map((s: any) => s.name).filter(Boolean));
    }).catch(() => {});
    return () => { isMounted = false; };
  }, []);
  const [activeFilterTab, setActiveFilterTab] = useState<'Requests' | 'Approved' | 'All'>('Requests');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRowId, setSelectedRowId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    shareClass: 'Equity Shares (ES)',
    numberOfShares: '500000',
    faceValue: '10',
    issuePrice: '100',
    investor: 'Green Future Fund',
    issueDate: '2026-09-16',
    allotmentType: 'Preferential Allotment',
    remarks: ''
  });

  const handleRowClick = (row: any) => {
    if (!row) return;
    setSelectedRowId(row.id);
    setIsFormOpen(true);
    setFormData({
      shareClass: row.shareClass || 'Equity Shares (ES)',
      numberOfShares: String(row.noOfShares || '0').replace(/,/g, ''),
      faceValue: String(row.faceValue ?? 10),
      issuePrice: String(row.issuePrice ?? 100),
      investor: row.investor || '',
      issueDate: '2026-09-16',
      allotmentType: 'Preferential Allotment',
      remarks: `Issuance request for ${row.requestId || ''} (${row.investor || ''})`
    });
  };

  // Calculate Total Amount
  const numShares = parseFloat(formData.numberOfShares) || 0;
  const issuePrice = parseFloat(formData.issuePrice) || 0;
  const totalAmount = (numShares * issuePrice).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  const [issuanceRequestsList, setIssuanceRequestsList] = useState<any[]>([]);
  const [recentApprovals, setRecentApprovals] = useState<any[]>([]);
  const [activityLogs, setActivityLogs] = useState<any[]>([]);
  const [trendData, setTrendData] = useState<any[]>([]);
  const [apiShareClassSlices, setApiShareClassSlices] = useState<any[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminSubsidiaryApi.getShareIssuance(selectedSubsidiary).then((data: any) => {
      if (!isMounted || !data) return;
      if (Array.isArray(data.requests)) {
        const mapped = data.requests.map((r: any, idx: number) => ({
          id: r.id || r.number || idx + 1,
          requestId: r.requestId || `SI-2026-${String(idx + 1).padStart(3, '0')}`,
          shareClass: r.shareClass || 'Equity Shares (ES)',
          noOfShares: typeof r.noOfShares === 'number' ? r.noOfShares.toLocaleString('en-IN') : (r.noOfShares || '0'),
          faceValue: r.faceValue ?? 10,
          issuePrice: r.issuePrice ?? 100,
          totalAmount: typeof r.totalAmount === 'number' ? r.totalAmount.toLocaleString('en-IN') : (r.totalAmount || '0'),
          investor: r.investor || '',
          status: r.status || 'Pending Approval',
          statusClass:
            r.statusClass ||
            (r.statusTheme
              ? `badge-status-${r.statusTheme}`
              : `badge-status-${(r.status || 'Pending Approval').toLowerCase().trim().replace(/\s+/g, '-')}`),
          requestedOn: r.requestedOn || ''
        }));
        setIssuanceRequestsList(mapped);
      } else {
        setIssuanceRequestsList([]);
      }
      setRecentApprovals(Array.isArray(data.recentApprovals) ? data.recentApprovals : []);
      setActivityLogs(Array.isArray(data.activityLog) ? data.activityLog : []);
      setTrendData(Array.isArray(data.issuanceTrend) ? data.issuanceTrend : []);
      setApiShareClassSlices(Array.isArray(data.shareClassWiseIssuance?.slices) ? data.shareClassWiseIssuance.slices : []);
    });
    return () => { isMounted = false; };
  }, [selectedSubsidiary]);

  const shareClassPieData = (() => {
    const palette = ['#2563eb', '#10b981', '#06b6d4', '#c084fc'];
    const parseNum = (v: any) => Number(String(v ?? '0').replace(/[^0-9.]/g, '')) || 0;
    let items: { label: string; shares: number; percent?: number }[] = [];

    if (apiShareClassSlices.length > 0) {
      items = apiShareClassSlices.map((s: any, idx: number) => ({
        label: s.label || s.name || s.shareClass || `Class ${idx + 1}`,
        shares: parseNum(s.shares ?? s.count ?? s.value),
        percent: typeof s.percent === 'number' ? s.percent : undefined
      }));
    } else if (issuanceRequestsList.length > 0) {
      const grouped = new Map<string, number>();
      issuanceRequestsList.forEach((r: any) => {
        const key = r.shareClass || 'Equity Shares';
        grouped.set(key, (grouped.get(key) || 0) + parseNum(r.noOfShares));
      });
      items = Array.from(grouped.entries()).map(([label, shares]) => ({ label, shares }));
    }

    const totalShares = items.reduce((sum, i) => sum + i.shares, 0);
    const sorted = [...items]
      .map((i) => ({
        label: i.label,
        shares: i.shares,
        percent: i.percent ?? (totalShares > 0 ? (i.shares / totalShares) * 100 : 0)
      }))
      .filter((i) => i.percent > 0)
      .sort((a, b) => b.percent - a.percent);

    const topThree = sorted.slice(0, 3);
    const rest = sorted.slice(3);
    const restPct = rest.reduce((sum, i) => sum + i.percent, 0);
    const restShares = rest.reduce((sum, i) => sum + i.shares, 0);

    return [
      ...topThree.map((i, idx) => ({
        label: i.label,
        percent: i.percent,
        count: i.shares > 0 ? `(${i.shares.toLocaleString('en-IN')})` : '',
        color: palette[idx % palette.length]
      })),
      ...(restPct > 0
        ? [
          {
            label: `Others (${rest.length})`,
            percent: restPct,
            count: restShares > 0 ? `(${restShares.toLocaleString('en-IN')})` : '',
            color: palette[3]
          }
        ]
        : [])
    ];
  })();

  const filteredRequests = (issuanceRequestsList || []).filter((row: any) => {
    if (activeFilterTab === 'Requests' && (row.status || '').toLowerCase().includes('approved')) return false;
    if (activeFilterTab === 'Approved' && !(row.status || '').toLowerCase().includes('approved') && !(row.status || '').toLowerCase().includes('issued')) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        (row.requestId || '').toLowerCase().includes(q) ||
        (row.shareClass || '').toLowerCase().includes(q) ||
        (row.investor || '').toLowerCase().includes(q) ||
        (row.status || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="share-issuance-container">
      {/* Top Navbar */}
      <Header
        placeholder="Search companies, subsidiaries, trades, members, reports..."
        userSubtitle="Subsidiary Administration"
      />

      <div className="share-issuance-content">
        {/* Header Title */}
        <div className="si-header-row">
          <div className="si-title-area">
            <h1>Share Issuance</h1>
            <p>Issue new shares, manage allotments, and track issuance history.</p>
          </div>

          <div className="si-actions-area">
            <div className="si-select-btn">
              <select
                value={selectedSubsidiary}
                onChange={(e) => setSelectedSubsidiary(e.target.value)}
                style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: 'inherit', fontWeight: 'inherit', color: 'inherit', cursor: 'pointer' }}
              >
                <option value="All Subsidiaries">All Subsidiaries</option>
                {entityOptions.map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </div>

            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="si-status-pill"
                onClick={() => setShowStatusDropdown(prev => !prev)}
                style={{
                  backgroundColor: statusFilter === 'Inactive' ? '#fef2f2' : statusFilter === 'All Status' ? '#eff6ff' : '#f0fdf4',
                  borderColor: statusFilter === 'Inactive' ? '#fecaca' : statusFilter === 'All Status' ? '#bfdbfe' : '#bbf7d0',
                  color: statusFilter === 'Inactive' ? '#dc2626' : statusFilter === 'All Status' ? '#1d4ed8' : '#15803d',
                  cursor: 'pointer'
                }}
              >
                <span
                  className="si-dot-green"
                  style={{
                    backgroundColor: statusFilter === 'Inactive' ? '#ef4444' : statusFilter === 'All Status' ? '#2563eb' : '#22c55e'
                  }}
                />
                <span>{statusFilter}</span>
                <ChevronDown size={12} />
              </button>

              {showStatusDropdown && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    right: 0,
                    minWidth: '150px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)',
                    padding: '6px',
                    zIndex: 50
                  }}
                >
                  {[
                    { label: 'All Status', color: '#2563eb' },
                    { label: 'Active', color: '#22c55e' },
                    { label: 'Inactive', color: '#ef4444' }
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => {
                        setStatusFilter(opt.label);
                        setShowStatusDropdown(false);
                      }}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 10px',
                        border: 'none',
                        borderRadius: '7px',
                        backgroundColor: statusFilter === opt.label ? '#eff6ff' : 'transparent',
                        color: statusFilter === opt.label ? '#2563eb' : '#334155',
                        fontSize: '13px',
                        fontWeight: statusFilter === opt.label ? 600 : 500,
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: opt.color, flexShrink: 0 }} />
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              className="btn-issue-new-shares"
              type="button"
              onClick={() => {
                setSelectedRowId(null);
                setIsFormOpen(true);
                setFormData({
                  shareClass: '',
                  numberOfShares: '',
                  faceValue: '10',
                  issuePrice: '100',
                  investor: '',
                  issueDate: '2026-09-16',
                  allotmentType: '',
                  remarks: ''
                });
              }}
            >
              <FileText size={14} strokeWidth={2.5} />
              <span>Issue New Shares</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Stat Cards Row */}
        <div className="si-kpi-row">
          {/* Card 1: Total Shares Issued */}
          <div className="si-kpi-card card-blue">
            <div className="si-kpi-icon-box blue">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#2563eb">
                <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 14h-3v3h-2v-3H8v-2h3v-3h2v3h3v2zm-3-7V3.5L18.5 9H13z" />
              </svg>
            </div>
            <div className="si-kpi-info">
              <span className="si-kpi-title">Total Shares Issued</span>
              <span className="si-kpi-value">
                {issuanceRequestsList.reduce((sum, r) => sum + (parseInt(String(r.shares).replace(/[^0-9]/g, ''), 10) || 0), 0).toLocaleString('en-IN')}
              </span>
              <div className="si-kpi-trend green">
                <ArrowUp size={11} strokeWidth={2.5} />
                <span>+12%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 2: Total Capital Raised */}
          <div className="si-kpi-card card-green">
            <div className="si-kpi-icon-box green">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 3h12M6 8h12M6 13l8.5 8M6 13h3a4.5 4.5 0 0 0 0-9" />
              </svg>
            </div>
            <div className="si-kpi-info">
              <span className="si-kpi-title">Total Capital Raised</span>
              <span className="si-kpi-value">
                ₹ {(issuanceRequestsList.reduce((sum, r) => sum + (parseFloat(String(r.amount || r.totalValue || 0).replace(/[^0-9.]/g, '')) || 0), 0) / 10000000).toFixed(1)} Cr
              </span>
              <div className="si-kpi-trend green">
                <ArrowUp size={11} strokeWidth={2.5} />
                <span>+18%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 3: Total Investors */}
          <div className="si-kpi-card card-rose">
            <div className="si-kpi-icon-box rose">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#e11d48">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                <path d="M19.5 11c1.38 0 2.5-1.12 2.5-2.5S20.88 6 19.5 6s-2.5 1.12-2.5 2.5 1.12 2.5 2.5 2.5zm0 1.5c-1.25 0-2.45.31-3.5.85 1.19.89 2 2.21 2 3.65v2h5v-2c0-1.87-3.33-2.85-5.5-2.85z" />
                <path d="M4.5 11c1.38 0 2.5-1.12 2.5-2.5S5.88 6 4.5 6 2 7.12 2 8.5 3.12 11 4.5 11zm0 1.5C2.33 12.5 0 13.48 0 15.35v2h5v-2c0-1.44.81-2.76 2-3.65-1.05-.54-2.25-.85-3.5-.85z" />
              </svg>
            </div>
            <div className="si-kpi-info">
              <span className="si-kpi-title">Total Investors</span>
              <span className="si-kpi-value">{new Set(issuanceRequestsList.map(r => r.investor).filter(Boolean)).size}</span>
              <div className="si-kpi-trend green">
                <ArrowUp size={11} strokeWidth={2.5} />
                <span>+33%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 4: Pending Issuances */}
          <div className="si-kpi-card card-purple">
            <div className="si-kpi-icon-box purple">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#9333ea">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
              </svg>
            </div>
            <div className="si-kpi-info">
              <span className="si-kpi-title">Pending Issuances</span>
              <span className="si-kpi-value">{issuanceRequestsList.filter(r => r.status === 'Pending').length}</span>
              <div className="si-kpi-trend red">
                <ArrowDown size={11} strokeWidth={2.5} />
                <span>-50%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main 2-Column Split Layout: Left Content & Right Form */}
        <div className="si-main-layout">
          {/* Left Column (Table + 2 Sub Rows of 2 Cards) */}
          <div className="si-main-left">
            {/* 1. Issuance Requests Table Card */}
            <div className="si-table-card">
              {/* Header Filter Tabs & Search */}
              <div className="si-table-header-bar">
                <div className="si-filter-tabs">
                  <button
                    type="button"
                    className={`si-tab-btn ${activeFilterTab === 'Requests' ? 'active' : ''}`}
                    onClick={() => setActiveFilterTab('Requests')}
                  >
                    Issuance Requests ({issuanceRequestsList.filter((r: any) => !(r.status || '').toLowerCase().includes('approved')).length})
                  </button>
                  <button
                    type="button"
                    className={`si-tab-btn ${activeFilterTab === 'Approved' ? 'active' : ''}`}
                    onClick={() => setActiveFilterTab('Approved')}
                  >
                    Approved Issuances ({issuanceRequestsList.filter((r: any) => (r.status || '').toLowerCase().includes('approved') || (r.status || '').toLowerCase().includes('issued')).length})
                  </button>
                  <button
                    type="button"
                    className={`si-tab-btn ${activeFilterTab === 'All' ? 'active' : ''}`}
                    onClick={() => setActiveFilterTab('All')}
                  >
                    All Issuances ({issuanceRequestsList.length})
                  </button>
                </div>

                <div className="si-search-filter-wrap">
                  <div className="si-search-box">
                    <Search size={13} color="#94a3b8" />
                    <input
                      type="text"
                      placeholder="Search by request ID, investor, share class..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Table */}
              <div className="si-table-wrapper">
                <table className="si-table">
                  <thead>
                    <tr>
                      <th>Request ID</th>
                      <th>Share Class</th>
                      <th style={{ textAlign: 'right' }}>No. of Shares</th>
                      <th style={{ textAlign: 'center' }}>Face Value (₹)</th>
                      <th style={{ textAlign: 'center' }}>Issue Price (₹)</th>
                      <th style={{ textAlign: 'right' }}>Total Amount (₹)</th>
                      <th>Investor</th>
                      <th style={{ textAlign: 'center' }}>Status</th>
                      <th>Requested On</th>
                      <th style={{ textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRequests.length === 0 ? (
                      <tr>
                        <td colSpan={11} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                          No share issuance requests found
                        </td>
                      </tr>
                    ) : (
                      filteredRequests.map((row: any) => (
                        <tr
                          key={row.id}
                          className={`si-table-clickable-row ${selectedRowId === row.id && isFormOpen ? 'selected-row' : ''}`}
                          onClick={() => handleRowClick(row)}
                          title="Click to view and edit in Issue New Shares slide panel"
                        >
                          <td style={{ fontWeight: 600, color: '#1e40af' }}>{row.requestId}</td>
                          <td style={{ fontWeight: 500 }}>{row.shareClass}</td>
                          <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{row.noOfShares}</td>
                          <td style={{ textAlign: 'center' }}>{row.faceValue}</td>
                          <td style={{ textAlign: 'center' }}>{row.issuePrice}</td>
                          <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>{row.totalAmount}</td>
                          <td>{row.investor}</td>
                          <td style={{ textAlign: 'center' }}>
                            <span
                              className={row.statusClass || `badge-status-${(row.status || 'Pending Approval').toLowerCase().trim().replace(/\s+/g, '-')}`}
                              style={{
                                display: 'inline-block',
                                padding: '3px 10px',
                                borderRadius: '999px',
                                fontSize: '11px',
                                fontWeight: 600,
                                backgroundColor: (row.status || '').toLowerCase().includes('approved') || (row.status || '').toLowerCase().includes('issued')
                                  ? '#dcfce7'
                                  : (row.status || '').toLowerCase().includes('reject')
                                    ? '#fee2e2'
                                    : '#fef3c7',
                                color: (row.status || '').toLowerCase().includes('approved') || (row.status || '').toLowerCase().includes('issued')
                                  ? '#15803d'
                                  : (row.status || '').toLowerCase().includes('reject')
                                    ? '#b91c1c'
                                    : '#b45309'
                              }}
                            >
                              {row.status}
                            </span>
                          </td>
                          <td style={{ color: '#475569' }}>{row.requestedOn}</td>
                          <td style={{ textAlign: 'center' }}>
                            <button
                              style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: '2px' }}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRowClick(row);
                              }}
                            >
                              <MoreVertical size={13} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Footer / Pagination */}
              <div className="si-table-footer">
                <span>Showing {filteredRequests.length === 0 ? 0 : 1} to {filteredRequests.length} of {issuanceRequestsList.length} requests</span>
                <div className="si-pagination">
                  <button className="si-page-btn" type="button">&lt;</button>
                  <button className="si-page-btn active" type="button">1</button>
                  <button className="si-page-btn" type="button">2</button>
                  <button className="si-page-btn" type="button">&gt;</button>
                  <select className="si-page-select">
                    <option>10 / page</option>
                    <option>20 / page</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Row 2: Issuance Trend & Share Class-wise Issuance */}
            <div className="si-two-cards-row">
              {/* Card A: Issuance Trend (Bar + Line Combo Chart) */}
              <div className="si-sub-card">
                <div className="si-sub-card-header">
                  <div className="si-sub-card-title-wrap">
                    <span style={{ color: '#2563eb', display: 'flex' }}><BarChart2 size={13} /></span>
                    <h3>Issuance Trend</h3>
                  </div>
                  <div className="si-dropdown-pill">
                    <select
                      defaultValue="Last 6 Months"
                      style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: 'inherit', fontWeight: 'inherit', color: 'inherit', cursor: 'pointer' }}
                    >
                      <option value="Last 6 Months">Last 6 Months</option>
                      <option value="Last 1 Year">Last 1 Year</option>
                      <option value="All Time">All Time</option>
                    </select>
                  </div>
                </div>

                {/* SVG Combo Chart */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  {(() => {
                    const vbWidth = isFormOpen ? 280 : 470;
                    const startX = isFormOpen ? 38 : 52;
                    const step = isFormOpen ? 38 : 74;
                    const lineX2 = isFormOpen ? 258 : 444;
                    const labelRightX = isFormOpen ? 272 : 458;
                    const barWidth = isFormOpen ? 14 : 20;

                    return (
                      <svg viewBox={`0 0 ${vbWidth} 115`} style={{ width: '100%', height: '110px' }}>
                        {/* Y-Axis Labels: Left (Shares Lakh: 25, 20, 15, 10, 5, 0) | Right (Amount ₹ Cr: 50, 40, 30, 20, 10, 0) */}
                        {[
                          { lVal: '25', rVal: '50', y: 15 },
                          { lVal: '20', rVal: '40', y: 32 },
                          { lVal: '15', rVal: '30', y: 49 },
                          { lVal: '10', rVal: '20', y: 66 },
                          { lVal: '5', rVal: '10', y: 83 },
                          { lVal: '0', rVal: '0', y: 98 }
                        ].map((grid, idx) => (
                          <g key={idx}>
                            <text x="18" y={grid.y + 2.5} fill="#94a3b8" fontSize="6.5" textAnchor="end">{grid.lVal}</text>
                            <line x1="22" y1={grid.y} x2={lineX2} y2={grid.y} stroke="#f1f5f9" strokeDasharray="2 2" />
                            <text x={labelRightX} y={grid.y + 2.5} fill="#94a3b8" fontSize="6.5" textAnchor="start">{grid.rVal}</text>
                          </g>
                        ))}

                        {/* Y-Axis titles */}
                        <text x="8" y="10" fill="#64748b" fontSize="6" transform="rotate(-90 8 10)" textAnchor="end">Shares (Lakh)</text>
                        <text x={labelRightX + 10} y="10" fill="#64748b" fontSize="6" transform={`rotate(90 ${labelRightX + 10} 10)`} textAnchor="start">Amount (₹ Cr)</text>

                        {/* Bars & Line */}
                        {trendData.map((d, idx) => {
                          const x = startX + idx * step;
                          const barH = (d.shares / 25) * 83;

                          return (
                            <g key={idx}>
                              {/* Blue Bar */}
                              <rect
                                x={x - barWidth / 2}
                                y={98 - barH}
                                width={barWidth}
                                height={barH}
                                fill="#3b82f6"
                                rx="1.5"
                              />
                              {/* Value label on top of bar */}
                              <text x={x} y={98 - barH - 2} fill="#0f172a" fontSize="6" fontWeight="700" textAnchor="middle">
                                {d.shares}L
                              </text>

                              {/* X-axis Month Label */}
                              <text x={x} y="108" fill="#64748b" fontSize="7" textAnchor="middle">
                                {d.month}
                              </text>
                            </g>
                          );
                        })}

                        {/* Line connecting capital dots */}
                        <polyline
                          fill="none"
                          stroke="#eab308"
                          strokeWidth="2"
                          points={trendData.map((d, idx) => `${startX + idx * step},${98 - (d.capital / 50) * 83}`).join(' ')}
                        />

                        {/* Dots on the line */}
                        {trendData.map((d, idx) => (
                          <circle
                            key={idx}
                            cx={startX + idx * step}
                            cy={98 - (d.capital / 50) * 83}
                            r="2.5"
                            fill="#eab308"
                            stroke="#ffffff"
                            strokeWidth="1"
                          />
                        ))}
                      </svg>
                    );
                  })()}

                  {/* Chart Legend */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', fontSize: '9px', color: '#475569' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ width: '7px', height: '7px', backgroundColor: '#3b82f6', borderRadius: '1.5px' }} />
                      <span>Shares Issued</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ width: '6px', height: '6px', backgroundColor: '#eab308', borderRadius: '50%' }} />
                      <span>Capital Raised (₹ Cr)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card B: Share Class-wise Issuance (Donut Chart) */}
              <div className="si-sub-card">
                <div className="si-sub-card-header">
                  <div className="si-sub-card-title-wrap">
                    <span style={{ color: '#2563eb', display: 'flex' }}><PieChartIcon size={13} /></span>
                    <h3>Share Class-wise Issuance</h3>
                  </div>
                </div>

                <IssuanceDonut data={shareClassPieData} isFormOpen={isFormOpen} />
              </div>
            </div>
          </div>

          {/* Right Column: Issue New Shares Slide Form */}
          {isFormOpen && (
            <div className="si-form-right" key={selectedRowId ?? 'new'}>
              <div className="si-form-header">
                <h3>Issue New Shares</h3>
                <button
                  className="si-btn-minimize"
                  type="button"
                  title="Close panel"
                  onClick={() => setIsFormOpen(false)}
                >
                  <X size={14} />
                </button>
              </div>

              {/* Field 1: Share Class */}
              <div className="si-form-group">
                <label className="si-label">Share Class <span className="req">*</span></label>
                <select
                  className="si-select"
                  value={formData.shareClass}
                  onChange={(e) => setFormData({ ...formData, shareClass: e.target.value })}
                >
                  <option value="">Select Share Class</option>
                  <option value="Equity Shares (ES)">Equity Shares (ES)</option>
                  <option value="Preference Shares (PS)">Preference Shares (PS)</option>
                  <option value="ESOP (ESOP)">ESOP (ESOP)</option>
                  <option value="Series A Preference (A1)">Series A Preference (A1)</option>
                </select>
              </div>

              {/* Field 2: Number of Shares */}
              <div className="si-form-group">
                <label className="si-label">Number of Shares <span className="req">*</span></label>
                <input
                  type="number"
                  className="si-input"
                  placeholder="Enter number of shares"
                  value={formData.numberOfShares}
                  onChange={(e) => setFormData({ ...formData, numberOfShares: e.target.value })}
                />
              </div>

              {/* Field 3 & 4: Face Value & Issue Price */}
              <div className="si-form-row-2">
                <div className="si-form-group">
                  <label className="si-label">Face Value (₹) <span className="req">*</span></label>
                  <input
                    type="number"
                    className="si-input"
                    placeholder="Enter face value"
                    value={formData.faceValue}
                    onChange={(e) => setFormData({ ...formData, faceValue: e.target.value })}
                  />
                </div>

                <div className="si-form-group">
                  <label className="si-label">Issue Price (₹) <span className="req">*</span></label>
                  <input
                    type="number"
                    className="si-input"
                    placeholder="Enter issue price"
                    value={formData.issuePrice}
                    onChange={(e) => setFormData({ ...formData, issuePrice: e.target.value })}
                  />
                </div>
              </div>

              {/* Field 5: Total Amount (Readonly) */}
              <div className="si-form-group">
                <label className="si-label">Total Amount (₹)</label>
                <input
                  type="text"
                  className="si-input readonly"
                  readOnly
                  value={totalAmount === '0.00' ? '0.00' : totalAmount}
                />
              </div>

              {/* Field 6: Investor */}
              <div className="si-form-group">
                <label className="si-label">Investor <span className="req">*</span></label>
                <select
                  className="si-select"
                  value={formData.investor}
                  onChange={(e) => setFormData({ ...formData, investor: e.target.value })}
                >
                  <option value="">Select Investor</option>
                  <option value="Green Future Fund">Green Future Fund</option>
                  <option value="Sunrise Ventures">Sunrise Ventures</option>
                  <option value="Atirath Holdings">Atirath Holdings</option>
                  <option value="Global Energy Partners">Global Energy Partners</option>
                  <option value="Nexus Capital">Nexus Capital</option>
                  <option value="Strategic Investors">Strategic Investors</option>
                </select>
              </div>

              {/* Field 7 & 8: Issue Date & Allotment Type */}
              <div className="si-form-row-2">
                <div className="si-form-group">
                  <label className="si-label">Issue Date <span className="req">*</span></label>
                  <div className="si-input-date-wrap">
                    <input
                      type="date"
                      className="si-input"
                      value={formData.issueDate}
                      onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
                    />
                  </div>
                </div>

                <div className="si-form-group">
                  <label className="si-label">Allotment Type</label>
                  <select
                    className="si-select"
                    value={formData.allotmentType}
                    onChange={(e) => setFormData({ ...formData, allotmentType: e.target.value })}
                  >
                    <option value="">Select Type</option>
                    <option value="Direct Allotment">Direct Allotment</option>
                    <option value="Rights Issue">Rights Issue</option>
                    <option value="Private Placement">Private Placement</option>
                    <option value="Preferential Allotment">Preferential Allotment</option>
                  </select>
                </div>
              </div>

              {/* Field 9: Remarks */}
              <div className="si-form-group si-remarks-group">
                <label className="si-label">Remarks</label>
                <div className="si-textarea-wrap">
                  <textarea
                    className="si-textarea"
                    placeholder="Enter remarks (optional)"
                    maxLength={500}
                    value={formData.remarks}
                    onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  />
                  <div className="si-char-counter">{formData.remarks.length}/500</div>
                </div>
              </div>

              {/* Buttons */}
              <div className="si-form-actions">
                <button
                  className="si-btn-cancel"
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                >
                  Cancel
                </button>
                <button className="si-btn-submit" type="button">
                  Submit Request
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Full-Width Bottom Row: Recent Approvals & Activity Log (50% each) */}
        <div className="si-bottom-full-row">
          {/* Card C: Recent Approvals Table */}
          <div className="si-sub-card">
            <div className="si-sub-card-header">
              <div className="si-sub-card-title-wrap">
                <span style={{ color: '#2563eb', display: 'flex' }}><Building2 size={13} /></span>
                <h3>Recent Approvals</h3>
              </div>
            </div>

            <div className="si-card-table-wrap">
              <table className="si-mini-table">
                <thead>
                  <tr>
                    <th className="si-col-reqid">Request ID</th>
                    <th className="si-col-class">Share Class</th>
                    <th className="si-col-shares">No. of Shares</th>
                    <th className="si-col-investor">Investor</th>
                    <th className="si-col-date">Approved On</th>
                    <th className="si-col-by">Approved By</th>
                  </tr>
                </thead>
                <tbody>
                  {recentApprovals.map((item) => (
                    <tr key={item.id}>
                      <td className="si-col-reqid" style={{ fontWeight: 600 }}>{item.requestId}</td>
                      <td className="si-col-class">{item.shareClass}</td>
                      <td className="si-col-shares" style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{item.noOfShares}</td>
                      <td className="si-col-investor">{item.investor}</td>
                      <td className="si-col-date">{item.approvedOn}</td>
                      <td className="si-col-by" style={{ fontWeight: 500 }}>{item.approvedBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Card D: Activity Log */}
          <div className="si-sub-card">
            <div className="si-sub-card-header">
              <div className="si-sub-card-title-wrap">
                <span style={{ color: '#2563eb', display: 'flex' }}><BookOpen size={13} /></span>
                <h3>Activity Log</h3>
              </div>
            </div>

            <div className="si-card-table-wrap">
              <table className="si-activity-table">
                <thead>
                  <tr>
                    <th className="si-act-col-time">Date & Time</th>
                    <th className="si-act-col-activity">Activity</th>
                    <th className="si-act-col-user">User</th>
                  </tr>
                </thead>
                <tbody>
                  {activityLogs.map((log, idx) => (
                    <tr key={idx}>
                      <td className="si-act-col-time">
                        <div className="si-act-time-box">
                          <span className={`si-act-badge ${log.badgeClass}`}>
                            {log.icon}
                          </span>
                          <span>{log.time}</span>
                        </div>
                      </td>
                      <td className="si-act-col-activity">
                        <span title={log.activity}>{log.activity}</span>
                      </td>
                      <td className="si-act-col-user" style={{ fontWeight: 500 }}>
                        <span>{log.user}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShareIssuance;
