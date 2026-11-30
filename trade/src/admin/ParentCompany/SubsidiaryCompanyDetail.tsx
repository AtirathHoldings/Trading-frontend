import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ChevronLeft,
  Users,
  IndianRupee,
  FileText,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Info,
  BarChart3,
  Clock,
  Shield,
  CheckCircle2,
  LayoutDashboard,
  PieChart,
  FileCheck,
  Folder,
  Settings
} from 'lucide-react';
import Header from '../../components/Header';
import { adminParentApi } from '../adminApi';
import '../../adminstyle/parentcompanystyle/SubsidiaryCompanyDetail.css';

interface SubsidiaryData {
  id: number;
  acronym: string;
  name: string;
  desc: string;
  sector: string;
  industry: string;
  date: string;
  cin: string;
  hq: string;
  address: string;
  pan: string;
  gst: string;
  status: 'Active' | 'Under Setup' | 'Inactive';
  members: number;
  tradeValue: string;
  settlementValue: string;
  openOrders: number;
  pendingApprovals: number;
}

const emptyCompany: SubsidiaryData = {
  id: 0,
  acronym: '',
  name: '',
  desc: '',
  sector: '',
  industry: '',
  date: '',
  cin: '',
  hq: '',
  address: '',
  pan: '',
  gst: '',
  status: 'Active',
  members: 0,
  tradeValue: '-',
  settlementValue: '-',
  openOrders: 0,
  pendingApprovals: 0
};

type ActiveTab =
  | 'Overview'
  | 'Financials'
  | 'Shareholding'
  | 'Members'
  | 'Trading Activity'
  | 'Compliance'
  | 'Documents'
  | 'Settings';

const SubsidiaryCompanyDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const numericId = id ? parseInt(id, 10) : 1;
  const [company, setCompany] = useState<SubsidiaryData>(emptyCompany);

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getSubsidiaryDetail(numericId).then((data: any) => {
      if (isMounted && data) {
        setCompany({
          id: data.id || numericId,
          acronym: data.acronym || (data.companyName || data.name || '').substring(0, 2).toUpperCase(),
          name: data.companyName || data.name || '',
          desc: data.description || data.desc || '',
          sector: data.sector || '',
          industry: data.industry || '',
          date: data.incorporationDate || data.date || '',
          cin: data.cin || '',
          hq: data.headquarters || data.hq || '',
          address: data.address || '',
          pan: data.pan || '',
          gst: data.gst || data.gstin || '',
          status: data.status || 'Active',
          members: data.membersCount || data.members || 0,
          tradeValue: data.totalTradeValue || data.tradeValue || '-',
          settlementValue: data.settlementValue || '-',
          openOrders: data.openOrders || 0,
          pendingApprovals: data.pendingApprovals || 0
        });
      }
    });
    return () => { isMounted = false; };
  }, [numericId]);

  const [activeTab, setActiveTab] = useState<ActiveTab>('Overview');
  const [metricsTimeframe, setMetricsTimeframe] = useState('Last 6 Months');

  return (
    <div className="scd-container">
      <Header />

      <main className="scd-content-wrapper">
        {/* Top Back Action Bar */}
        <div className="scd-top-bar">
          <button
            type="button"
            className="scd-back-btn"
            onClick={() => navigate('/subsidiaries')}
          >
            <ChevronLeft size={15} />
            <span>Back to List</span>
          </button>
        </div>

        {/* Company Header Profile Card */}
        <div className="scd-header-card">
          <div className="scd-profile-left">
            <div className="scd-avatar">{company.acronym}</div>
            <div className="scd-profile-info">
              <div className="scd-profile-title-row">
                <h2 className="scd-profile-name">{company.name}</h2>
                <span className="scd-status-pill">
                  <span className="scd-status-dot" />
                  {company.status}
                </span>
              </div>
              <p className="scd-profile-desc">{company.desc}</p>
            </div>
          </div>

          <div className="scd-profile-meta-grid">
            <div className="scd-meta-item">
              <span className="scd-meta-label">CIN</span>
              <span className="scd-meta-value">{company.cin}</span>
            </div>
            <div className="scd-meta-item">
              <span className="scd-meta-label">Incorporation Date</span>
              <span className="scd-meta-value">{company.date}</span>
            </div>
            <div className="scd-meta-item">
              <span className="scd-meta-label">Headquarters</span>
              <span className="scd-meta-value">{company.hq}</span>
            </div>
            <div className="scd-meta-item">
              <span className="scd-meta-label">Sector</span>
              <span className="scd-meta-value">{company.sector}</span>
            </div>
            <div className="scd-meta-item">
              <span className="scd-meta-label">Total Members</span>
              <span className="scd-meta-value">{company.members}</span>
            </div>
            <div className="scd-meta-item">
              <span className="scd-meta-label">Total Trade Value</span>
              <span className="scd-meta-value">{company.tradeValue}</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation Bar */}
        <div className="scd-tabs-nav">
          <button
            type="button"
            className={`scd-tab-btn ${activeTab === 'Overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('Overview')}
          >
            <LayoutDashboard size={14} />
            <span>Overview</span>
          </button>

          <button
            type="button"
            className={`scd-tab-btn ${activeTab === 'Financials' ? 'active' : ''}`}
            onClick={() => setActiveTab('Financials')}
          >
            <BarChart3 size={14} />
            <span>Financials</span>
          </button>

          <button
            type="button"
            className={`scd-tab-btn ${activeTab === 'Shareholding' ? 'active' : ''}`}
            onClick={() => setActiveTab('Shareholding')}
          >
            <PieChart size={14} />
            <span>Shareholding</span>
          </button>

          <button
            type="button"
            className={`scd-tab-btn ${activeTab === 'Members' ? 'active' : ''}`}
            onClick={() => setActiveTab('Members')}
          >
            <Users size={14} />
            <span>Members</span>
          </button>

          <button
            type="button"
            className={`scd-tab-btn ${activeTab === 'Trading Activity' ? 'active' : ''}`}
            onClick={() => setActiveTab('Trading Activity')}
          >
            <TrendingUp size={14} />
            <span>Trading Activity</span>
          </button>

          <button
            type="button"
            className={`scd-tab-btn ${activeTab === 'Compliance' ? 'active' : ''}`}
            onClick={() => setActiveTab('Compliance')}
          >
            <FileCheck size={14} />
            <span>Compliance</span>
          </button>

          <button
            type="button"
            className={`scd-tab-btn ${activeTab === 'Documents' ? 'active' : ''}`}
            onClick={() => setActiveTab('Documents')}
          >
            <Folder size={14} />
            <span>Documents</span>
          </button>

          <button
            type="button"
            className={`scd-tab-btn ${activeTab === 'Settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('Settings')}
          >
            <Settings size={14} />
            <span>Settings</span>
          </button>
        </div>

        {/* Overview Tab Content */}
        {activeTab === 'Overview' && (
          <>
            {/* Top 5 KPI Summary Cards Grid */}
            <div className="scd-kpi-grid">
              {/* Card 1: Total Members */}
              <div className="scd-kpi-card">
                <div className="scd-kpi-icon-wrap scd-kpi-icon-blue">
                  <Users size={20} />
                </div>
                <div className="scd-kpi-info">
                  <span className="scd-kpi-val">{company.members}</span>
                  <span className="scd-kpi-label">Total Members</span>
                  <span className="scd-kpi-trend scd-trend-up">
                    <TrendingUp size={12} />
                    <span>+12%</span>
                    <span className="scd-trend-sub">vs last quarter</span>
                  </span>
                </div>
              </div>

              {/* Card 2: Total Trade Value */}
              <div className="scd-kpi-card">
                <div className="scd-kpi-icon-wrap scd-kpi-icon-green">
                  <TrendingUp size={20} />
                </div>
                <div className="scd-kpi-info">
                  <span className="scd-kpi-val">{company.tradeValue}</span>
                  <span className="scd-kpi-label">Total Trade Value</span>
                  <span className="scd-kpi-trend scd-trend-up">
                    <TrendingUp size={12} />
                    <span>+18%</span>
                    <span className="scd-trend-sub">vs last quarter</span>
                  </span>
                </div>
              </div>

              {/* Card 3: Settlement Value */}
              <div className="scd-kpi-card">
                <div className="scd-kpi-icon-wrap scd-kpi-icon-purple">
                  <IndianRupee size={20} />
                </div>
                <div className="scd-kpi-info">
                  <span className="scd-kpi-val">{company.settlementValue}</span>
                  <span className="scd-kpi-label">Settlement Value</span>
                  <span className="scd-kpi-trend scd-trend-up">
                    <TrendingUp size={12} />
                    <span>+16%</span>
                    <span className="scd-trend-sub">vs last quarter</span>
                  </span>
                </div>
              </div>

              {/* Card 4: Open Orders */}
              <div className="scd-kpi-card">
                <div className="scd-kpi-icon-wrap scd-kpi-icon-yellow">
                  <FileText size={20} />
                </div>
                <div className="scd-kpi-info">
                  <span className="scd-kpi-val">{company.openOrders}</span>
                  <span className="scd-kpi-label">Open Orders</span>
                  <span className="scd-kpi-trend scd-trend-up">
                    <TrendingUp size={12} />
                    <span>+5%</span>
                    <span className="scd-trend-sub">vs last quarter</span>
                  </span>
                </div>
              </div>

              {/* Card 5: Pending Approvals */}
              <div className="scd-kpi-card">
                <div className="scd-kpi-icon-wrap scd-kpi-icon-red">
                  <AlertTriangle size={20} />
                </div>
                <div className="scd-kpi-info">
                  <span className="scd-kpi-val">{company.pendingApprovals}</span>
                  <span className="scd-kpi-label">Pending Approvals</span>
                  <span className="scd-kpi-trend scd-trend-down">
                    <TrendingDown size={12} />
                    <span>-25%</span>
                    <span className="scd-trend-sub">vs last quarter</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Middle Section: Company Information + Key Metrics */}
            <div className="scd-middle-grid">
              {/* Left Card: Company Information */}
              <div className="scd-card">
                <div className="scd-card-header">
                  <div className="scd-card-title">
                    <Info size={16} color="#2563EB" />
                    <span>Company Information</span>
                  </div>
                  <button
                    type="button"
                    className="scd-card-action-btn"
                    onClick={() => alert(`Edit company information for ${company.name}`)}
                  >
                    Edit
                  </button>
                </div>

                <div className="scd-info-list">
                  <div className="scd-info-row">
                    <span className="scd-info-label">Company Name</span>
                    <span className="scd-info-val">{company.name}</span>
                  </div>
                  <div className="scd-info-row">
                    <span className="scd-info-label">CIN</span>
                    <span className="scd-info-val">{company.cin}</span>
                  </div>
                  <div className="scd-info-row">
                    <span className="scd-info-label">Incorporation Date</span>
                    <span className="scd-info-val">{company.date}</span>
                  </div>
                  <div className="scd-info-row">
                    <span className="scd-info-label">Sector</span>
                    <span className="scd-info-val">{company.sector}</span>
                  </div>
                  <div className="scd-info-row">
                    <span className="scd-info-label">Industry</span>
                    <span className="scd-info-val">{company.industry}</span>
                  </div>
                  <div className="scd-info-row">
                    <span className="scd-info-label">Registered Address</span>
                    <span className="scd-info-val">{company.address}</span>
                  </div>
                  <div className="scd-info-row">
                    <span className="scd-info-label">Headquarters</span>
                    <span className="scd-info-val">{company.hq}</span>
                  </div>
                  <div className="scd-info-row">
                    <span className="scd-info-label">PAN</span>
                    <span className="scd-info-val">{company.pan}</span>
                  </div>
                  <div className="scd-info-row">
                    <span className="scd-info-label">GST Number</span>
                    <span className="scd-info-val">{company.gst}</span>
                  </div>
                  <div className="scd-info-row">
                    <span className="scd-info-label">Status</span>
                    <span className="scd-info-val">
                      <span className="scd-status-pill">
                        <span className="scd-status-dot" />
                        {company.status}
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Card: Key Metrics */}
              <div className="scd-card">
                <div className="scd-card-header">
                  <div className="scd-card-title">
                    <BarChart3 size={16} color="#2563EB" />
                    <span>Key Metrics</span>
                  </div>
                  <select
                    className="scd-select-filter"
                    value={metricsTimeframe}
                    onChange={(e) => setMetricsTimeframe(e.target.value)}
                  >
                    <option value="Last 30 Days">Last 30 Days</option>
                    <option value="Last 3 Months">Last 3 Months</option>
                    <option value="Last 6 Months">Last 6 Months</option>
                    <option value="Last 1 Year">Last 1 Year</option>
                  </select>
                </div>

                <div className="scd-metrics-grid">
                  {/* Metric 1: Trade Volume */}
                  <div className="scd-metric-box">
                    <div className="scd-metric-header">
                      <BarChart3 size={14} color="#3B82F6" />
                      <span>Trade Volume</span>
                    </div>
                    <div className="scd-metric-val">{company.tradeValue || '-'}</div>
                  </div>

                  {/* Metric 2: Settlement Value */}
                  <div className="scd-metric-box">
                    <div className="scd-metric-header">
                      <Shield size={14} color="#F59E0B" />
                      <span>Settlement Value</span>
                    </div>
                    <div className="scd-metric-val">{company.settlementValue || '-'}</div>
                  </div>

                  {/* Metric 3: Active Members */}
                  <div className="scd-metric-box">
                    <div className="scd-metric-header">
                      <Users size={14} color="#A855F7" />
                      <span>Active Members</span>
                    </div>
                    <div className="scd-metric-val">{company.members || 0}</div>
                  </div>

                  {/* Metric 4: Open Orders */}
                  <div className="scd-metric-box">
                    <div className="scd-metric-header">
                      <Clock size={14} color="#F59E0B" />
                      <span>Open Orders</span>
                    </div>
                    <div className="scd-metric-val">{company.openOrders || 0}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Section: Recent Activities + Compliance Status */}
            <div className="scd-bottom-grid">
              {/* Left Card: Recent Activities */}
              <div className="scd-card">
                <div className="scd-card-header">
                  <div className="scd-card-title">
                    <Clock size={16} color="#2563EB" />
                    <span>Recent Activities</span>
                  </div>
                  <span
                    className="scd-link-btn"
                    onClick={() => setActiveTab('Trading Activity')}
                  >
                    View All
                  </span>
                </div>

                <div className="scd-table-wrap">
                  <table className="scd-activities-table">
                    <thead>
                      <tr>
                        <th>Date &amp; Time</th>
                        <th>Activity</th>
                        <th>Performed By</th>
                        <th style={{ textAlign: 'center' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>16 Sep 2026, 11:20 AM</td>
                        <td>New trade order created</td>
                        <td>Ramesh Kumar</td>
                        <td style={{ textAlign: 'center' }}>
                          <span className="scd-badge-completed">
                            <CheckCircle2 size={11} /> Completed
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td>15 Sep 2026, 04:15 PM</td>
                        <td>Settlement processed</td>
                        <td>System</td>
                        <td style={{ textAlign: 'center' }}>
                          <span className="scd-badge-completed">
                            <CheckCircle2 size={11} /> Completed
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td>14 Sep 2026, 10:30 AM</td>
                        <td>New member added</td>
                        <td>Farm Vantara</td>
                        <td style={{ textAlign: 'center' }}>
                          <span className="scd-badge-completed">
                            <CheckCircle2 size={11} /> Completed
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td>12 Sep 2026, 05:45 PM</td>
                        <td>Document updated</td>
                        <td>Atirath Technologies</td>
                        <td style={{ textAlign: 'center' }}>
                          <span className="scd-badge-completed">
                            <CheckCircle2 size={11} /> Completed
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td>11 Sep 2026, 09:20 AM</td>
                        <td>KYC verified</td>
                        <td>Compliance Team</td>
                        <td style={{ textAlign: 'center' }}>
                          <span className="scd-badge-completed">
                            <CheckCircle2 size={11} /> Completed
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Right Card: Compliance Status */}
              <div className="scd-card">
                <div className="scd-card-header">
                  <div className="scd-card-title">
                    <Shield size={16} color="#2563EB" />
                    <span>Compliance Status</span>
                  </div>
                  <span
                    className="scd-link-btn"
                    onClick={() => setActiveTab('Compliance')}
                  >
                    View Details
                  </span>
                </div>

                <div className="scd-compliance-list">
                  <div className="scd-compliance-item">
                    <div className="scd-compliance-left">
                      <CheckCircle2 size={16} className="scd-compliance-check" />
                      <div className="scd-compliance-info">
                        <span className="scd-compliance-name">ROC Filings</span>
                        <span className="scd-compliance-desc">All filings up to date</span>
                      </div>
                    </div>
                    <span className="scd-badge-compliant">
                      <span className="scd-status-dot" /> Compliant
                    </span>
                  </div>

                  <div className="scd-compliance-item">
                    <div className="scd-compliance-left">
                      <CheckCircle2 size={16} className="scd-compliance-check" />
                      <div className="scd-compliance-info">
                        <span className="scd-compliance-name">GST Compliance</span>
                        <span className="scd-compliance-desc">Returns filed up to date</span>
                      </div>
                    </div>
                    <span className="scd-badge-compliant">
                      <span className="scd-status-dot" /> Compliant
                    </span>
                  </div>

                  <div className="scd-compliance-item">
                    <div className="scd-compliance-left">
                      <CheckCircle2 size={16} className="scd-compliance-check" />
                      <div className="scd-compliance-info">
                        <span className="scd-compliance-name">Income Tax Filings</span>
                        <span className="scd-compliance-desc">Latest return filed for FY 2024-25</span>
                      </div>
                    </div>
                    <span className="scd-badge-compliant">
                      <span className="scd-status-dot" /> Compliant
                    </span>
                  </div>

                  <div className="scd-compliance-item">
                    <div className="scd-compliance-left">
                      <CheckCircle2 size={16} className="scd-compliance-check" />
                      <div className="scd-compliance-info">
                        <span className="scd-compliance-name">KYC &amp; AML</span>
                        <span className="scd-compliance-desc">All director and member KYC verified</span>
                      </div>
                    </div>
                    <span className="scd-badge-compliant">
                      <span className="scd-status-dot" /> Compliant
                    </span>
                  </div>

                  <div className="scd-compliance-item">
                    <div className="scd-compliance-left">
                      <CheckCircle2 size={16} className="scd-compliance-check" />
                      <div className="scd-compliance-info">
                        <span className="scd-compliance-name">Regulatory Documents</span>
                        <span className="scd-compliance-desc">All mandatory documents updated</span>
                      </div>
                    </div>
                    <span className="scd-badge-compliant">
                      <span className="scd-status-dot" /> Compliant
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Financials Tab Placeholder */}
        {activeTab === 'Financials' && (
          <div className="scd-card" style={{ padding: '32px', textAlign: 'center' }}>
            <BarChart3 size={40} color="#2563EB" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ margin: '0 0 6px 0', color: '#0F172A' }}>Financial Statements &amp; Ledger</h3>
            <p style={{ color: '#64748B', fontSize: '13px', maxWidth: '500px', margin: '0 auto' }}>
              Quarterly balance sheets, P&amp;L statements, cash flow statements and audited audit reports for {company.name}.
            </p>
          </div>
        )}

        {/* Shareholding Tab Placeholder */}
        {activeTab === 'Shareholding' && (
          <div className="scd-card" style={{ padding: '32px', textAlign: 'center' }}>
            <PieChart size={40} color="#2563EB" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ margin: '0 0 6px 0', color: '#0F172A' }}>Cap Table &amp; Shareholding Pattern</h3>
            <p style={{ color: '#64748B', fontSize: '13px', maxWidth: '500px', margin: '0 auto' }}>
              Promoter holding (85%), institutional investors (10%), and ESOP pool (5%) for {company.name}.
            </p>
          </div>
        )}

        {/* Members Tab Placeholder */}
        {activeTab === 'Members' && (
          <div className="scd-card" style={{ padding: '32px', textAlign: 'center' }}>
            <Users size={40} color="#2563EB" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ margin: '0 0 6px 0', color: '#0F172A' }}>Registered Company Members</h3>
            <p style={{ color: '#64748B', fontSize: '13px', maxWidth: '500px', margin: '0 auto' }}>
              Total of {company.members} verified shareholders and institutional members registered.
            </p>
          </div>
        )}

        {/* Trading Activity Tab Placeholder */}
        {activeTab === 'Trading Activity' && (
          <div className="scd-card" style={{ padding: '32px', textAlign: 'center' }}>
            <TrendingUp size={40} color="#2563EB" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ margin: '0 0 6px 0', color: '#0F172A' }}>Market &amp; Order Book Activity</h3>
            <p style={{ color: '#64748B', fontSize: '13px', maxWidth: '500px', margin: '0 auto' }}>
              Total trade volume of {company.tradeValue} across 1,248 transactions executed.
            </p>
          </div>
        )}

        {/* Compliance Tab Placeholder */}
        {activeTab === 'Compliance' && (
          <div className="scd-card" style={{ padding: '32px', textAlign: 'center' }}>
            <FileCheck size={40} color="#10B981" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ margin: '0 0 6px 0', color: '#0F172A' }}>Statutory &amp; Regulatory Compliance</h3>
            <p style={{ color: '#64748B', fontSize: '13px', maxWidth: '500px', margin: '0 auto' }}>
              ROC, GST, Income Tax, AML, and SEBI regulatory filings are 100% compliant.
            </p>
          </div>
        )}

        {/* Documents Tab Placeholder */}
        {activeTab === 'Documents' && (
          <div className="scd-card" style={{ padding: '32px', textAlign: 'center' }}>
            <Folder size={40} color="#2563EB" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ margin: '0 0 6px 0', color: '#0F172A' }}>Corporate Repository &amp; Filings</h3>
            <p style={{ color: '#64748B', fontSize: '13px', maxWidth: '500px', margin: '0 auto' }}>
              Certificate of Incorporation, MOA, AOA, and Board Resolutions for {company.name}.
            </p>
          </div>
        )}

        {/* Settings Tab Placeholder */}
        {activeTab === 'Settings' && (
          <div className="scd-card" style={{ padding: '32px', textAlign: 'center' }}>
            <Settings size={40} color="#64748B" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ margin: '0 0 6px 0', color: '#0F172A' }}>Company Configuration &amp; Access Controls</h3>
            <p style={{ color: '#64748B', fontSize: '13px', maxWidth: '500px', margin: '0 auto' }}>
              Permissions, admin roles, escrow configurations, and notifications.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default SubsidiaryCompanyDetail;
