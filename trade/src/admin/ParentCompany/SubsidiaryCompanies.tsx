import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  CheckCircle,
  PauseCircle,
  XCircle,
  Users,
  Search,
  Download,
  Eye,
  Plus,
  ChevronDown,
  X
} from 'lucide-react';
import Header from '../../components/Header';
import { adminParentApi } from '../adminApi';
import '../../adminstyle/parentcompanystyle/SubsidiaryCompanies.css';

const SubsidiaryCompanies = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [sectorFilter, setSectorFilter] = useState('All Sectors');
  const [subsidiariesList, setSubsidiariesList] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [selectedSectorCompany, setSelectedSectorCompany] = useState('All');
  const [sectorCompanyDropdownOpen, setSectorCompanyDropdownOpen] = useState(false);
  const [sectorCompanySearch, setSectorCompanySearch] = useState('');
  const [hoveredSector, setHoveredSector] = useState<{ name: string; count: number; pct: string; color: string } | null>(null);
  const sectorCompanyDropdownRef = useRef<HTMLDivElement>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [addForm, setAddForm] = useState({
    companyName: '',
    sector: '',
    subIndustry: '',
    incorporationDate: '',
    cin: '',
    headquarters: '',
    status: 'Active',
    totalMembers: '0',
    totalTradeValue: '₹ 0 Cr'
  });

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (sectorCompanyDropdownRef.current && !sectorCompanyDropdownRef.current.contains(e.target as Node)) {
        setSectorCompanyDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getSubsidiaries(searchTerm).then((data: any) => {
      if (isMounted) {
        if (data?.subsidiaries && data.subsidiaries.length > 0) {
          const mapped = data.subsidiaries.map((s: any) => {
            const companyName = s.companyName || s.name || '';
            const acronym = s.initials || s.acronym || (companyName.split(' ').filter(Boolean).slice(0, 2).map((w: string) => w[0]?.toUpperCase() || '').join('') || 'CO');
            return {
              id: s.id || s.number,
              acronym,
              name: companyName,
              desc: s.subIndustry || s.desc || '',
              sector: s.sector || '',
              date: s.incorporationDate || s.date || '',
              cin: s.cin || '',
              hq: s.headquarters || s.hq || '',
              status: s.status || 'Active',
              members: typeof s.members === 'object' && s.members !== null ? (s.members.totalMembers ?? 0) : (s.totalMembers ?? s.members ?? 0),
              value: s.totalTradeValue || s.value || '₹ 0 Cr',
              color: s.color || '#eff6ff',
              textColor: s.textColor || '#3b82f6'
            };
          });
          setSubsidiariesList(mapped);
        } else {
          setSubsidiariesList([]);
        }
      }
    }).catch(() => {
      if (isMounted) setSubsidiariesList([]);
    });
    return () => { isMounted = false; };
  }, [searchTerm]);

  const sectorSourceList = selectedSectorCompany === 'All'
    ? subsidiariesList
    : subsidiariesList.filter(s => s.name === selectedSectorCompany);

  const sectorCounts: { [key: string]: number } = {};
  sectorSourceList.forEach(s => {
    const sec = s.sector || 'Other';
    sectorCounts[sec] = (sectorCounts[sec] || 0) + 1;
  });
  const sectorList = Object.entries(sectorCounts).map(([name, count]) => ({
    name,
    count,
    pct: sectorSourceList.length > 0 ? (count / sectorSourceList.length) * 100 : 0
  }));

  const filteredSubsidiaries = subsidiariesList.filter(sub => {
    const q = (searchTerm || '').toLowerCase();
    const name = (sub.name || '').toLowerCase();
    const sector = (sub.sector || '').toLowerCase();
    const cin = (sub.cin || '').toLowerCase();
    const matchesSearch = name.includes(q) || sector.includes(q) || cin.includes(q);
    const matchesStatus = statusFilter === 'All Status' || sub.status === statusFilter;
    const matchesSector = sectorFilter === 'All Sectors' || sub.sector === sectorFilter;
    return matchesSearch && matchesStatus && matchesSector;
  });

  const handleExport = () => {
    const headers = ['Company Name', 'Sector', 'Incorporation Date', 'CIN', 'Headquarters', 'Status', 'Total Members', 'Total Trade Value'];
    const csvContent = [
      headers.join(','),
      ...filteredSubsidiaries.map(sub =>
        `"${sub.name}","${sub.sector}","${sub.date}","${sub.cin}","${sub.hq}","${sub.status}",${sub.members},"${sub.value}"`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'subsidiaries_export.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="subsidiary-container" style={{ padding: 0 }}>
      <Header />
      <div className="subsidiary-content-wrap">
        <div className="subsidiary-header">
          <div className="header-content">
            <div>
              <h1>Subsidiary Companies</h1>
              <p>Manage and monitor all subsidiary companies under the group.</p>
            </div>
            <button className="add-subsidiary-btn" onClick={() => { setFormError(''); setShowAddModal(true); }}>
              <Building2 size={16} /> Add Subsidiary
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="sub-kpi-grid">
          <div className="sub-kpi-card blue-card">
            <div className="sub-kpi-icon blue"><Building2 size={24} /></div>
            <div className="sub-kpi-details">
              <h3>Total Subsidiaries</h3>
              <div className="sub-kpi-value">{subsidiariesList.length}</div>
              <span className="sub-kpi-subtext">Active companies</span>
            </div>
          </div>
          <div className="sub-kpi-card green-card">
            <div className="sub-kpi-icon green"><CheckCircle size={24} /></div>
            <div className="sub-kpi-details">
              <h3>Active</h3>
              <div className="sub-kpi-value">{subsidiariesList.filter(s => s.status === 'Active').length}</div>
              <span className="sub-kpi-subtext">Currently operational</span>
            </div>
          </div>
          <div className="sub-kpi-card orange-card">
            <div className="sub-kpi-icon orange"><PauseCircle size={24} /></div>
            <div className="sub-kpi-details">
              <h3>Under Setup</h3>
              <div className="sub-kpi-value">{subsidiariesList.filter(s => s.status === 'Under Setup').length}</div>
              <span className="sub-kpi-subtext">Incorporation / Setup</span>
            </div>
          </div>
          <div className="sub-kpi-card red-card">
            <div className="sub-kpi-icon red"><XCircle size={24} /></div>
            <div className="sub-kpi-details">
              <h3>Inactive</h3>
              <div className="sub-kpi-value">{subsidiariesList.filter(s => s.status === 'Inactive').length}</div>
              <span className="sub-kpi-subtext">Not operational</span>
            </div>
          </div>
          <div className="sub-kpi-card purple-card">
            <div className="sub-kpi-icon purple"><Users size={24} /></div>
            <div className="sub-kpi-details">
              <h3>Total Employees</h3>
              <div className="sub-kpi-value">{subsidiariesList.reduce((acc, s) => acc + (Number(s.members) || 0), 0)}</div>
              <span className="sub-kpi-subtext">Across all subsidiaries</span>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="sub-main-card">
          <div className="sub-card-header">
            <div className="sub-card-title">
              <div className="sub-icon-box"><Building2 size={16} /></div>
              <div>
                <h2>Subsidiary Companies</h2>
                <p>View, manage and monitor all subsidiary companies.</p>
              </div>
            </div>
            <div className="sub-filters">
              <div className="search-box">
                <Search size={16} color="#94a3b8" />
                <input
                  type="text"
                  placeholder="Search subsidiaries..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select
                className="filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All Status">All Status</option>
                <option value="Active">Active</option>
                <option value="Under Setup">Under Setup</option>
                <option value="Inactive">Inactive</option>
              </select>
              <select
                className="filter-select"
                value={sectorFilter}
                onChange={(e) => setSectorFilter(e.target.value)}
              >
                <option value="All Sectors">All Sectors</option>
                {Array.from(new Set(subsidiariesList.map((s: any) => s.sector).filter(Boolean))).map((sec: any) => (
                  <option key={sec} value={sec}>{sec}</option>
                ))}
              </select>
              <button className="export-btn" onClick={handleExport}>
                <Download size={16} /> Export
              </button>
            </div>
          </div>

          <div className="sub-table-container">
            <table>
              <thead>
                <tr>
                  <th>Company Name</th>
                  <th>Sector</th>
                  <th>Incorporation Date</th>
                  <th>CIN</th>
                  <th>Headquarters</th>
                  <th>Status</th>
                  <th>Total Members</th>
                  <th>Total Trade Value</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubsidiaries.length > 0 ? filteredSubsidiaries.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((sub, index) => (
                  <tr
                    key={sub.id}
                    onClick={() => navigate(`/subsidiaries/${sub.id}`)}
                    style={{ cursor: 'pointer' }}
                    title={`Click to view details for ${sub.name}`}
                  >
                    <td>
                      <div className="company-name-cell">
                        <div className="company-avatar" style={{ backgroundColor: sub.color, color: sub.textColor }}>
                          {sub.acronym}
                        </div>
                        <span className="company-title">{sub.name}</span>
                      </div>
                    </td>
                    <td>{sub.sector}</td>
                    <td>{sub.date}</td>
                    <td>{sub.cin}</td>
                    <td>{sub.hq}</td>
                    <td>
                      <span className={`status-badge ${sub.status === 'Active' ? 'active' : 'under-setup'}`}>
                        <span className="status-dot"></span>
                        {sub.status}
                      </span>
                    </td>
                    <td>{sub.members}</td>
                    <td>{sub.value}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="action-btn"
                          title="View Details"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/subsidiaries/${sub.id}`);
                          }}
                        >
                          <Eye size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={10} style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>
                      No subsidiaries found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="pagination-info">
            <span>
              Showing {filteredSubsidiaries.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredSubsidiaries.length)} of {filteredSubsidiaries.length} companies
            </span>
            <div className="pagination-controls">
              <button
                className={`page-btn ${currentPage <= 1 ? 'disabled' : ''}`}
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              >
                &lt;
              </button>
              {Array.from({ length: Math.max(1, Math.ceil(filteredSubsidiaries.length / itemsPerPage)) }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  className={`page-btn ${currentPage === page ? 'active' : ''}`}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ))}
              <button
                className={`page-btn ${currentPage >= Math.ceil(filteredSubsidiaries.length / itemsPerPage) ? 'disabled' : ''}`}
                disabled={currentPage >= Math.ceil(filteredSubsidiaries.length / itemsPerPage)}
                onClick={() => setCurrentPage(p => Math.min(Math.ceil(filteredSubsidiaries.length / itemsPerPage), p + 1))}
              >
                &gt;
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Widgets Row */}
        <div className="bottom-widgets">
          <div className="widget-card">
            <div className="widget-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <div className="widget-title">
                <div className="widget-icon-box"><Users size={16} /></div>
                <div>
                  <h3>Subsidiary Sector Distribution</h3>
                  <p>Based on active subsidiaries</p>
                </div>
              </div>
            </div>
            <div className="widget-content">
              {subsidiariesList.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 16px', color: '#64748b', fontSize: '13px' }}>
                  No sector distribution data available
                </div>
              ) : (
                (() => {
                  const palette = [
                    '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899',
                    '#06b6d4', '#f97316', '#14b8a6', '#6366f1', '#84cc16',
                    '#e11d48', '#0ea5e9', '#a855f7', '#22c55e', '#eab308'
                  ];
                  const sortedSectors = [...sectorList].sort((a, b) => b.count - a.count);
                  const totalCount = sortedSectors.reduce((s, item) => s + item.count, 0) || 1;
                  const cx = 90;
                  const cy = 90;
                  const radius = 82;
                  let currentAngle = -Math.PI / 2;

                  const slices = sortedSectors.map((sec, idx) => {
                    const pctNum = (sec.count / totalCount) * 100;
                    const sliceAngle = (sec.count / totalCount) * 2 * Math.PI;
                    const startAngle = currentAngle;
                    const endAngle = currentAngle + sliceAngle;
                    const midAngle = startAngle + sliceAngle / 2;
                    currentAngle = endAngle;

                    const x1 = cx + radius * Math.cos(startAngle);
                    const y1 = cy + radius * Math.sin(startAngle);
                    const x2 = cx + radius * Math.cos(endAngle);
                    const y2 = cy + radius * Math.sin(endAngle);
                    const largeArc = sliceAngle > Math.PI ? 1 : 0;

                    const pathData = sliceAngle >= 2 * Math.PI - 0.001
                      ? `M ${cx} ${cy - radius} A ${radius} ${radius} 0 1 1 ${cx - 0.01} ${cy - radius} Z`
                      : `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;

                    const labelRadius = radius * 0.62;
                    return {
                      name: sec.name,
                      count: sec.count,
                      pct: pctNum.toFixed(1),
                      pctNum,
                      color: palette[idx % palette.length],
                      pathData,
                      sliceAngle,
                      labelX: cx + labelRadius * Math.cos(midAngle),
                      labelY: cy + labelRadius * Math.sin(midAngle),
                      popX: 5 * Math.cos(midAngle),
                      popY: 5 * Math.sin(midAngle),
                    };
                  });

                  const top3 = slices.slice(0, 3);
                  const othersPct = slices.slice(3).reduce((s, c) => s + c.pctNum, 0);

                  return (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '16px', flexWrap: 'wrap' }}>
                      {/* Solid Pie Chart */}
                      <div style={{ position: 'relative', width: '185px', height: '185px', flexShrink: 0, margin: '0 auto' }}>
                        {hoveredSector && (
                          <div
                            style={{
                              position: 'absolute',
                              top: '-36px',
                              left: '50%',
                              transform: 'translateX(-50%)',
                              backgroundColor: '#0f172a',
                              color: '#ffffff',
                              padding: '5px 10px',
                              borderRadius: '6px',
                              fontSize: '11px',
                              fontWeight: 500,
                              whiteSpace: 'nowrap',
                              zIndex: 20,
                              pointerEvents: 'none',
                              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.18)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                            }}
                          >
                            <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: hoveredSector.color, flexShrink: 0 }} />
                            <span>{hoveredSector.name}</span>
                            <span style={{ color: '#93c5fd', fontWeight: 600 }}>({hoveredSector.count} • {hoveredSector.pct}%)</span>
                            <span
                              style={{
                                position: 'absolute',
                                bottom: '-5px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                width: 0,
                                height: 0,
                                borderLeft: '5px solid transparent',
                                borderRight: '5px solid transparent',
                                borderTop: '5px solid #0f172a',
                              }}
                            />
                          </div>
                        )}
                        <svg width="185" height="185" viewBox="0 0 180 180" style={{ overflow: 'visible' }}>
                          {slices.map((slice) => {
                            const isHovered = hoveredSector?.name === slice.name;
                            const isDimmed = hoveredSector !== null && !isHovered;
                            return (
                              <g
                                key={slice.name}
                                style={{
                                  cursor: 'pointer',
                                  transition: 'transform 0.18s ease, opacity 0.18s ease',
                                  transform: isHovered ? `translate(${slice.popX.toFixed(1)}px, ${slice.popY.toFixed(1)}px)` : 'translate(0px, 0px)',
                                }}
                                opacity={isDimmed ? 0.55 : 1}
                                onMouseEnter={() => setHoveredSector({ name: slice.name, count: slice.count, pct: slice.pct, color: slice.color })}
                                onMouseLeave={() => setHoveredSector(null)}
                              >
                                <path d={slice.pathData} fill={slice.color} stroke="#ffffff" strokeWidth="1.2" />
                                {slice.sliceAngle > 0.38 && (
                                  <text
                                    x={slice.labelX}
                                    y={slice.labelY}
                                    fill="#ffffff"
                                    fontSize="9"
                                    fontWeight="600"
                                    textAnchor="middle"
                                    dominantBaseline="central"
                                    style={{ pointerEvents: 'none' }}
                                  >
                                    {slice.pct}%
                                  </text>
                                )}

                              </g>
                            );
                          })}
                        </svg>
                      </div>

                      {/* Side Legend: Top 3 Sectors + Others */}
                      <div style={{ flex: 1, minWidth: '155px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {top3.map((item) => {
                          const isHovered = hoveredSector?.name === item.name;
                          return (
                            <div
                              key={item.name}
                              onMouseEnter={() => setHoveredSector({ name: item.name, count: item.count, pct: item.pct, color: item.color })}
                              onMouseLeave={() => setHoveredSector(null)}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '8px',
                                padding: '5px 8px',
                                borderRadius: '6px',
                                backgroundColor: isHovered ? '#f1f5f9' : 'transparent',
                                cursor: 'pointer',
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', minWidth: 0 }}>
                                <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: item.color, flexShrink: 0 }} />
                                <span
                                  title={item.name}
                                  style={{
                                    fontSize: '12px',
                                    fontWeight: isHovered ? 600 : 500,
                                    color: '#1e293b',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                  }}
                                >
                                  {item.name}
                                </span>
                              </div>
                              <span style={{ fontSize: '12px', fontWeight: 600, color: '#0f172a', flexShrink: 0 }}>
                                {item.pct}%
                              </span>
                            </div>
                          );
                        })}
                        {slices.length > 3 && (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '8px',
                              padding: '5px 8px',
                              borderTop: '1px solid #f1f5f9',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                              <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#94a3b8', flexShrink: 0 }} />
                              <span style={{ fontSize: '12px', fontWeight: 500, color: '#64748b' }}>
                                Others ({slices.length - 3})
                              </span>
                            </div>
                            <span style={{ fontSize: '12px', fontWeight: 600, color: '#475569', flexShrink: 0 }}>
                              {othersPct.toFixed(1)}%
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()
              )}
            </div>
          </div>

          <div className="widget-card">
            <div className="widget-header">
              <div className="widget-title">
                <div className="widget-icon-box"><CheckCircle size={16} /></div>
                <div>
                  <h3>Recent Subsidiary Updates</h3>
                </div>
              </div>
              <a href="#" className="view-all">View All</a>
            </div>
            {subsidiariesList.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 16px', color: '#64748b', fontSize: '13px' }}>
                No recent subsidiary updates
              </div>
            ) : (
              <div className="updates-list">
                {subsidiariesList.slice(0, 5).map((sub, idx) => (
                  <div className="update-item" key={sub.id || idx}>
                    <div className="update-dot" style={{ borderColor: sub.status === 'Active' ? '#22c55e' : '#f59e0b' }}></div>
                    <div className="update-time">{sub.date || 'Recent'}</div>
                    <div className="update-text">
                      <strong>{sub.name}</strong> status is {sub.status} • {sub.sector}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Subsidiary Modal */}
      {showAddModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px'
          }}
          onClick={() => !isSubmitting && setShowAddModal(false)}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              width: '100%',
              maxWidth: '540px',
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
                padding: '18px 22px',
                borderBottom: '1px solid #e2e8f0'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: 34, height: 34, borderRadius: 8, background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Building2 size={18} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>Add New Subsidiary</h3>
                  <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>Register a subsidiary company under the group</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !isSubmitting && setShowAddModal(false)}
                style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', padding: 4 }}
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!addForm.companyName.trim() || !addForm.sector.trim() || !addForm.cin.trim() || !addForm.headquarters.trim()) {
                  setFormError('Please fill in Company Name, Sector, CIN, and Headquarters.');
                  return;
                }
                setFormError('');
                setIsSubmitting(true);
                try {
                  const payload = {
                    companyName: addForm.companyName.trim(),
                    sector: addForm.sector.trim(),
                    subIndustry: addForm.subIndustry.trim(),
                    incorporationDate: addForm.incorporationDate.trim() || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
                    cin: addForm.cin.trim(),
                    headquarters: addForm.headquarters.trim(),
                    status: addForm.status,
                    totalMembers: Number(addForm.totalMembers) || 0,
                    totalTradeValue: addForm.totalTradeValue.trim() || '₹ 0 Cr'
                  };
                  const res: any = await adminParentApi.createSubsidiary(payload);
                  const created = res?.subsidiary || res;
                  const companyName = created?.companyName || payload.companyName;
                  const acronym = companyName.split(' ').filter(Boolean).slice(0, 2).map((w: string) => w[0]?.toUpperCase() || '').join('') || 'CO';
                  const newItem = {
                    id: created?.id || Date.now(),
                    acronym,
                    name: companyName,
                    desc: created?.subIndustry || payload.subIndustry,
                    sector: created?.sector || payload.sector,
                    date: created?.incorporationDate || payload.incorporationDate,
                    cin: created?.cin || payload.cin,
                    hq: created?.headquarters || payload.headquarters,
                    status: created?.status || payload.status,
                    members: created?.totalMembers ?? payload.totalMembers,
                    value: created?.totalTradeValue || payload.totalTradeValue,
                    color: '#eff6ff',
                    textColor: '#3b82f6'
                  };
                  setSubsidiariesList((prev) => [newItem, ...prev]);
                  setAddForm({
                    companyName: '',
                    sector: '',
                    subIndustry: '',
                    incorporationDate: '',
                    cin: '',
                    headquarters: '',
                    status: 'Active',
                    totalMembers: '0',
                    totalTradeValue: '₹ 0 Cr'
                  });
                  setShowAddModal(false);
                } catch {
                  setFormError('Failed to add subsidiary. Please try again.');
                } finally {
                  setIsSubmitting(false);
                }
              }}
              style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '14px' }}
            >
              {formError && (
                <div style={{ padding: '10px 12px', borderRadius: 8, background: '#fef2f2', color: '#dc2626', fontSize: '13px', border: '1px solid #fecaca' }}>
                  {formError}
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: 4 }}>Company Name *</label>
                  <input
                    type="text"
                    value={addForm.companyName}
                    onChange={(e) => setAddForm({ ...addForm, companyName: e.target.value })}
                    placeholder="e.g. Tata Technologies"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: 4 }}>Sector *</label>
                  <input
                    type="text"
                    value={addForm.sector}
                    onChange={(e) => setAddForm({ ...addForm, sector: e.target.value })}
                    placeholder="e.g. Information Technology"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: 4 }}>CIN *</label>
                  <input
                    type="text"
                    value={addForm.cin}
                    onChange={(e) => setAddForm({ ...addForm, cin: e.target.value })}
                    placeholder="e.g. CMP-011"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: 4 }}>Headquarters *</label>
                  <input
                    type="text"
                    value={addForm.headquarters}
                    onChange={(e) => setAddForm({ ...addForm, headquarters: e.target.value })}
                    placeholder="e.g. Mumbai, India"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: 4 }}>Incorporation Date</label>
                  <input
                    type="text"
                    value={addForm.incorporationDate}
                    onChange={(e) => setAddForm({ ...addForm, incorporationDate: e.target.value })}
                    placeholder="e.g. 18 Dec 2026"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: 4 }}>Status</label>
                  <select
                    value={addForm.status}
                    onChange={(e) => setAddForm({ ...addForm, status: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box', background: '#fff' }}
                  >
                    <option value="Active">Active</option>
                    <option value="Under Setup">Under Setup</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: 4 }}>Total Members</label>
                  <input
                    type="number"
                    min="0"
                    value={addForm.totalMembers}
                    onChange={(e) => setAddForm({ ...addForm, totalMembers: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: 4 }}>Total Trade Value</label>
                  <input
                    type="text"
                    value={addForm.totalTradeValue}
                    onChange={(e) => setAddForm({ ...addForm, totalTradeValue: e.target.value })}
                    placeholder="e.g. ₹ 0.05 Cr"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px', paddingTop: '14px', borderTop: '1px solid #e2e8f0' }}>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setShowAddModal(false)}
                  style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', color: '#475569', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{ padding: '8px 18px', borderRadius: 8, border: 'none', background: '#2563eb', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer', opacity: isSubmitting ? 0.7 : 1 }}
                >
                  {isSubmitting ? 'Adding...' : 'Add Subsidiary'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubsidiaryCompanies;
