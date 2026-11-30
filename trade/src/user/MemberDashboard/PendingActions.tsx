import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  ChevronDown,
  Clock,
  FileText,
  FileWarning,
  Handshake,
  HelpCircle,
  IdCard,
  MoreVertical,
  RefreshCw,
  Shield,
  ShoppingCart,
  UserCheck,
  X,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import Header from '../../components/Header';
import '../../style/memberdashboardstyle/memberdashboard.css';
import '../../style/memberdashboardstyle/transactions.css';
import '../../style/memberdashboardstyle/pendingactions.css';
import logoFull from '../../assets/images/logo-full.png';
import { fetchPortfolioJson } from '../portfolio/portfolioApi';

interface PendingActionRow {
  id: string;
  title: string;
  desc: string;
  category: 'KYC' | 'Orders' | 'Negotiations' | 'Escrow' | 'Account' | string;
  relatedTitle: string;
  relatedSub: string;
  dueDateIso: string;
  dueDate: string;
  daysLeft: string;
  urgent: boolean;
  priority: 'High' | 'Medium' | 'Normal' | string;
  status: string;
  statusTone: string;
  actionText: string;
  actionType: 'primary' | 'secondary' | string;
  route: string;
}

interface DeadlineItem {
  id: string;
  dueDay: string;
  dueMonth: string;
  title: string;
  relatedTitle: string;
  daysLeft: string;
  urgent: boolean;
  route: string;
}

interface MemberPendingActionsData {
  userId: number;
  memberId: string;
  userName: string;
  asOfFormatted: string;
  totalPending: number;
  highPriorityCount: number;
  mediumPriorityCount: number;
  normalPriorityCount: number;
  categoryCounts: Record<string, number>;
  activeCategory: string;
  sortBy: string;
  items: PendingActionRow[];
  upcomingDeadlines: DeadlineItem[];
}

const CATEGORY_TABS = ['All', 'KYC', 'Orders', 'Negotiations', 'Escrow', 'Account'] as const;

const CategoryIcon: React.FC<{ category: string }> = ({ category }) => {
  switch (category) {
    case 'KYC':
      return (
        <div className="pa-item-icon kyc">
          <IdCard size={20} />
        </div>
      );
    case 'Orders':
      return (
        <div className="pa-item-icon orders">
          <ShoppingCart size={20} />
        </div>
      );
    case 'Negotiations':
      return (
        <div className="pa-item-icon negotiations">
          <Handshake size={20} />
        </div>
      );
    case 'Escrow':
      return (
        <div className="pa-item-icon escrow">
          <Shield size={20} />
        </div>
      );
    case 'Account':
      return (
        <div className="pa-item-icon account">
          <UserCheck size={20} />
        </div>
      );
    default:
      return (
        <div className="pa-item-icon reports">
          <FileText size={20} />
        </div>
      );
  }
};

const PendingActions: React.FC = () => {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<string>('All');
  const [sortBy, setSortBy] = useState<string>('Priority');
  const [refreshNonce, setRefreshNonce] = useState<number>(0);

  const [data, setData] = useState<MemberPendingActionsData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [detailItem, setDetailItem] = useState<PendingActionRow | null>(null);
  const [showSupportModal, setShowSupportModal] = useState<boolean>(false);

  const handleTabChange = useCallback((nextTab: string) => {
    setError(null);
    setActiveTab(nextTab);
  }, []);

  const handleSortChange = useCallback((nextSort: string) => {
    setError(null);
    setSortBy(nextSort);
  }, []);

  const handleRetry = useCallback(() => {
    setError(null);
    setRefreshNonce((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadPendingActions = async () => {
      try {
        const params = new URLSearchParams({
          category: activeTab,
          sortBy,
        });
        const result = await fetchPortfolioJson<MemberPendingActionsData>(
          `/portfolio/member-pending-actions?${params.toString()}`,
          'Failed to load pending actions.'
        );
        if (!cancelled) {
          setData(result);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'Unable to reach pending actions service.'
          );
        }
      }
    };

    void loadPendingActions();
    return () => {
      cancelled = true;
    };
  }, [activeTab, sortBy, refreshNonce]);

  const items = data?.items ?? [];
  const upcomingDeadlines = data?.upcomingDeadlines ?? [];
  const categoryCounts = data?.categoryCounts ?? {};

  const totalPending = data?.totalPending ?? 0;
  const highCount = data?.highPriorityCount ?? 0;
  const mediumCount = data?.mediumPriorityCount ?? 0;
  const normalCount = data?.normalPriorityCount ?? 0;

  const summaryData =
    totalPending > 0
      ? [
          { name: 'High', value: highCount, color: '#ef4444' },
          { name: 'Medium', value: mediumCount, color: '#f59e0b' },
          { name: 'Normal', value: normalCount, color: '#3b82f6' },
        ]
      : [{ name: 'None', value: 1, color: '#e2e8f0' }];

  return (
    <div className="dashboard-container">
      <Header />
      <div className="t-main-content">
        {error && (
          <div
            role="alert"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#991b1b',
              padding: '10px 14px',
              borderRadius: '10px',
              marginBottom: '16px',
              fontSize: '13px',
            }}
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={handleRetry}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: '#ffffff',
                color: '#991b1b',
                border: '1px solid #fca5a5',
                borderRadius: '6px',
                padding: '4px 10px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <RefreshCw size={12} />
              Retry
            </button>
          </div>
        )}

        {/* Page Header */}
        <div className="t-header pa-header">
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
              Pending Actions
            </h1>
            <p style={{ fontSize: '14px', color: '#64748b', margin: 0 }}>
              Items that require your attention to keep your investments and account up to date.
            </p>
          </div>
          <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '8px' }}>
            {data?.asOfFormatted ?? 'Live'}
          </div>
        </div>

        {/* Main Layout Grid */}
        <div className="t-layout-grid">
          {/* Left Column */}
          <div className="t-left-col">
            {/* KPI Cards Row */}
            <div className="pa-kpi-row">
              <div className="pa-kpi-card">
                <div className="pa-kpi-icon orange">
                  <FileText size={24} />
                </div>
                <div className="pa-kpi-info">
                  <span className="pa-kpi-val">{totalPending}</span>
                  <span className="pa-kpi-label">Total Pending</span>
                  <span className="pa-kpi-sub">Action items</span>
                </div>
              </div>
              <div className="pa-kpi-card">
                <div className="pa-kpi-icon red">
                  <AlertCircle size={24} />
                </div>
                <div className="pa-kpi-info">
                  <span className="pa-kpi-val">{highCount}</span>
                  <span className="pa-kpi-label">High Priority</span>
                  <span className="pa-kpi-sub">Requires immediate attention</span>
                </div>
              </div>
              <div className="pa-kpi-card">
                <div className="pa-kpi-icon yellow">
                  <Clock size={24} />
                </div>
                <div className="pa-kpi-info">
                  <span className="pa-kpi-val">{mediumCount}</span>
                  <span className="pa-kpi-label">Medium Priority</span>
                  <span className="pa-kpi-sub">Action within a few days</span>
                </div>
              </div>
              <div className="pa-kpi-card">
                <div className="pa-kpi-icon blue">
                  <FileWarning size={24} />
                </div>
                <div className="pa-kpi-info">
                  <span className="pa-kpi-val">{normalCount}</span>
                  <span className="pa-kpi-label">Normal Priority</span>
                  <span className="pa-kpi-sub">For your information</span>
                </div>
              </div>
            </div>

            <div className="t-main-card">
              {/* Tabs & Sort */}
              <div className="pa-tabs-row">
                <div className="pa-tabs-list">
                  {CATEGORY_TABS.map((tab) => {
                    const count = categoryCounts[tab] ?? (tab === 'All' ? totalPending : 0);
                    return (
                      <button
                        type="button"
                        key={tab}
                        className={`pa-tab ${activeTab === tab ? 'active' : ''}`}
                        onClick={() => handleTabChange(tab)}
                      >
                        {tab} ({count})
                      </button>
                    );
                  })}
                </div>
                <div className="pa-sort-dropdown">
                  <select
                    aria-label="Sort pending actions"
                    value={sortBy}
                    onChange={(e) => handleSortChange(e.target.value)}
                  >
                    <option value="Priority">Sort by: Priority</option>
                    <option value="Date">Sort by: Date</option>
                  </select>
                  <ChevronDown size={14} />
                </div>
              </div>

              {/* Table */}
              <div style={{ overflowX: 'auto' }}>
                <table className="t-table pa-table-row">
                  <thead>
                    <tr>
                      <th>Action Item</th>
                      <th>Category</th>
                      <th>Related To</th>
                      <th>Due Date</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Action</th>
                      <th style={{ width: '30px' }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.length === 0 ? (
                      <tr>
                        <td
                          colSpan={8}
                          style={{ textAlign: 'center', padding: '32px 0', color: '#64748b' }}
                        >
                          <div>
                            {totalPending === 0
                              ? 'All caught up — you have no pending action items right now.'
                              : `No pending actions in ${activeTab}.`}
                          </div>
                        </td>
                      </tr>
                    ) : (
                      items.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <div className="pa-item-details">
                              <CategoryIcon category={item.category} />
                              <div className="pa-item-text-container">
                                <span className="pa-item-title">{item.title}</span>
                                <span className="pa-item-desc">{item.desc}</span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className={`pa-category-badge ${item.category.toLowerCase()}`}>
                              {item.category}
                            </span>
                          </td>
                          <td>
                            <div className="pa-related-to">
                              <span className="pa-related-title">{item.relatedTitle}</span>
                              {item.relatedSub && (
                                <span className="pa-related-sub">{item.relatedSub}</span>
                              )}
                            </div>
                          </td>
                          <td>
                            <div className="pa-due-date">
                              <span className="pa-due-date-val">{item.dueDate}</span>
                              <span className={`pa-due-date-sub ${item.urgent ? 'urgent' : 'normal'}`}>
                                {item.daysLeft}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span className={`pa-priority ${item.priority.toLowerCase()}`}>
                              {item.priority}
                            </span>
                          </td>
                          <td>
                            <span className={`pa-status-badge ${item.statusTone}`}>{item.status}</span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className={`pa-action-btn ${item.actionType}`}
                              onClick={() => navigate(item.route)}
                            >
                              {item.actionText}
                            </button>
                          </td>
                          <td>
                            <button
                              type="button"
                              aria-label={`Inspect ${item.title}`}
                              onClick={() => setDetailItem(item)}
                              style={{
                                background: 'none',
                                border: 'none',
                                padding: '4px',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                              }}
                            >
                              <MoreVertical size={16} className="pa-action-icon" color="#94a3b8" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="t-right-col">
            {/* Action Summary */}
            <div className="t-widget" style={{ padding: '16px' }}>
              <div className="pa-widget-header">
                <div className="pa-widget-title">Action Summary</div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ position: 'relative', width: '120px', height: '120px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={summaryData}
                        innerRadius={45}
                        outerRadius={60}
                        paddingAngle={totalPending > 0 ? 2 : 0}
                        dataKey="value"
                        stroke="none"
                        startAngle={90}
                        endAngle={-270}
                      >
                        {summaryData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      pointerEvents: 'none',
                    }}
                  >
                    <div style={{ fontSize: '20px', fontWeight: 700, color: '#0f172a' }}>
                      {totalPending}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>Pending</div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 600 }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#ef4444' }}></span>
                    High
                    <span style={{ marginLeft: '12px', color: '#0f172a' }}>{highCount}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 600 }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#f59e0b' }}></span>
                    Medium
                    <span style={{ marginLeft: '12px', color: '#0f172a' }}>{mediumCount}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 600 }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#3b82f6' }}></span>
                    Normal
                    <span style={{ marginLeft: '12px', color: '#0f172a' }}>{normalCount}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Upcoming Deadlines */}
            <div className="t-widget" style={{ padding: '16px' }}>
              <div className="pa-widget-header">
                <div className="pa-widget-title">Upcoming Deadlines</div>
                <button
                  type="button"
                  className="pa-widget-link"
                  onClick={() => handleTabChange('All')}
                  style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                >
                  View All <ArrowRight size={12} />
                </button>
              </div>

              {upcomingDeadlines.length === 0 ? (
                <div style={{ color: '#64748b', fontSize: '12px', padding: '8px 0' }}>
                  No upcoming deadlines.
                </div>
              ) : (
                upcomingDeadlines.map((dl) => (
                  <div
                    key={dl.id}
                    className="pa-timeline-item"
                    style={{ cursor: 'pointer' }}
                    onClick={() => navigate(dl.route)}
                  >
                    <div className="pa-timeline-date">
                      <span className="pa-timeline-day">{dl.dueDay}</span>
                      <span className="pa-timeline-month">{dl.dueMonth}</span>
                    </div>
                    <div className="pa-timeline-content">
                      <span className="pa-timeline-title">{dl.title}</span>
                      <span className="pa-timeline-desc">{dl.relatedTitle}</span>
                      <span className={`pa-timeline-sub ${dl.urgent ? 'urgent' : 'normal'}`}>
                        {dl.daysLeft}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Need Help? */}
            <div
              className="t-widget"
              style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', padding: '16px' }}
            >
              <div style={{ display: 'flex', gap: '12px' }}>
                <div style={{ color: '#3b82f6' }}>
                  <HelpCircle size={24} />
                </div>
                <div>
                  <h3 style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#0f172a' }}>Need Help?</h3>
                  <p style={{ margin: '0 0 16px 0', fontSize: '12px', color: '#64748b', lineHeight: 1.5 }}>
                    If you need any assistance with the pending actions, our support team is here to help.
                  </p>
                  <button
                    type="button"
                    className="t-action-btn"
                    onClick={() => setShowSupportModal(true)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      backgroundColor: 'white',
                      border: '1px solid #bfdbfe',
                    }}
                  >
                    Contact Support <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Detail Modal */}
      {detailItem && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setDetailItem(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              width: '100%',
              maxWidth: '440px',
              padding: '24px',
              boxShadow: '0 20px 45px rgba(15, 23, 42, 0.2)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                marginBottom: '14px',
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>
                  {detailItem.title}
                </h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748b' }}>
                  {detailItem.desc}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close action details"
                onClick={() => setDetailItem(null)}
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  width: '30px',
                  height: '30px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#475569',
                  flexShrink: 0,
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', marginTop: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Category</span>
                <span className={`pa-category-badge ${detailItem.category.toLowerCase()}`}>
                  {detailItem.category}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Related To</span>
                <span style={{ fontWeight: 600, color: '#0f172a' }}>
                  {detailItem.relatedTitle}
                  {detailItem.relatedSub ? ` (${detailItem.relatedSub})` : ''}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Due Date</span>
                <span style={{ fontWeight: 600, color: detailItem.urgent ? '#ef4444' : '#0f172a' }}>
                  {detailItem.dueDate} ({detailItem.daysLeft})
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Priority</span>
                <span className={`pa-priority ${detailItem.priority.toLowerCase()}`}>
                  {detailItem.priority}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Status</span>
                <span className={`pa-status-badge ${detailItem.statusTone}`}>{detailItem.status}</span>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px',
                marginTop: '20px',
                paddingTop: '14px',
                borderTop: '1px solid #f1f5f9',
              }}
            >
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                style={{
                  backgroundColor: '#f8fafc',
                  color: '#475569',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  padding: '8px 14px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = detailItem.route;
                  setDetailItem(null);
                  navigate(target);
                }}
                style={{
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {detailItem.actionText} →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Support Modal */}
      {showSupportModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowSupportModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              width: '100%',
              maxWidth: '420px',
              padding: '24px',
              boxShadow: '0 20px 45px rgba(15, 23, 42, 0.2)',
            }}
          >
            <h3 style={{ margin: '0 0 8px 0', fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>
              Member Support Desk
            </h3>
            <p style={{ margin: '0 0 14px 0', fontSize: '13px', color: '#64748b', lineHeight: 1.5 }}>
              Share your Member ID (<strong>{data?.memberId ?? 'Member'}</strong>) for KYC, order,
              negotiation, or escrow assistance:
            </p>
            <div
              style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '12px',
                fontSize: '13px',
                color: '#0f172a',
                marginBottom: '16px',
              }}
            >
              <div>
                <strong>Email:</strong> support@atirathgroup.com
              </div>
              <div style={{ marginTop: '4px' }}>
                <strong>Hours:</strong> Mon – Sat, 09:00 AM – 06:00 PM IST
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                type="button"
                onClick={() => {
                  setShowSupportModal(false);
                  navigate('/notifications');
                }}
                style={{
                  backgroundColor: '#eff6ff',
                  color: '#2563eb',
                  border: '1px solid #bfdbfe',
                  borderRadius: '8px',
                  padding: '8px 14px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                View Notifications
              </button>
              <button
                type="button"
                onClick={() => setShowSupportModal(false)}
                style={{
                  backgroundColor: '#0f172a',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PendingActions;
