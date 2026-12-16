import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Plus, 
  ChevronDown, 
  Search, 
  MoreVertical, 
  X,
  ArrowUp,
  ArrowDown,
  Layers,
  BarChart2,
  PieChart as PieChartIcon,
  Edit2,
  Copy,
  Clock,
  Shield
} from 'lucide-react';
import Header from '../../components/Header';
import { adminSubsidiaryApi, adminParentApi } from '../adminApi';
import '../../adminstyle/subsidarystyle/ShareTransferRules.css';

interface TransferRuleItem {
  id: number;
  name: string;
  type: 'Approval Workflow' | 'Pre-emptive Right' | 'Restriction' | 'General Rule';
  typeBadge: 'workflow' | 'preemptive' | 'restriction' | 'general';
  shareClasses: string;
  conditions: string;
  approvalRequired: string;
  status: 'Active' | 'Inactive';
  description: string;
  effectiveFrom: string;
  createdBy: string;
  createdOn: string;
  lastUpdated: string;
}

const StrSolidPie: React.FC<{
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

const ShareTransferRules: React.FC = () => {
  const [selectedSubsidiary, setSelectedSubsidiary] = useState('Atirath Holdings');
  const [activeTab, setActiveTab] = useState<'All Rules' | 'Transfer Restrictions' | 'Approval Workflow' | 'Pre-emptive Rights' | 'Other Rules'>('All Rules');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRuleId, setSelectedRuleId] = useState<string | number>(1);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [activeDetailsTab, setActiveDetailsTab] = useState<'Details' | 'Conditions' | 'Approval Flow' | 'History'>('Details');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [isAddRuleModalOpen, setIsAddRuleModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All');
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
  const [newRuleType, setNewRuleType] = useState<'Approval Workflow' | 'Pre-emptive Right' | 'Restriction' | 'General Rule'>('Approval Workflow');
  const [newShareClass, setNewShareClass] = useState('Equity Shares (ES)');
  const [newCondition, setNewCondition] = useState('');
  const [newApproval, setNewApproval] = useState('Yes (Board)');
  const [newDescription, setNewDescription] = useState('');
  const [editingRuleId, setEditingRuleId] = useState<string | number | null>(null);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  const [rulesList, setRulesList] = useState<TransferRuleItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminSubsidiaryApi.getShareTransferRules(selectedSubsidiary).then((data: any) => {
      if (isMounted && data?.rules) {
        const mapped = data.rules.map((r: any, idx: number) => ({
          id: r.id || r.number || idx + 1,
          name: r.ruleName || r.name || '',
          type: r.ruleType || r.type || 'General Rule',
          typeBadge: ((r.ruleType || r.type || 'general').toLowerCase().replace(/[^a-z0-9]/g, '')) as any,
          shareClasses: r.applicableShareClasses || r.shareClasses || 'All Classes',
          conditions: r.conditions || '',
          approvalRequired: r.approvalRequired || 'No',
          status: r.status || 'Active',
          description: r.description || `${r.ruleName || r.name || 'Transfer rule'} defined for subsidiary.`,
          effectiveFrom: r.effectiveFrom || '01 Jan 2025',
          createdBy: r.createdBy || 'Compliance Head',
          createdOn: r.createdOn || '',
          lastUpdated: r.lastUpdated || ''
        }));
        setRulesList(mapped);
      }
    });
    return () => { isMounted = false; };
  }, [selectedSubsidiary]);

  // Tab Filtering
  const filteredRules = (rulesList || []).filter(rule => {
    if (statusFilter !== 'All' && (rule.status || 'Active') !== statusFilter) return false;

    // Tab match
    if (activeTab === 'Transfer Restrictions' && rule.type !== 'Restriction') return false;
    if (activeTab === 'Approval Workflow' && rule.type !== 'Approval Workflow') return false;
    if (activeTab === 'Pre-emptive Rights' && rule.type !== 'Pre-emptive Right') return false;
    if (activeTab === 'Other Rules' && rule.type !== 'General Rule') return false;

    // Search query match
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        (rule.name || '').toLowerCase().includes(q) ||
        (rule.type || '').toLowerCase().includes(q) ||
        (rule.shareClasses || '').toLowerCase().includes(q) ||
        (rule.conditions || '').toLowerCase().includes(q)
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
    const palette = ['#3b82f6', '#f87171', '#c084fc', '#10b981'];
    const total = rulesList.length;
    if (total === 0) return [];
    const grouped = new Map<string, number>();
    rulesList.forEach((r) => {
      const k = r.type || 'General Rule';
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

  const statusPieData = useMemo(() => {
    const total = rulesList.length;
    if (total === 0) return [];
    const activeCount = rulesList.filter((r) => (r.status || 'Active') === 'Active').length;
    const inactiveCount = total - activeCount;
    return [
      { label: 'Active', count: activeCount, percent: (activeCount / total) * 100, color: '#10b981' },
      { label: 'Inactive', count: inactiveCount, percent: (inactiveCount / total) * 100, color: '#ef4444' },
    ].filter((d) => d.count > 0);
  }, [rulesList]);

  const selectedRule = rulesList.find(r => r.id === selectedRuleId) || rulesList[0];

  const handleAddRuleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleName.trim()) return;

    let badgeType: 'workflow' | 'preemptive' | 'restriction' | 'general' = 'workflow';
    if (newRuleType === 'Pre-emptive Right') badgeType = 'preemptive';
    if (newRuleType === 'Restriction') badgeType = 'restriction';
    if (newRuleType === 'General Rule') badgeType = 'general';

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
                conditions: newCondition || 'Standard terms apply',
                approvalRequired: newApproval,
                description: newDescription || `${newRuleName} defined for subsidiary administration.`,
                lastUpdated: 'Just now'
              }
            : r
        )
      );
      setEditingRuleId(null);
      setIsAddRuleModalOpen(false);
    } else {
      const newRule: TransferRuleItem = {
        id: rulesList.length + 1,
        name: newRuleName,
        type: newRuleType,
        typeBadge: badgeType,
        shareClasses: newShareClass,
        conditions: newCondition || 'Standard terms apply',
        approvalRequired: newApproval,
        status: 'Active',
        description: newDescription || `${newRuleName} defined for subsidiary administration.`,
        effectiveFrom: 'Today',
        createdBy: 'Admin User',
        createdOn: 'Just now',
        lastUpdated: 'Just now'
      };

      setRulesList([...rulesList, newRule]);
      setSelectedRuleId(newRule.id);
      setIsDetailsOpen(true);
      setIsAddRuleModalOpen(false);
    }

    // Reset
    setNewRuleName('');
    setNewCondition('');
    setNewDescription('');
  };

  return (
    <div className="str-container">
      {/* Universal Top Header */}
      <Header 
        placeholder="Search companies, subsidiaries, trades, members, reports..." 
        userSubtitle="Subsidiary Administration" 
      />

      {/* Main Content Area */}
      <div className="str-content">
        {/* Title Row */}
        <div className="str-header-row">
          <div className="str-title-area">
            <h1>Share Transfer Rules</h1>
            <p>Define and manage rules for transfer of shares, approvals, restrictions and compliance checks.</p>
          </div>

          <div className="str-actions-area" ref={actionsRef}>
            <div style={{ position: 'relative' }}>
              <button
                className="str-select-btn"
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
                    zIndex: 50,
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
                        textAlign: 'left',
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
                className="str-status-pill"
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
                    : {}),
                }}
              >
                <span
                  className="str-dot-green"
                  style={{
                    backgroundColor:
                      statusFilter === 'Inactive' ? '#dc2626' : statusFilter === 'All' ? '#2563eb' : undefined,
                  }}
                ></span>
                <span>{statusFilter === 'All' ? 'All Status' : statusFilter}</span>
                <ChevronDown
                  size={12}
                  color={statusFilter === 'Inactive' ? '#dc2626' : statusFilter === 'All' ? '#475569' : '#15803d'}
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
                    zIndex: 50,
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
                        textAlign: 'left',
                      }}
                    >
                      <span
                        style={{
                          width: '7px',
                          height: '7px',
                          borderRadius: '50%',
                          backgroundColor: opt === 'Active' ? '#22c55e' : opt === 'Inactive' ? '#ef4444' : '#3b82f6',
                        }}
                      />
                      <span>{opt === 'All' ? 'All Status' : opt}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button 
              className="btn-add-rule" 
              type="button"
              onClick={() => setIsAddRuleModalOpen(true)}
            >
              <Shield size={14} strokeWidth={2.5} />
              <span>Add Rule</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Cards in a Row */}
        <div className="str-kpi-row">
          {/* Card 1: Total Rules */}
          <div className="str-kpi-card card-blue">
            <div className="str-kpi-icon-box blue">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <rect x="4.5" y="6.5" width="15" height="15" rx="3" fill="#2563eb" />
                <path d="M8 3.5h5a2 2 0 0 1 2 2V7H6v-1.5a2 2 0 0 1 2-2z" fill="#1d4ed8" />
                <circle cx="17.5" cy="5.5" r="2.2" fill="#2563eb" />
                <path d="M8.5 14.5l2.2 2.2 4.8-5" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="str-kpi-info">
              <span className="str-kpi-title">Total Rules</span>
              <span className="str-kpi-value">{rulesList.length}</span>
              <div className="str-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 2: Applicable Share Classes */}
          <div className="str-kpi-card card-purple">
            <div className="str-kpi-icon-box purple">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#7c3aed">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                <path d="M19.5 11c1.38 0 2.5-1.12 2.5-2.5S20.88 6 19.5 6s-2.5 1.12-2.5 2.5 1.12 2.5 2.5 2.5zm0 1.5c-1.25 0-2.45.31-3.5.85 1.19.89 2 2.21 2 3.65v2h5v-2c0-1.87-3.33-2.85-5.5-2.85z" />
                <path d="M4.5 11c1.38 0 2.5-1.12 2.5-2.5S5.88 6 4.5 6 2 7.12 2 8.5 3.12 11 4.5 11zm0 1.5C2.33 12.5 0 13.48 0 15.35v2h5v-2c0-1.44.81-2.76 2-3.65-1.05-.54-2.25-.85-3.5-.85z" />
              </svg>
            </div>
            <div className="str-kpi-info">
              <span className="str-kpi-title">Applicable Share Classes</span>
              <span className="str-kpi-value">{new Set(rulesList.map(r => r.shareClasses).filter(Boolean)).size}</span>
              <div className="str-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 3: Restricted Transfers */}
          <div className="str-kpi-card card-rose">
            <div className="str-kpi-icon-box rose">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M4.47 21h15.06c1.54 0 2.5-1.67 1.73-3L13.73 4.99c-.77-1.33-2.69-1.33-3.46 0L2.74 18c-.77 1.33.19 3 1.73 3z" fill="#ef4444" />
                <path d="M12 9v5" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="12" cy="17" r="1.1" fill="#ffffff" />
              </svg>
            </div>
            <div className="str-kpi-info">
              <span className="str-kpi-title">Restricted Transfers</span>
              <span className="str-kpi-value">{rulesList.filter(r => r.type === 'Restriction').length}</span>
              <div className="str-kpi-trend negative">
                <ArrowDown size={11} strokeWidth={2.8} />
                <span>0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 4: Auto Approved Transfers */}
          <div className="str-kpi-card card-blue">
            <div className="str-kpi-icon-box blue">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" fill="#2563eb" />
                <path d="M8 12.3l2.8 2.8 5.4-5.6" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="str-kpi-info">
              <span className="str-kpi-title">Auto Approved Transfers</span>
              <span className="str-kpi-value">{rulesList.filter(r => (r.approvalRequired || '').toLowerCase() === 'no').length}</span>
              <div className="str-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Dashboard Layout: Left Column (Table + 3 Analytics Cards) vs Right Column (Rule Details Full Height) */}
        <div className={`str-main-layout ${!isDetailsOpen ? 'details-closed' : ''}`}>
          {/* ================= LEFT COLUMN ================= */}
          <div className="str-left-column">
            {/* Rules Table Card */}
            <div className="str-card str-table-card">
              {/* Header with Tabs and Search */}
              <div className="str-card-header">
                <div className="str-tabs-nav">
                  {(['All Rules', 'Transfer Restrictions', 'Approval Workflow', 'Pre-emptive Rights', 'Other Rules'] as const).map(tab => {
                    let count = 0;
                    if (tab === 'All Rules') count = rulesList.length;
                    if (tab === 'Transfer Restrictions') count = rulesList.filter(r => r.type === 'Restriction').length;
                    if (tab === 'Approval Workflow') count = rulesList.filter(r => r.type === 'Approval Workflow').length;
                    if (tab === 'Pre-emptive Rights') count = rulesList.filter(r => r.type === 'Pre-emptive Right').length;
                    if (tab === 'Other Rules') count = rulesList.filter(r => r.type === 'General Rule').length;

                    return (
                      <button
                        key={tab}
                        type="button"
                        className={`str-tab-item ${activeTab === tab ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab)}
                      >
                        {tab} ({count})
                      </button>
                    );
                  })}
                </div>

                <div className="str-table-controls">
                  <div className="str-search-box">
                    <Search size={14} color="#94a3b8" />
                    <input 
                      type="text" 
                      placeholder="Search by rule name, share class..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Data Table */}
              <div className="str-table-wrapper">
                <table className="str-data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '20%' }}>Rule Name</th>
                      <th style={{ width: '11%' }}>Rule Type</th>
                      <th style={{ width: '14%' }}>Applicable Share Classes</th>
                      <th style={{ width: '24%' }}>Conditions</th>
                      <th style={{ width: '12%' }}>Approval Required</th>
                      <th style={{ width: '10%' }}>Status</th>
                      <th style={{ width: '44px', textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRules.length === 0 ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                          No transfer rules found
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
                            <td className="str-rule-name-cell">{rule.name}</td>
                            <td>
                              <span className={`str-badge-type ${rule.typeBadge}`}>
                                {rule.type}
                              </span>
                            </td>
                            <td>{rule.shareClasses}</td>
                            <td style={{ color: '#475569' }}>{rule.conditions}</td>
                            <td style={{ fontWeight: 500 }}>{rule.approvalRequired}</td>
                            <td>
                              <span className={`str-badge-status ${(rule.status || "Active").toLowerCase()}`}>
                                {rule.status}
                              </span>
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <button className="str-action-btn" type="button" title="Actions">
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
              <div className="str-table-footer">
                <span>
                  Showing {filteredRules.length === 0 ? 0 : startIdx + 1} to{' '}
                  {Math.min(startIdx + pageSize, filteredRules.length)} of {filteredRules.length} rules
                </span>
                <div className="str-pagination-group">
                  <div className="str-pagination-controls">
                    <button 
                      className="str-page-btn" 
                      type="button" 
                      disabled={safeCurrentPage === 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    >
                      &lt;
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        className={`str-page-btn ${safeCurrentPage === page ? 'active' : ''}`}
                        type="button"
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </button>
                    ))}
                    <button 
                      className="str-page-btn" 
                      type="button" 
                      disabled={safeCurrentPage === totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    >
                      &gt;
                    </button>
                  </div>
                  <select
                    className="str-page-size-select"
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
            <div className="str-right-column">
              <div className="str-card str-details-card">
                <div className="str-details-body">
                  <div className="str-details-header">
                    <h3>Rule Details</h3>
                    <button 
                      className="str-close-btn" 
                      type="button"
                      onClick={() => setIsDetailsOpen(false)}
                      title="Close Details Panel"
                    >
                      <X size={15} />
                    </button>
                  </div>

                  {/* Banner */}
                  <div className="str-rule-banner">
                    <div className="str-banner-icon">
                      <Layers size={18} color="#2563eb" />
                    </div>
                    <div className="str-banner-info">
                      <div className="str-banner-title-row">
                        <span className="str-banner-title">{selectedRule.name}</span>
                        <span
                          className="str-pill-active"
                          style={
                            selectedRule.status === 'Inactive'
                              ? { backgroundColor: '#fee2e2', color: '#dc2626', borderColor: '#fecaca' }
                              : undefined
                          }
                        >
                          <span
                            className="str-dot-green"
                            style={selectedRule.status === 'Inactive' ? { backgroundColor: '#ef4444' } : undefined}
                          ></span>
                          <span>{selectedRule.status}</span>
                        </span>
                      </div>
                      <div className="str-banner-sub-row">
                        <span className={`str-badge-type ${selectedRule.typeBadge}`}>
                          {selectedRule.type}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Sub-tabs */}
                  <div className="str-subtabs-nav">
                    {(['Details', 'Conditions', 'Approval Flow', 'History'] as const).map(tab => (
                      <button
                        key={tab}
                        type="button"
                        className={`str-subtab-item ${activeDetailsTab === tab ? 'active' : ''}`}
                        onClick={() => setActiveDetailsTab(tab)}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  {/* Filtered Sub-Tab Content */}
                  {activeDetailsTab === 'Details' && (
                    <div className="str-details-list">
                      <div className="str-details-row">
                        <span className="str-details-label">Rule Name</span>
                        <span className="str-details-val">{selectedRule.name}</span>
                      </div>
                      <div className="str-details-row">
                        <span className="str-details-label">Rule Type</span>
                        <span className="str-details-val">{selectedRule.type}</span>
                      </div>
                      <div className="str-details-row">
                        <span className="str-details-label">Applicable Share Classes</span>
                        <span className="str-details-val">{selectedRule.shareClasses}</span>
                      </div>
                      <div className="str-details-row">
                        <span className="str-details-label">Description</span>
                        <span className="str-details-val">{selectedRule.description}</span>
                      </div>
                      <div className="str-details-row">
                        <span className="str-details-label">Conditions</span>
                        <span className="str-details-val">{selectedRule.conditions}</span>
                      </div>
                      <div className="str-details-row">
                        <span className="str-details-label">Approval Required</span>
                        <span className="str-details-val">{selectedRule.approvalRequired}</span>
                      </div>
                      <div className="str-details-row">
                        <span className="str-details-label">Status</span>
                        <span className="str-details-val">
                          <span
                            className="str-pill-active"
                            style={
                              selectedRule.status === 'Inactive'
                                ? { backgroundColor: '#fee2e2', color: '#dc2626', borderColor: '#fecaca' }
                                : undefined
                            }
                          >
                            <span
                              className="str-dot-green"
                              style={selectedRule.status === 'Inactive' ? { backgroundColor: '#ef4444' } : undefined}
                            ></span>
                            <span>{selectedRule.status}</span>
                          </span>
                        </span>
                      </div>
                    </div>
                  )}

                  {activeDetailsTab === 'Conditions' && (
                    <div className="str-details-list">
                      <div className="str-details-row">
                        <span className="str-details-label">Conditions</span>
                        <span className="str-details-val">{selectedRule.conditions || 'Standard transfer conditions apply.'}</span>
                      </div>
                      <div className="str-details-row">
                        <span className="str-details-label">Applicable Share Classes</span>
                        <span className="str-details-val">{selectedRule.shareClasses}</span>
                      </div>
                      <div className="str-details-row">
                        <span className="str-details-label">Rule Type</span>
                        <span className="str-details-val">{selectedRule.type}</span>
                      </div>
                    </div>
                  )}

                  {activeDetailsTab === 'Approval Flow' && (
                    <div className="str-details-list">
                      <div className="str-details-row">
                        <span className="str-details-label">Approval Required</span>
                        <span className="str-details-val">{selectedRule.approvalRequired}</span>
                      </div>
                      <div className="str-details-row">
                        <span className="str-details-label">Approving Authority</span>
                        <span className="str-details-val">
                          {(selectedRule.approvalRequired || '').toLowerCase() === 'no' ? 'Auto Approved' : 'Board / Compliance Head'}
                        </span>
                      </div>
                      <div className="str-details-row">
                        <span className="str-details-label">Status</span>
                        <span className="str-details-val">{selectedRule.status}</span>
                      </div>
                    </div>
                  )}

                  {activeDetailsTab === 'History' && (
                    <div className="str-details-list">
                      <div className="str-details-row">
                        <span className="str-details-label">Effective From</span>
                        <span className="str-details-val">{selectedRule.effectiveFrom || '-'}</span>
                      </div>
                      <div className="str-details-row">
                        <span className="str-details-label">Created By</span>
                        <span className="str-details-val">{selectedRule.createdBy || 'Compliance Head'}</span>
                      </div>
                      <div className="str-details-row">
                        <span className="str-details-label">Created On</span>
                        <span className="str-details-val">{selectedRule.createdOn || selectedRule.effectiveFrom || '-'}</span>
                      </div>
                      <div className="str-details-row">
                        <span className="str-details-label">Last Updated</span>
                        <span className="str-details-val">{selectedRule.lastUpdated || 'Today'}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Buttons */}
                <div className="str-details-actions" style={{ position: 'relative' }}>
                  <button
                    className="btn-edit-rule"
                    type="button"
                    onClick={() => {
                      setEditingRuleId(selectedRule.id);
                      setNewRuleName(selectedRule.name || '');
                      setNewRuleType(selectedRule.type || 'Approval Workflow');
                      setNewShareClass(selectedRule.shareClasses || 'Equity Shares (ES)');
                      setNewCondition(selectedRule.conditions || '');
                      setNewApproval(selectedRule.approvalRequired || 'Yes (Board)');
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
                      setNewRuleType(selectedRule.type || 'Approval Workflow');
                      setNewShareClass(selectedRule.shareClasses || 'Equity Shares (ES)');
                      setNewCondition(selectedRule.conditions || '');
                      setNewApproval(selectedRule.approvalRequired || 'Yes (Board)');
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
        <div className="str-analytics-row">
          {/* Card 1: Rules by Type (Solid Pie) */}
          <div className="str-card str-chart-card">
            <div className="str-chart-header">
              <BarChart2 size={13} color="#2563eb" />
              <h3>Rules by Type</h3>
            </div>
            <div className="str-donut-container">
              <StrSolidPie data={rulesByTypePie} />

              <div className="str-donut-legend-col">
                {rulesByTypePie.length === 0 ? (
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>No rules data</div>
                ) : (
                  rulesByTypePie.map((item, idx) => (
                    <div className="str-legend-row" key={idx}>
                      <div className="str-legend-label">
                        <span className="str-legend-dot" style={{ backgroundColor: item.color }}></span>
                        <span title={item.label}>{item.label}</span>
                      </div>
                      <span className="str-legend-val">{item.percent.toFixed(1)}% ({item.count})</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Card 2: Applicable Share Classes Bar Chart */}
          <div className="str-card str-chart-card">
            <div className="str-chart-header">
              <BarChart2 size={13} color="#2563eb" />
              <h3>Applicable Share Classes</h3>
            </div>
            <div className="str-bar-chart-wrapper">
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
                    <svg className="str-bar-chart-svg" viewBox="0 0 320 120">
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

          {/* Card 3: Rule Status Distribution (Solid Pie) */}
          <div className="str-card str-chart-card">
            <div className="str-chart-header">
              <BarChart2 size={13} color="#2563eb" />
              <h3>Transfer Approval Status (YTD)</h3>
            </div>
            <div className="str-donut-container">
              <StrSolidPie data={statusPieData} />

              <div className="str-donut-legend-col">
                {statusPieData.length === 0 ? (
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>No status data</div>
                ) : (
                  statusPieData.map((item, idx) => (
                    <div className="str-legend-row" key={idx}>
                      <div className="str-legend-label">
                        <span className="str-legend-dot" style={{ backgroundColor: item.color }}></span>
                        <span>{item.label}</span>
                      </div>
                      <span className="str-legend-val">{item.count} ({item.percent.toFixed(1)}%)</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Rule Modal */}
      {isAddRuleModalOpen && (
        <div className="str-modal-backdrop" onClick={() => setIsAddRuleModalOpen(false)}>
          <div className="str-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="str-modal-header">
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
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>
                    {editingRuleId !== null ? 'Edit Share Transfer Rule' : 'Add Share Transfer Rule'}
                  </h3>
                  <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>
                    Define governance, lock-in, and approval rules for share transfers
                  </p>
                </div>
              </div>
              <button 
                className="str-modal-close" 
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
              <div className="str-modal-body">
                <div className="str-form-group">
                  <label>Rule Name *</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Board Approval for ES Transfer" 
                    value={newRuleName}
                    onChange={(e) => setNewRuleName(e.target.value)}
                    required
                  />
                </div>

                <div className="str-form-group">
                  <label>Rule Type *</label>
                  <select 
                    value={newRuleType}
                    onChange={(e) => setNewRuleType(e.target.value as any)}
                  >
                    <option value="Approval Workflow">Approval Workflow</option>
                    <option value="Pre-emptive Right">Pre-emptive Right</option>
                    <option value="Restriction">Restriction</option>
                    <option value="General Rule">General Rule</option>
                  </select>
                </div>

                <div className="str-form-group">
                  <label>Applicable Share Class *</label>
                  <select 
                    value={newShareClass}
                    onChange={(e) => setNewShareClass(e.target.value)}
                  >
                    <option value="Equity Shares (ES)">Equity Shares (ES)</option>
                    <option value="Preference Shares (PS)">Preference Shares (PS)</option>
                    <option value="ESOP (ESOP)">ESOP (ESOP)</option>
                    <option value="Series A Preference (A1)">Series A Preference (A1)</option>
                    <option value="All Classes">All Classes</option>
                  </select>
                </div>

                <div className="str-form-group">
                  <label>Conditions *</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Transfer to external party" 
                    value={newCondition}
                    onChange={(e) => setNewCondition(e.target.value)}
                    required
                  />
                </div>

                <div className="str-form-group">
                  <label>Approval Required *</label>
                  <select 
                    value={newApproval}
                    onChange={(e) => setNewApproval(e.target.value)}
                  >
                    <option value="Yes (Board)">Yes (Board)</option>
                    <option value="Yes (HR + Board)">Yes (HR + Board)</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                    <option value="N/A">N/A</option>
                  </select>
                </div>

                <div className="str-form-group">
                  <label>Description</label>
                  <textarea 
                    rows={3}
                    placeholder="Provide details about compliance, governance, and conditions..."
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                  />
                </div>
              </div>

              <div className="str-modal-footer">
                <button 
                  type="button" 
                  className="btn-dup-rule" 
                  onClick={() => setIsAddRuleModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-add-rule">
                  {editingRuleId !== null ? 'Save Changes' : 'Save Rule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShareTransferRules;
