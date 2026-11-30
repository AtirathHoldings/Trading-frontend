import React, { useState, useEffect } from 'react';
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
  Plus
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

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getSubsidiaries(searchTerm).then((data: any) => {
      if (isMounted) {
        if (data?.subsidiaries && data.subsidiaries.length > 0) {
          const mapped = data.subsidiaries.map((s: any) => ({
            id: s.id || s.number,
            acronym: s.initials || s.acronym || (s.companyName || s.name || '').substring(0, 2).toUpperCase(),
            name: s.companyName || s.name || '',
            desc: s.subIndustry || s.desc || '',
            sector: s.sector || '',
            date: s.incorporationDate || s.date || '',
            cin: s.cin || '',
            hq: s.headquarters || s.hq || '',
            status: s.status || 'Active',
            members: s.totalMembers ?? s.members ?? 0,
            value: s.totalTradeValue || s.value || '₹ 0 Cr',
            color: s.color || '#eff6ff',
            textColor: s.textColor || '#3b82f6'
          }));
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
            <button className="add-subsidiary-btn">
              <Plus size={16} /> Add Subsidiary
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
                <option value="Financial Services">Financial Services</option>
                <option value="Agritech">Agritech</option>
                <option value="Technology">Technology</option>
                <option value="Renewable Energy">Renewable Energy</option>
                <option value="Asset Management">Asset Management</option>
                <option value="Commodity Trading">Commodity Trading</option>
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
                  <th>#</th>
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
                {filteredSubsidiaries.length > 0 ? filteredSubsidiaries.map((sub, index) => (
                  <tr
                    key={sub.id}
                    onClick={() => navigate(`/subsidiaries/${sub.id}`)}
                    style={{ cursor: 'pointer' }}
                    title={`Click to view details for ${sub.name}`}
                  >
                    <td>{index + 1}</td>
                    <td>
                      <div className="company-name-cell">
                        <div className="company-avatar" style={{ backgroundColor: sub.color, color: sub.textColor }}>
                          {sub.acronym}
                        </div>
                        <div className="company-info">
                          <span className="company-title">{sub.name}</span>
                          <span className="company-desc">{sub.desc}</span>
                        </div>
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
            <span>Showing {filteredSubsidiaries.length} companies</span>
            <div className="pagination-controls">
              <button className="page-btn disabled">&lt;</button>
              <button className="page-btn active">1</button>
              <button className="page-btn disabled">&gt;</button>
            </div>
          </div>
        </div>

        {/* Bottom Widgets Row */}
        <div className="bottom-widgets">
          <div className="widget-card">
            <div className="widget-header">
              <div className="widget-title">
                <div className="widget-icon-box"><Users size={16} /></div>
                <div>
                  <h3>Subsidiary Sector Distribution</h3>
                  <p>Based on total trade value (₹ in Crores)</p>
                </div>
              </div>
            </div>
            <div className="widget-content">
              {subsidiariesList.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 16px', color: '#64748b', fontSize: '13px' }}>
                  No sector distribution data available
                </div>
              ) : (
                <>
                  <div className="chart-wrapper">
                    <div className="donut-chart" style={{ background: 'conic-gradient(#3b82f6 0% 33.9%, #22c55e 33.9% 54.9%, #f87171 54.9% 69.4%, #c084fc 69.4% 80.7%, #facc15 80.7% 89.2%, #38bdf8 89.2% 100%)' }}>
                      <div className="donut-inner">
                        <span className="donut-value">₹ 24.8 Cr</span>
                        <span className="donut-label">Total Trade Value</span>
                      </div>
                    </div>
                  </div>
                  <div className="chart-legend">
                    <div className="legend-item"><span className="legend-dot" style={{ background: '#3b82f6' }}></span> Trading <span className="legend-val">8.4 (33.9%)</span></div>
                    <div className="legend-item"><span className="legend-dot" style={{ background: '#22c55e' }}></span> Renewable Energy <span className="legend-val">5.2 (21.0%)</span></div>
                    <div className="legend-item"><span className="legend-dot" style={{ background: '#f87171' }}></span> Technology <span className="legend-val">3.6 (14.5%)</span></div>
                    <div className="legend-item"><span className="legend-dot" style={{ background: '#c084fc' }}></span> Agriculture <span className="legend-val">2.8 (11.3%)</span></div>
                    <div className="legend-item"><span className="legend-dot" style={{ background: '#facc15' }}></span> Retail <span className="legend-val">2.1 (8.5%)</span></div>
                    <div className="legend-item"><span className="legend-dot" style={{ background: '#38bdf8' }}></span> Energy Storage <span className="legend-val">1.9 (7.7%)</span></div>
                  </div>
                </>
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
                <div className="update-item">
                  <div className="update-dot" style={{ borderColor: '#f59e0b' }}></div>
                  <div className="update-time">16 Sep 2026, 11:20 AM</div>
                  <div className="update-text"><strong>Tri Energy Battery Pvt Ltd</strong> status updated to Under Setup</div>
                </div>
                <div className="update-item">
                  <div className="update-dot" style={{ borderColor: '#3b82f6' }}></div>
                  <div className="update-time">15 Sep 2026, 04:15 PM</div>
                  <div className="update-text"><strong>Goeazymart E-Commerce Pvt Ltd</strong> trade volume crossed ₹ 2 Cr</div>
                </div>
                <div className="update-item">
                  <div className="update-dot" style={{ borderColor: '#22c55e' }}></div>
                  <div className="update-time">14 Sep 2026, 10:30 AM</div>
                  <div className="update-text"><strong>Farm Vantara AgriTech Pvt Ltd</strong> added 12 new members</div>
                </div>
                <div className="update-item">
                  <div className="update-dot" style={{ borderColor: '#3b82f6' }}></div>
                  <div className="update-time">12 Sep 2026, 05:45 PM</div>
                  <div className="update-text"><strong>Atirath Technologies Pvt Ltd</strong> launched new trading segment</div>
                </div>
                <div className="update-item">
                  <div className="update-dot" style={{ borderColor: '#3b82f6' }}></div>
                  <div className="update-time">11 Sep 2026, 09:20 AM</div>
                  <div className="update-text"><strong>Atirath Holdings India Limited</strong> completed quarterly settlement</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubsidiaryCompanies;
