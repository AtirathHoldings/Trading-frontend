import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Plus, 
  ChevronDown, 
  Search, 
  MoreVertical, 
  X,
  ArrowUp,
  BarChart2,
  PieChart as PieChartIcon,
  Edit2,
  Copy,
  Clock,
  Shield
} from 'lucide-react';
import Header from '../../components/Header';
import { adminSubsidiaryApi, adminParentApi } from '../adminApi';
import '../../adminstyle/subsidarystyle/TradingRules.css';

interface TradingRuleItem {
  id: number;
  name: string;
  type: 'Trading Window' | 'Price Limit' | 'Order Limit' | 'Eligibility Rule' | 'Compliance Rule' | 'Other Rule' | 'Approval Rule';
  typeBadge: 'window' | 'price' | 'order' | 'eligibility' | 'compliance' | 'other' | 'approval';
  shareClasses: string;
  parameters: string;
  status: 'Active' | 'Suspended' | 'Inactive';
  effectiveFrom: string;
  description: string;
  windowOpenDate?: string;
  windowCloseDate?: string;
  restrictedPeriod?: string;
  conditions?: string;
  createdBy: string;
  createdOn: string;
  lastUpdated: string;
}

const TrSolidPie: React.FC<{
  data: { label: string; count: number; percent: number; color: string }[];
}> = ({ data }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const size = 112;
  const cx = size / 2;
  const cy = size / 2;
  const r = 48;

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
            {hoveredSlice.label}: {hoveredSlice.percent.toFixed(1)}% ({hoveredSlice.count})
          </div>
          <div
            style={{
              position: 'absolute',
              top: '100%',
              left: '51px',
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
                    fontSize="9"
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

const TradingRules: React.FC = () => {
  const [selectedSubsidiary, setSelectedSubsidiary] = useState('Atirath Holdings');
  const [activeTab, setActiveTab] = useState<'All Trading Rules' | 'Trading Windows' | 'Price Limits' | 'Order Limits' | 'Eligibility Rules' | 'Other Rules'>('All Trading Rules');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRuleId, setSelectedRuleId] = useState<string | number>(1);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [activeDetailsTab, setActiveDetailsTab] = useState<'Details' | 'Applicable Classes' | 'Exceptions' | 'History'>('Details');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [isAddRuleModalOpen, setIsAddRuleModalOpen] = useState(false);
  const [editingRuleId, setEditingRuleId] = useState<string | number | null>(null);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Suspended' | 'Inactive'>('All');
  const [isStatusMenuOpen, setIsStatusMenuOpen] = useState(false);
  const [subsidiaryOptions, setSubsidiaryOptions] = useState<string[]>(['Atirath Holdings']);
  const [isSubsidiaryMenuOpen, setIsSubsidiaryMenuOpen] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);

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

  // New Rule Form State
  const [newRuleName, setNewRuleName] = useState('');
  const [newRuleType, setNewRuleType] = useState<TradingRuleItem['type']>('Trading Window');
  const [newShareClass, setNewShareClass] = useState('All Classes');
  const [newParameters, setNewParameters] = useState('');
  const [newEffectiveFrom, setNewEffectiveFrom] = useState('');
  const [newDescription, setNewDescription] = useState('');

  const [rulesList, setRulesList] = useState<TradingRuleItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminSubsidiaryApi.getTradingRules(selectedSubsidiary).then((data: any) => {
      if (isMounted && data?.rules) {
        const mapped = data.rules.map((r: any, idx: number) => ({
          id: r.id || r.number || idx + 1,
          name: r.ruleName || r.name || '',
          type: r.ruleType || r.type || 'Trading Window',
          typeBadge: ((r.ruleType || r.type || 'window').toLowerCase().replace(/[^a-z0-9]/g, '')) as any,
          shareClasses: r.applicableShareClasses || r.shareClasses || 'All Classes',
          parameters: r.parameters || '',
          status: r.status || 'Active',
          effectiveFrom: r.effectiveFrom || '01 Jan 2025',
          description: r.description || `${r.ruleName || r.name || 'Trading rule'} defined for subsidiary.`,
          windowOpenDate: r.windowOpenDate || '1st day of quarter',
          windowCloseDate: r.windowCloseDate || '25th day of quarter',
          restrictedPeriod: r.restrictedPeriod || 'None',
          conditions: r.conditions || 'Standard market conditions apply.',
          createdBy: r.createdBy || 'Compliance Officer',
          createdOn: r.createdOn || '',
          lastUpdated: r.lastUpdated || ''
        }));
        setRulesList(mapped);
      }
    });
    return () => { isMounted = false; };
  }, [selectedSubsidiary]);

  // Tab Filtering Logic
  const filteredRules = (rulesList || []).filter(rule => {
    if (statusFilter !== 'All' && (rule.status || 'Active') !== statusFilter) return false;
    if (activeTab === 'Trading Windows' && rule.type !== 'Trading Window') return false;
    if (activeTab === 'Price Limits' && rule.type !== 'Price Limit') return false;
    if (activeTab === 'Order Limits' && rule.type !== 'Order Limit') return false;
    if (activeTab === 'Eligibility Rules' && rule.type !== 'Eligibility Rule') return false;
    if (activeTab === 'Other Rules' && rule.type !== 'Other Rule' && rule.type !== 'Compliance Rule' && rule.type !== 'Approval Rule') return false;

    // Search query match
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        (rule.name || '').toLowerCase().includes(q) ||
        (rule.type || '').toLowerCase().includes(q) ||
        (rule.shareClasses || '').toLowerCase().includes(q) ||
        (rule.parameters || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery, selectedSubsidiary, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRules.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIdx = (safeCurrentPage - 1) * pageSize;
  const paginatedRules = filteredRules.slice(startIdx, startIdx + pageSize);

  const rulesByTypePie = useMemo(() => {
    const palette = ['#3b82f6', '#a855f7', '#10b981', '#f59e0b'];
    const total = rulesList.length;
    if (total === 0) return [];
    const grouped = new Map<string, number>();
    rulesList.forEach((r) => {
      const k = r.type || 'Trading Window';
      grouped.set(k, (grouped.get(k) || 0) + 1);
    });
    const sorted = Array.from(grouped.entries()).sort((a, b) => b[1] - a[1]);
    const topThree = sorted.slice(0, 3);
    const rest = sorted.slice(3);
    const restCount = rest.reduce((sum, [, c]) => sum + c, 0);
    return [
      ...topThree.map(([label, count], idx) => ({
        label,
        count,
        percent: (count / total) * 100,
        color: palette[idx % palette.length],
      })),
      ...(restCount > 0
        ? [{ label: `Others (${rest.length})`, count: restCount, percent: (restCount / total) * 100, color: palette[3] }]
        : []),
    ];
  }, [rulesList]);

  const ruleStatusPie = useMemo(() => {
    const palette: Record<string, string> = { Active: '#10b981', Suspended: '#ef4444', Inactive: '#60a5fa' };
    const total = rulesList.length;
    if (total === 0) return [];
    const grouped = new Map<string, number>();
    rulesList.forEach((r) => {
      const k = r.status || 'Active';
      grouped.set(k, (grouped.get(k) || 0) + 1);
    });
    return Array.from(grouped.entries()).map(([label, count]) => ({
      label,
      count,
      percent: (count / total) * 100,
      color: palette[label] || '#3b82f6',
    }));
  }, [rulesList]);

  const shareClassesBarData = useMemo(() => {
    const grouped = new Map<string, number>();
    rulesList.forEach((r) => {
      const k = r.shareClasses || 'All Classes';
      grouped.set(k, (grouped.get(k) || 0) + 1);
    });
    return Array.from(grouped.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [rulesList]);

  const selectedRule = rulesList.find(r => r.id === selectedRuleId) || rulesList[0];

  const handleAddRuleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleName.trim()) return;

    let badgeType: TradingRuleItem['typeBadge'] = 'window';
    if (newRuleType === 'Price Limit') badgeType = 'price';
    if (newRuleType === 'Order Limit') badgeType = 'order';
    if (newRuleType === 'Eligibility Rule') badgeType = 'eligibility';
    if (newRuleType === 'Compliance Rule') badgeType = 'compliance';
    if (newRuleType === 'Other Rule') badgeType = 'other';
    if (newRuleType === 'Approval Rule') badgeType = 'approval';

    if (editingRuleId !== null) {
      setRulesList((prev) =>
        prev.map((r) =>
          r.id === editingRuleId
            ? {
                ...r,
                name: newRuleName,
                type: newRuleType,
                typeBadge: badgeType,
                shareClasses: newShareClass,
                parameters: newParameters || 'Standard terms apply',
                description: newDescription || `${newRuleName} defined for subsidiary administration.`,
                lastUpdated: 'Just now'
              }
            : r
        )
      );
      setEditingRuleId(null);
      setIsAddRuleModalOpen(false);
    } else {
      const newRule: TradingRuleItem = {
        id: rulesList.length + 1,
        name: newRuleName,
        type: newRuleType,
        typeBadge: badgeType,
        shareClasses: newShareClass,
        parameters: newParameters || 'Standard terms apply',
        status: 'Active',
        effectiveFrom: '01 Jan 2025',
        description: newDescription || `${newRuleName} defined for subsidiary administration.`,
        windowOpenDate: '1st day of quarter',
        windowCloseDate: '25th day of quarter',
        restrictedPeriod: 'Last 5 days of quarter',
        conditions: 'Trades not allowed during restricted period.',
        createdBy: 'Priya Verma',
        createdOn: 'Just now',
        lastUpdated: 'Just now'
      };

      setRulesList([...rulesList, newRule]);
      setSelectedRuleId(newRule.id);
      setIsDetailsOpen(true);
      setIsAddRuleModalOpen(false);
    }

    // Reset Form
    setNewRuleName('');
    setNewParameters('');
    setNewDescription('');
  };

  return (
    <div className="tr-container">
      {/* Universal Top Header */}
      <Header 
        placeholder="Search companies, subsidiaries, trades, members, reports..." 
        userSubtitle="Subsidiary Administration" 
      />

      {/* Main Content Area */}
      <div className="tr-content">
        {/* Title Row */}
        <div className="tr-header-row">
          <div className="tr-title-area">
            <h1>Trading Rules</h1>
            <p>Define and manage trading rules, order limits, trading windows, price bands and compliance requirements.</p>
          </div>

          <div className="tr-actions-area" ref={actionsRef}>
            <div style={{ position: 'relative' }}>
              <button
                className="tr-select-btn"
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
                className="tr-status-pill"
                type="button"
                onClick={() => {
                  setIsSubsidiaryMenuOpen(false);
                  setIsStatusMenuOpen((o) => !o);
                }}
                style={{
                  cursor: 'pointer',
                  ...(statusFilter === 'Suspended' || statusFilter === 'Inactive'
                    ? { backgroundColor: '#fef2f2', borderColor: '#fecaca', color: '#dc2626' }
                    : statusFilter === 'All'
                    ? { backgroundColor: '#f8fafc', borderColor: '#cbd5e1', color: '#334155' }
                    : {})
                }}
              >
                <span
                  className="tr-dot-green"
                  style={{
                    backgroundColor:
                      statusFilter === 'Suspended' || statusFilter === 'Inactive'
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
                    statusFilter === 'Suspended' || statusFilter === 'Inactive'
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
                    minWidth: '145px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)',
                    padding: '4px',
                    zIndex: 50
                  }}
                >
                  {(['All', 'Active', 'Suspended', 'Inactive'] as const).map((opt) => (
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
                            opt === 'Active'
                              ? '#22c55e'
                              : opt === 'Suspended' || opt === 'Inactive'
                              ? '#ef4444'
                              : '#3b82f6'
                        }}
                      />
                      <span>{opt === 'All' ? 'All Status' : opt}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button 
              className="btn-add-trading-rule" 
              type="button"
              onClick={() => setIsAddRuleModalOpen(true)}
            >
              <Shield size={14} strokeWidth={2.5} />
              <span>Add Trading Rule</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Cards in a Row */}
        <div className="tr-kpi-row">
          {/* Card 1: Total Trading Rules */}
          <div className="tr-kpi-card card-blue">
            <div className="tr-kpi-icon-box blue">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <rect x="4" y="10" width="4" height="10" rx="1.5" fill="#2563eb" />
                <rect x="10" y="5" width="4" height="15" rx="1.5" fill="#2563eb" />
                <rect x="16" y="2" width="4" height="18" rx="1.5" fill="#2563eb" />
              </svg>
            </div>
            <div className="tr-kpi-info">
              <span className="tr-kpi-title">Total Trading Rules</span>
              <span className="tr-kpi-value">{rulesList.length}</span>
              <div className="tr-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 2: Active Rules */}
          <div className="tr-kpi-card card-green">
            <div className="tr-kpi-icon-box green">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" fill="#16a34a" />
                <path d="M12 6.5v5.5l3.5 2" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="tr-kpi-info">
              <span className="tr-kpi-title">Active Rules</span>
              <span className="tr-kpi-value">{rulesList.filter(r => r.status === 'Active').length}</span>
              <div className="tr-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 3: Suspended Rules */}
          <div className="tr-kpi-card card-rose">
            <div className="tr-kpi-icon-box rose">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" fill="#ef4444" />
                <rect x="9" y="8" width="2.2" height="8" rx="1.1" fill="#ffffff" />
                <rect x="12.8" y="8" width="2.2" height="8" rx="1.1" fill="#ffffff" />
              </svg>
            </div>
            <div className="tr-kpi-info">
              <span className="tr-kpi-title">Suspended Rules</span>
              <span className="tr-kpi-value">{rulesList.filter(r => r.status === 'Suspended').length}</span>
              <div className="tr-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} color="#dc2626" />
                <span style={{ color: '#dc2626' }}>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 4: Applicable Share Classes */}
          <div className="tr-kpi-card card-purple">
            <div className="tr-kpi-icon-box purple">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#7c3aed">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                <path d="M19.5 11c1.38 0 2.5-1.12 2.5-2.5S20.88 6 19.5 6s-2.5 1.12-2.5 2.5 1.12 2.5 2.5 2.5zm0 1.5c-1.25 0-2.45.31-3.5.85 1.19.89 2 2.21 2 3.65v2h5v-2c0-1.87-3.33-2.85-5.5-2.85z" />
                <path d="M4.5 11c1.38 0 2.5-1.12 2.5-2.5S5.88 6 4.5 6 2 7.12 2 8.5 3.12 11 4.5 11zm0 1.5C2.33 12.5 0 13.48 0 15.35v2h5v-2c0-1.44.81-2.76 2-3.65-1.05-.54-2.25-.85-3.5-.85z" />
              </svg>
            </div>
            <div className="tr-kpi-info">
              <span className="tr-kpi-title">Applicable Share Classes</span>
              <span className="tr-kpi-value">{new Set(rulesList.map(r => r.shareClasses).filter(Boolean)).size}</span>
              <div className="tr-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Dashboard Layout: Left Column (Table + 3 Analytics Cards) vs Right Column (Rule Details Full Height) */}
        <div className={`tr-main-layout ${!isDetailsOpen ? 'details-closed' : ''}`}>
          {/* ================= LEFT COLUMN ================= */}
          <div className="tr-left-column">
            {/* Rules Table Card */}
            <div className="tr-card tr-table-card">
              {/* Header with 6 Tabs and Search / Filter */}
              <div className="tr-card-header">
                <div className="tr-tabs-nav">
                  {(['All Trading Rules', 'Trading Windows', 'Price Limits', 'Order Limits', 'Eligibility Rules', 'Other Rules'] as const).map(tab => {
                    let count = 0;
                    if (tab === 'All Trading Rules') count = rulesList.length;
                    if (tab === 'Trading Windows') count = rulesList.filter(r => r.type === 'Trading Window').length;
                    if (tab === 'Price Limits') count = rulesList.filter(r => r.type === 'Price Limit').length;
                    if (tab === 'Order Limits') count = rulesList.filter(r => r.type === 'Order Limit').length;
                    if (tab === 'Eligibility Rules') count = rulesList.filter(r => r.type === 'Eligibility Rule').length;
                    if (tab === 'Other Rules') count = rulesList.filter(r => r.type === 'Other Rule' || r.type === 'Compliance Rule' || r.type === 'Approval Rule').length;

                    return (
                      <button
                        key={tab}
                        type="button"
                        className={`tr-tab-item ${activeTab === tab ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab)}
                      >
                        {tab} ({count})
                      </button>
                    );
                  })}
                </div>

                <div className="tr-table-controls">
                  <div className="tr-search-box">
                    <Search size={14} color="#94a3b8" />
                    <input 
                      type="text" 
                      placeholder="Search by rule name, type..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Data Table */}
              <div className="tr-table-wrapper">
                <table className="tr-data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '20%' }}>Rule Name</th>
                      <th style={{ width: '13%' }}>Rule Type</th>
                      <th style={{ width: '14%' }}>Applicable Share Classes</th>
                      <th style={{ width: '22%' }}>Parameters</th>
                      <th style={{ width: '10%' }}>Status</th>
                      <th style={{ width: '11%' }}>Effective From</th>
                      <th style={{ width: '44px', textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRules.length === 0 ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                          No trading rules found
                        </td>
                      </tr>
                    ) : (
                      paginatedRules.map((rule, idx) => {
                        const isSelected = selectedRuleId === rule.id && isDetailsOpen;
                        return (
                          <tr 
                            key={rule.id}
                            className={isSelected ? 'selected-row' : ''}
                            onClick={() => {
                              setSelectedRuleId(rule.id);
                              setIsDetailsOpen(true);
                            }}
                          >
                            <td className="tr-rule-name-cell">{rule.name}</td>
                            <td>
                              <span className={`tr-badge-type ${rule.typeBadge}`}>
                                {rule.type}
                              </span>
                            </td>
                            <td>{rule.shareClasses}</td>
                            <td style={{ color: '#475569' }}>{rule.parameters}</td>
                            <td>
                              <span className={`tr-badge-status ${(rule.status || "Active").toLowerCase()}`}>
                                {rule.status}
                              </span>
                            </td>
                            <td style={{ color: '#475569' }}>{rule.effectiveFrom}</td>
                            <td style={{ textAlign: 'center' }}>
                              <button className="tr-action-btn" type="button" title="Actions">
                                <MoreVertical size={14} color="#2563eb" />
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
              <div className="tr-table-footer">
                <span>
                  Showing {filteredRules.length === 0 ? 0 : startIdx + 1} to{' '}
                  {Math.min(startIdx + pageSize, filteredRules.length)} of {filteredRules.length} rules
                </span>
                <div className="tr-pagination-group">
                  <div className="tr-pagination-controls">
                    <button 
                      className="tr-page-btn" 
                      type="button" 
                      disabled={safeCurrentPage === 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    >
                      &lt;
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        className={`tr-page-btn ${safeCurrentPage === page ? 'active' : ''}`}
                        type="button"
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </button>
                    ))}
                    <button 
                      className="tr-page-btn" 
                      type="button" 
                      disabled={safeCurrentPage === totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    >
                      &gt;
                    </button>
                  </div>
                  <select
                    className="tr-page-size-select"
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                  >
                    <option value={10}>10 / page</option>
                    <option value={25}>25 / page</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* ================= RIGHT COLUMN: Rule Details Panel (Full Height) ================= */}
          {isDetailsOpen && selectedRule && selectedRule.name && (
            <div className="tr-right-column">
              <div className="tr-card tr-details-card">
                <div className="tr-details-body">
                  <div className="tr-details-header">
                    <h3>Rule Details</h3>
                    <button 
                      className="tr-close-btn" 
                      type="button"
                      onClick={() => setIsDetailsOpen(false)}
                      title="Close Details Panel"
                    >
                      <X size={15} />
                    </button>
                  </div>

                  {/* Banner */}
                  <div className="tr-rule-banner">
                    <div className="tr-banner-icon">
                      <Clock size={18} color="#2563eb" />
                    </div>
                    <div className="tr-banner-info">
                      <div className="tr-banner-title-row">
                        <span className="tr-banner-title">{selectedRule.name}</span>
                        <span
                          className="tr-pill-active"
                          style={
                            selectedRule.status === 'Suspended' || selectedRule.status === 'Inactive'
                              ? { backgroundColor: '#fee2e2', color: '#dc2626', borderColor: '#fecaca' }
                              : undefined
                          }
                        >
                          <span
                            className="tr-dot-green"
                            style={
                              selectedRule.status === 'Suspended' || selectedRule.status === 'Inactive'
                                ? { backgroundColor: '#ef4444' }
                                : undefined
                            }
                          ></span>
                          <span>{selectedRule.status}</span>
                        </span>
                      </div>
                      <div className="tr-banner-sub-row">
                        <span className={`tr-badge-type ${selectedRule.typeBadge}`}>
                          {selectedRule.type}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Sub-tabs */}
                  <div className="tr-subtabs-nav">
                    {(['Details', 'Applicable Classes', 'Exceptions', 'History'] as const).map(tab => (
                      <button
                        key={tab}
                        type="button"
                        className={`tr-subtab-item ${activeDetailsTab === tab ? 'active' : ''}`}
                        onClick={() => setActiveDetailsTab(tab)}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  {/* Filtered Sub-Tab Content */}
                  {activeDetailsTab === 'Details' && (
                    <div className="tr-details-list">
                      <div className="tr-details-row">
                        <span className="tr-details-label">Rule Name</span>
                        <span className="tr-details-val">{selectedRule.name}</span>
                      </div>

                      <div className="tr-details-row">
                        <span className="tr-details-label">Rule Type</span>
                        <span className="tr-details-val">{selectedRule.type}</span>
                      </div>

                      <div className="tr-details-row">
                        <span className="tr-details-label">Description</span>
                        <span className="tr-details-val">{selectedRule.description}</span>
                      </div>

                      <div className="tr-details-row">
                        <span className="tr-details-label">Applicable Share Classes</span>
                        <span className="tr-details-val">{selectedRule.shareClasses}</span>
                      </div>

                      <div className="tr-details-row">
                        <span className="tr-details-label">Parameters</span>
                        <span className="tr-details-val">{selectedRule.parameters || '-'}</span>
                      </div>

                      <div className="tr-details-row">
                        <span className="tr-details-label">Window Open Date</span>
                        <span className="tr-details-val">{selectedRule.windowOpenDate || '1st day of quarter'}</span>
                      </div>

                      <div className="tr-details-row">
                        <span className="tr-details-label">Window Close Date</span>
                        <span className="tr-details-val">{selectedRule.windowCloseDate || '25th day of quarter'}</span>
                      </div>

                      <div className="tr-details-row">
                        <span className="tr-details-label">Status</span>
                        <span className="tr-details-val">
                          <span
                            className="tr-pill-active"
                            style={
                              selectedRule.status === 'Suspended' || selectedRule.status === 'Inactive'
                                ? { backgroundColor: '#fee2e2', color: '#dc2626', borderColor: '#fecaca' }
                                : undefined
                            }
                          >
                            <span
                              className="tr-dot-green"
                              style={
                                selectedRule.status === 'Suspended' || selectedRule.status === 'Inactive'
                                  ? { backgroundColor: '#ef4444' }
                                  : undefined
                              }
                            ></span>
                            <span>{selectedRule.status}</span>
                          </span>
                        </span>
                      </div>
                    </div>
                  )}

                  {activeDetailsTab === 'Applicable Classes' && (
                    <div className="tr-details-list">
                      <div className="tr-details-row">
                        <span className="tr-details-label">Applicable Share Classes</span>
                        <span className="tr-details-val">{selectedRule.shareClasses}</span>
                      </div>
                      <div className="tr-details-row">
                        <span className="tr-details-label">Rule Type</span>
                        <span className="tr-details-val">{selectedRule.type}</span>
                      </div>
                      <div className="tr-details-row">
                        <span className="tr-details-label">Parameters</span>
                        <span className="tr-details-val">{selectedRule.parameters || 'Standard limits apply'}</span>
                      </div>
                      <div className="tr-details-row">
                        <span className="tr-details-label">Scope</span>
                        <span className="tr-details-val">All shareholders holding {selectedRule.shareClasses}</span>
                      </div>
                    </div>
                  )}

                  {activeDetailsTab === 'Exceptions' && (
                    <div className="tr-details-list">
                      <div className="tr-details-row">
                        <span className="tr-details-label">Restricted Period</span>
                        <span className="tr-details-val">{selectedRule.restrictedPeriod || 'None'}</span>
                      </div>
                      <div className="tr-details-row">
                        <span className="tr-details-label">Conditions</span>
                        <span className="tr-details-val">{selectedRule.conditions || 'Standard market conditions apply.'}</span>
                      </div>
                      <div className="tr-details-row">
                        <span className="tr-details-label">Exception Approval</span>
                        <span className="tr-details-val">Compliance Officer & Board Sign-off</span>
                      </div>
                    </div>
                  )}

                  {activeDetailsTab === 'History' && (
                    <div className="tr-details-list">
                      <div className="tr-details-row">
                        <span className="tr-details-label">Effective From</span>
                        <span className="tr-details-val">{selectedRule.effectiveFrom || '-'}</span>
                      </div>
                      <div className="tr-details-row">
                        <span className="tr-details-label">Created By</span>
                        <span className="tr-details-val">{selectedRule.createdBy || 'Compliance Officer'}</span>
                      </div>
                      <div className="tr-details-row">
                        <span className="tr-details-label">Created On</span>
                        <span className="tr-details-val">{selectedRule.createdOn || selectedRule.effectiveFrom || '-'}</span>
                      </div>
                      <div className="tr-details-row">
                        <span className="tr-details-label">Last Updated</span>
                        <span className="tr-details-val">{selectedRule.lastUpdated || 'Today'}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Buttons */}
                <div className="tr-details-actions" style={{ position: 'relative' }}>
                  <button
                    className="btn-edit-rule"
                    type="button"
                    onClick={() => {
                      setEditingRuleId(selectedRule.id);
                      setNewRuleName(selectedRule.name || '');
                      setNewRuleType(selectedRule.type || 'Trading Window');
                      setNewShareClass(selectedRule.shareClasses || 'All Classes');
                      setNewParameters(selectedRule.parameters || '');
                      setNewDescription(selectedRule.description || '');
                      setIsAddRuleModalOpen(true);
                    }}
                  >
                    <Edit2 size={13} color="#ffffff" />
                    <span>Edit</span>
                  </button>
                  <button
                    className="btn-dup-rule"
                    type="button"
                    onClick={() => {
                      setEditingRuleId(null);
                      setNewRuleName(`${selectedRule.name || ''} (Copy)`);
                      setNewRuleType(selectedRule.type || 'Trading Window');
                      setNewShareClass(selectedRule.shareClasses || 'All Classes');
                      setNewParameters(selectedRule.parameters || '');
                      setNewDescription(selectedRule.description || '');
                      setIsAddRuleModalOpen(true);
                    }}
                  >
                    <Copy size={13} color="#2563eb" />
                    <span>Duplicate</span>
                  </button>
                  <div style={{ position: 'relative' }}>
                    <button
                      className="btn-more-rule"
                      type="button"
                      onClick={() => setIsMoreMenuOpen((o) => !o)}
                    >
                      <span>More</span>
                      <ChevronDown size={12} color="#2563eb" />
                    </button>
                    {isMoreMenuOpen && (
                      <div
                        style={{
                          position: 'absolute',
                          bottom: 'calc(100% + 6px)',
                          right: 0,
                          minWidth: '160px',
                          backgroundColor: '#ffffff',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          boxShadow: '0 10px 25px rgba(15, 23, 42, 0.14)',
                          padding: '4px',
                          zIndex: 40
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            const nextStatus = selectedRule.status === 'Active' ? 'Inactive' : 'Active';
                            setRulesList((prev) =>
                              prev.map((r) =>
                                r.id === selectedRule.id ? { ...r, status: nextStatus, lastUpdated: 'Just now' } : r
                              )
                            );
                            setIsMoreMenuOpen(false);
                          }}
                          style={{
                            width: '100%',
                            padding: '7px 10px',
                            border: 'none',
                            borderRadius: '6px',
                            backgroundColor: 'transparent',
                            color: '#334155',
                            fontSize: '12px',
                            fontWeight: 500,
                            cursor: 'pointer',
                            textAlign: 'left'
                          }}
                        >
                          {selectedRule.status === 'Active' ? 'Mark Inactive' : 'Mark Active'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRulesList((prev) =>
                              prev.map((r) =>
                                r.id === selectedRule.id ? { ...r, status: 'Suspended', lastUpdated: 'Just now' } : r
                              )
                            );
                            setIsMoreMenuOpen(false);
                          }}
                          style={{
                            width: '100%',
                            padding: '7px 10px',
                            border: 'none',
                            borderRadius: '6px',
                            backgroundColor: 'transparent',
                            color: '#d97706',
                            fontSize: '12px',
                            fontWeight: 500,
                            cursor: 'pointer',
                            textAlign: 'left'
                          }}
                        >
                          Suspend Rule
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRulesList((prev) => prev.filter((r) => r.id !== selectedRule.id));
                            setIsDetailsOpen(false);
                            setIsMoreMenuOpen(false);
                          }}
                          style={{
                            width: '100%',
                            padding: '7px 10px',
                            border: 'none',
                            borderRadius: '6px',
                            backgroundColor: 'transparent',
                            color: '#dc2626',
                            fontSize: '12px',
                            fontWeight: 500,
                            cursor: 'pointer',
                            textAlign: 'left'
                          }}
                        >
                          Delete Rule
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom 3 Analytics Cards in a Row (Full Width, independent of Rule Details slide panel) */}
        <div className="tr-analytics-row">
          {/* Card 1: Rules by Type (Solid Pie) */}
          <div className="tr-card str-chart-card tr-chart-card">
            <div className="tr-chart-header">
              <BarChart2 size={13} color="#2563eb" />
              <h3>Rules by Type</h3>
            </div>
            <div className="tr-donut-container">
              <TrSolidPie data={rulesByTypePie} />

              <div className="tr-donut-legend-col">
                {rulesByTypePie.length === 0 ? (
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>No rules data</div>
                ) : (
                  rulesByTypePie.map((item, idx) => (
                    <div className="tr-legend-row" key={idx}>
                      <div className="tr-legend-label">
                        <span className="tr-legend-dot" style={{ backgroundColor: item.color }}></span>
                        <span title={item.label}>{item.label}</span>
                      </div>
                      <span className="tr-legend-val">{item.percent.toFixed(1)}% ({item.count})</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Card 2: Rule Status (Solid Pie) */}
          <div className="tr-card tr-chart-card">
            <div className="tr-chart-header">
              <BarChart2 size={13} color="#2563eb" />
              <h3>Rule Status</h3>
            </div>
            <div className="tr-donut-container">
              <TrSolidPie data={ruleStatusPie} />

              <div className="tr-donut-legend-col">
                {ruleStatusPie.length === 0 ? (
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>No status data</div>
                ) : (
                  ruleStatusPie.map((item, idx) => (
                    <div className="tr-legend-row" key={idx}>
                      <div className="tr-legend-label">
                        <span className="tr-legend-dot" style={{ backgroundColor: item.color }}></span>
                        <span>{item.label}</span>
                      </div>
                      <span className="tr-legend-val">{item.percent.toFixed(1)}% ({item.count})</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Card 3: Applicable Share Classes Bar Chart */}
          <div className="tr-card tr-chart-card">
            <div className="tr-chart-header">
              <BarChart2 size={13} color="#2563eb" />
              <h3>Applicable Share Classes</h3>
            </div>
            <div className="tr-bar-chart-wrapper">
              {shareClassesBarData.length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', color: '#94a3b8', fontSize: '12px' }}>
                  No share class rules data
                </div>
              ) : (
                (() => {
                  const maxCount = Math.max(1, ...shareClassesBarData.map((d) => d.count));
                  const plotLeft = 34;
                  const plotRight = 300;
                  const step = (plotRight - plotLeft) / Math.max(1, shareClassesBarData.length);
                  return (
                    <svg className="tr-bar-chart-svg" viewBox="0 0 320 120">
                      {[0, 0.25, 0.5, 0.75, 1].map((f, i) => {
                        const y = 90 - f * 72;
                        return (
                          <g key={i}>
                            <line x1="28" y1={y} x2="305" y2={y} stroke={i === 0 ? '#e2e8f0' : '#f1f5f9'} strokeDasharray={i === 0 ? undefined : '3 3'} />
                            <text x="22" y={y + 3} textAnchor="end" fontSize="7.5" fill="#94a3b8">
                              {Math.round(maxCount * f)}
                            </text>
                          </g>
                        );
                      })}
                      {shareClassesBarData.map((d, idx) => {
                        const x = plotLeft + step * idx + step / 2;
                        const barH = Math.max(4, (d.count / maxCount) * 72);
                        const y = 90 - barH;
                        return (
                          <g key={idx}>
                            <rect x={x - 12} y={y} width="24" height={barH} rx="2" fill="#60a5fa" />
                            <text x={x} y={y - 4} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#0f172a">
                              {d.count}
                            </text>
                            <text x={x} y="106" textAnchor="middle" fontSize="7.5" fill="#64748b">
                              {d.name.length > 10 ? `${d.name.slice(0, 9)}..` : d.name}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  );
                })()
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Trading Rule Modal */}
      {isAddRuleModalOpen && (
        <div className="tr-modal-backdrop" onClick={() => setIsAddRuleModalOpen(false)}>
          <div className="tr-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="tr-modal-header">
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
                    <line x1="4" y1="21" x2="4" y2="14" />
                    <line x1="4" y1="10" x2="4" y2="3" />
                    <line x1="12" y1="21" x2="12" y2="12" />
                    <line x1="12" y1="8" x2="12" y2="3" />
                    <line x1="20" y1="21" x2="20" y2="16" />
                    <line x1="20" y1="12" x2="20" y2="3" />
                    <line x1="1" y1="14" x2="7" y2="14" />
                    <line x1="9" y1="8" x2="15" y2="8" />
                    <line x1="17" y1="16" x2="23" y2="16" />
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>
                    {editingRuleId !== null ? 'Edit Trading Rule' : 'Add Trading Rule'}
                  </h3>
                  <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>
                    Configure trading windows, order limits, and compliance parameters
                  </p>
                </div>
              </div>
              <button 
                className="tr-modal-close" 
                type="button" 
                onClick={() => {
                  setEditingRuleId(null);
                  setIsAddRuleModalOpen(false);
                }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddRuleSubmit}>
              <div className="tr-modal-body">
                <div className="tr-form-group">
                  <label>Rule Name *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Trading Window (Quarterly)" 
                    value={newRuleName}
                    onChange={(e) => setNewRuleName(e.target.value)}
                  />
                </div>

                <div className="tr-form-row">
                  <div className="tr-form-group">
                    <label>Rule Type</label>
                    <select 
                      value={newRuleType}
                      onChange={(e) => setNewRuleType(e.target.value as any)}
                    >
                      <option value="Trading Window">Trading Window</option>
                      <option value="Price Limit">Price Limit</option>
                      <option value="Order Limit">Order Limit</option>
                      <option value="Eligibility Rule">Eligibility Rule</option>
                      <option value="Compliance Rule">Compliance Rule</option>
                      <option value="Approval Rule">Approval Rule</option>
                      <option value="Other Rule">Other Rule</option>
                    </select>
                  </div>

                  <div className="tr-form-group">
                    <label>Applicable Share Classes</label>
                    <select 
                      value={newShareClass}
                      onChange={(e) => setNewShareClass(e.target.value)}
                    >
                      <option value="All Classes">All Classes</option>
                      <option value="Equity Shares (ES)">Equity Shares (ES)</option>
                      <option value="Preference Shares (PS)">Preference Shares (PS)</option>
                      <option value="ESOP (ESOP)">ESOP (ESOP)</option>
                      <option value="Series A (A1)">Series A (A1)</option>
                      <option value="ES, PS">ES, PS</option>
                    </select>
                  </div>
                </div>

                <div className="tr-form-group">
                  <label>Parameters *</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Open: 1-25 of quarter" 
                    value={newParameters}
                    onChange={(e) => setNewParameters(e.target.value)}
                  />
                </div>

                <div className="tr-form-group">
                  <label>Effective From</label>
                  <input
                    type="date"
                    value={newEffectiveFrom}
                    onChange={(e) => setNewEffectiveFrom(e.target.value)}
                  />
                </div>

                <div className="tr-form-group">
                  <label>Description</label>
                  <textarea 
                    rows={3} 
                    placeholder="Detailed explanation of the rule..." 
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                  />
                </div>
              </div>

              <div className="tr-modal-footer">
                <button 
                  type="button" 
                  className="btn-secondary" 
                  onClick={() => setIsAddRuleModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingRuleId !== null ? 'Save Changes' : 'Create Rule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TradingRules;
