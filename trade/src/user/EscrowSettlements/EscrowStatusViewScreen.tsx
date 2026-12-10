import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Header from '../../components/Header';
import {
  ArrowLeft,
  MoreVertical,
  CheckCircle,
  Landmark,
  ShieldCheck,
  Lock,
  ArrowLeftRight,
  FileText,
  Check,
  Download,
  BarChart2,
  PieChart,
  Headphones,
  File,
} from 'lucide-react';
import '../../style/escrowsettlementstyle/escrowstatusviewscreen.css';
import logoFull from '../../assets/images/logo-full.png';
import {
  downloadAuthenticatedTradeFile,
  type EscrowStatusDetailDto,
  fetchEscrowStatusDetail,
  formatIndianNumber,
  formatInrCurrency,
  resolveEscrowId,
} from './escrowApi';

const tabs = [
  'Overview',
  'Transaction History',
  'Payment Details',
  'Share Details',
  'Settlement Details',
  'Documents',
];

const stepIconFor = (stepNum: number) => {
  switch (stepNum) {
    case 1:
      return <Landmark size={20} color="#065f46" />;
    case 2:
      return <ShieldCheck size={20} color="#065f46" />;
    case 3:
      return <Lock size={20} color="#065f46" />;
    case 4:
      return <ArrowLeftRight size={20} color="#065f46" />;
    default:
      return <FileText size={20} color="#065f46" />;
  }
};

const stageRouteFor = (stepNum: number): string => {
  switch (stepNum) {
    case 1:
      return '/escrow/funds';
    case 2:
      return '/escrow/fund/payment';
    case 3:
      return '/escrow/share-lock';
    case 4:
      return '/escrow/share-transfer';
    default:
      return '/escrow/settlement';
  }
};

const EscrowStatusViewScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const locState = location.state as { escrowId?: string; id?: string; tab?: string } | null;
  const escrowId = resolveEscrowId(locState, searchParams) || '';

  const [activeTab, setActiveTab] = useState(locState?.tab || 'Overview');
  const [detail, setDetail] = useState<EscrowStatusDetailDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    setError(null);
    if (!escrowId) {
      setDetail(null);
      return;
    }
    try {
      const data = await fetchEscrowStatusDetail(escrowId, activeTab);
      setDetail(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load escrow view details.');
    }
  }, [escrowId, activeTab]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleDownload = async (url: string, filename: string) => {
    setError(null);
    try {
      await downloadAuthenticatedTradeFile(url, filename);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download document.');
    }
  };

  const summary = detail?.escrowSummary;
  const pay = detail?.paymentDetails;
  const share = detail?.shareDetails;
  const setl = detail?.settlementDetails;
  const activeEscrowId = detail?.escrowId || escrowId;

  return (
    <div className="esvs-page">
      <Header />
      <div className="esvs-content">
        {/* Header & Actions */}
        <div className="esvs-top-row" style={{ alignItems: 'center', marginBottom: '24px' }}>
          <div className="esvs-header" style={{ margin: 0 }}>
            <h1>Escrow view Details</h1>
            <p>View the complete status and transaction details of this escrow.</p>
          </div>
          <div className="esvs-top-actions">
            <button
              className="esvs-btn-back"
              onClick={() => navigate('/escrow/status', { state: { escrowId: activeEscrowId } })}
            >
              <ArrowLeft size={16} /> Back to Escrow Status
            </button>
            <button
              className="esvs-btn-more"
              onClick={() => navigate('/sharelock-status', { state: { escrowId: activeEscrowId } })}
              title="Share Lock Status"
            >
              <MoreVertical size={16} />
            </button>
          </div>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#b91c1c',
              borderRadius: '10px',
              padding: '10px 14px',
              marginBottom: '12px',
              fontSize: '13px',
            }}
          >
            {error}
          </div>
        )}
        {notice && (
          <div
            style={{
              backgroundColor: '#f0fdf4',
              border: '1px solid #bbf7d0',
              color: '#15803d',
              borderRadius: '10px',
              padding: '10px 14px',
              marginBottom: '12px',
              fontSize: '13px',
            }}
          >
            {notice}
          </div>
        )}

        {/* Info Card */}
        <div className="esvs-info-card">
          <div className="esvs-info-status">
            <div className="esvs-status-icon-wrapper">
              <CheckCircle size={24} color="#10b981" />
            </div>
            <div className="esvs-status-text">
              <h3>{detail?.status || '-'}</h3>
              <p>{detail?.statusMessage || '-'}</p>
            </div>
          </div>

          <div className="esvs-info-grid-container">
            <div className="esvs-ig-row esvs-ig-row-1">
              <div className="esvs-ig-item">
                <span className="esvs-ig-label">Escrow ID</span>
                <span className="esvs-ig-val dark">{activeEscrowId || '-'}</span>
              </div>
              <div className="esvs-ig-item">
                <span className="esvs-ig-label">Trade ID</span>
                <span className="esvs-ig-val dark">{detail?.tradeId || '-'}</span>
              </div>
              <div className="esvs-ig-item">
                <span className="esvs-ig-label">Company</span>
                <span className="esvs-ig-val flex-val">
                  <img src={logoFull} alt="logo" style={{ height: 14 }} />{' '}
                  {detail?.companyName || '-'}
                </span>
              </div>
              <div className="esvs-ig-item">
                <span className="esvs-ig-label">Type</span>
                <span className="esvs-ig-val badge-green">{detail?.type || '-'}</span>
              </div>
              <div className="esvs-ig-item">
                <span className="esvs-ig-label">Quantity (Shares)</span>
                <span className="esvs-ig-val dark">
                  {detail?.quantity !== undefined ? formatIndianNumber(detail.quantity) : '-'}
                </span>
              </div>
              <div className="esvs-ig-item">
                <span className="esvs-ig-label">Total Amount</span>
                <span className="esvs-ig-val dark bold">
                  {detail?.totalAmount !== undefined
                    ? `₹ ${formatInrCurrency(detail.totalAmount)}`
                    : '-'}
                </span>
              </div>
            </div>

            <div className="esvs-ig-row esvs-ig-row-2">
              <div className="esvs-ig-item">
                <span className="esvs-ig-label">Buyer (You)</span>
                <span className="esvs-ig-val link">
                  {detail ? `${detail.buyerName} (${detail.buyerMemberId})` : '-'}
                </span>
              </div>
              <div className="esvs-ig-item">
                <span className="esvs-ig-label">Seller</span>
                <span className="esvs-ig-val link">
                  {detail ? `${detail.sellerName} (${detail.sellerMemberId})` : '-'}
                </span>
              </div>
              <div className="esvs-ig-item">
                <span className="esvs-ig-label">Price per Share</span>
                <span className="esvs-ig-val dark">
                  {detail?.pricePerShare !== undefined
                    ? `₹ ${formatInrCurrency(detail.pricePerShare)}`
                    : '-'}
                </span>
              </div>
              <div className="esvs-ig-item">
                <span className="esvs-ig-label">Created On</span>
                <span className="esvs-ig-val dark">{detail?.createdOn || '-'}</span>
              </div>
              <div className="esvs-ig-item">
                <span className="esvs-ig-label">Last Updated</span>
                <span className="esvs-ig-val dark">{detail?.lastUpdated || '-'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stepper Card */}
        <div className="esvs-stepper-card">
          <div className="esvs-stepper-container">
            <div className="esvs-stepper-items">
              {(detail?.horizontalSteps || []).map((step) => (
                <div className="esvs-step-item" key={step.stepNumber}>
                  <div className="esvs-si-top">
                    <div className="esvs-st-dot">
                      <Check size={14} color="white" strokeWidth={3} />
                    </div>
                    <div className="esvs-st-line-segment"></div>
                  </div>
                  <div className="esvs-si-bottom">
                    <div className="esvs-si-icon">{stepIconFor(step.stepNumber)}</div>
                    <div className="esvs-si-content">
                      <span className="esvs-si-title">{step.title}</span>
                      <span className="esvs-si-status">{step.status}</span>
                      <span className="esvs-si-time" style={{ whiteSpace: 'pre-line' }}>
                        {step.timestamp}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="esvs-stepper-msg">
            <div className="esvs-smsg-icon-circle">
              <Check size={16} color="white" strokeWidth={3} />
            </div>
            <div className="esvs-smsg-text">
              <h4>{detail?.status || '-'}</h4>
              <p>{detail?.statusMessage || '-'}</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="esvs-tabs">
          {tabs.map((tab) => (
            <button
              key={tab}
              className={`esvs-tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="esvs-tab-content">
          {activeTab === 'Overview' && (
            <div className="esvs-grid-2col">
              {/* Left Column */}
              <div className="esvs-col">
                <div className="esvs-section-card">
                  <div className="esvs-section-header">
                    <FileText size={16} color="white" fill="#0052ff" />
                    <h3>Escrow Summary</h3>
                  </div>
                  <div className="esvs-summary-table">
                    <div className="esvs-st-row">
                      <span className="esvs-st-label">Escrow ID</span>
                      <span className="esvs-st-val">{summary?.escrowId || activeEscrowId || '-'}</span>
                    </div>
                    <div className="esvs-st-row">
                      <span className="esvs-st-label">Trade ID</span>
                      <span className="esvs-st-val">{summary?.tradeId || '-'}</span>
                    </div>
                    <div className="esvs-st-row">
                      <span className="esvs-st-label">Company</span>
                      <span className="esvs-st-val flex-val">
                        <img src={logoFull} alt="logo" style={{ height: 14 }} />{' '}
                        {summary?.companyName || '-'}
                      </span>
                    </div>
                    <div className="esvs-st-row">
                      <span className="esvs-st-label">Type</span>
                      <span className="esvs-st-val badge-green-light">{summary?.type || '-'}</span>
                    </div>
                    <div className="esvs-st-row">
                      <span className="esvs-st-label">Quantity (Shares)</span>
                      <span className="esvs-st-val">
                        {summary?.quantity !== undefined ? formatIndianNumber(summary.quantity) : '-'}
                      </span>
                    </div>
                    <div className="esvs-st-row">
                      <span className="esvs-st-label">Price per Share</span>
                      <span className="esvs-st-val">
                        {summary?.pricePerShare !== undefined
                          ? `₹ ${formatInrCurrency(summary.pricePerShare)}`
                          : '-'}
                      </span>
                    </div>
                    <div className="esvs-st-row bold-row">
                      <span className="esvs-st-label">Total Escrow Amount</span>
                      <span className="esvs-st-val">
                        {summary?.totalEscrowAmount !== undefined
                          ? `₹ ${formatInrCurrency(summary.totalEscrowAmount)}`
                          : '-'}
                      </span>
                    </div>
                    <div className="esvs-st-row">
                      <span className="esvs-st-label">Buyer (You)</span>
                      <span className="esvs-st-val">{summary?.buyer || '-'}</span>
                    </div>
                    <div className="esvs-st-row">
                      <span className="esvs-st-label">Seller</span>
                      <span className="esvs-st-val">{summary?.seller || '-'}</span>
                    </div>
                    <div className="esvs-st-row">
                      <span className="esvs-st-label">Status</span>
                      <span className="esvs-st-val badge-green-light">{summary?.status || '-'}</span>
                    </div>
                    <div className="esvs-st-row">
                      <span className="esvs-st-label">Created On</span>
                      <span className="esvs-st-val">{summary?.createdOn || '-'}</span>
                    </div>
                    <div className="esvs-st-row">
                      <span className="esvs-st-label">Completed On</span>
                      <span className="esvs-st-val">{summary?.completedOn || '-'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="esvs-col" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="esvs-section-card">
                  <div className="esvs-section-header">
                    <File size={16} color="white" fill="#0052ff" />
                    <h3>Escrow Progress</h3>
                  </div>
                  <div className="esvs-progress-list">
                    {(detail?.progressSteps || []).map((st) => (
                      <div className="esvs-pl-item" key={st.stepNumber}>
                        <div className="esvs-pl-icon">
                          <Check size={14} color="white" strokeWidth={3} />
                        </div>
                        <div className="esvs-pl-info">
                          <h4>{st.title}</h4>
                          <p>{st.description}</p>
                        </div>
                        <div className="esvs-pl-time">{st.timestamp}</div>
                        <button
                          className="esvs-pl-btn"
                          onClick={() =>
                            navigate(stageRouteFor(st.stepNumber), {
                              state: { escrowId: activeEscrowId },
                            })
                          }
                        >
                          View
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="esvs-section-card">
                  <div className="esvs-section-header">
                    <File size={16} color="white" fill="#0052ff" />
                    <h3>Quick Actions</h3>
                  </div>
                  <div className="esvs-qa-row">
                    <button
                      className="esvs-qa-btn"
                      disabled={!activeEscrowId}
                      onClick={() => {
                        if (!activeEscrowId) return;
                        handleDownload(
                          detail?.documents?.[0]?.downloadUrl ||
                            `/api/v1/escrow/${encodeURIComponent(activeEscrowId)}/documents/escrow-report`,
                          `escrow-report_${activeEscrowId}.pdf`
                        );
                      }}
                    >
                      <Download size={14} color="#0052ff" /> Download Escrow Report
                    </button>
                    <button
                      className="esvs-qa-btn"
                      onClick={() => navigate('/escrow/details', { state: { escrowId: activeEscrowId } })}
                    >
                      <BarChart2 size={14} color="#0052ff" /> View Trade Details
                    </button>
                    <button className="esvs-qa-btn" onClick={() => navigate('/portfolio')}>
                      <PieChart size={14} color="#0052ff" /> View Shares in Portfolio
                    </button>
                    <button
                      className="esvs-qa-btn"
                      disabled={!activeEscrowId}
                      onClick={() => {
                        if (!activeEscrowId) return;
                        setNotice(`Support ticket opened for Escrow ${activeEscrowId}.`);
                      }}
                    >
                      <Headphones size={14} color="#0052ff" /> Raise a Support Ticket
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Transaction History' && (
            <div className="esvs-section-card">
              <div className="esvs-section-header">
                <FileText size={16} color="white" fill="#0052ff" />
                <h3>Transaction History</h3>
              </div>
              <div className="esvs-summary-table">
                {(detail?.transactionHistory?.events || []).map((ev, idx) => (
                  <div className="esvs-st-row" key={`${ev.event}-${idx}`}>
                    <span className="esvs-st-label">
                      {ev.event} ({ev.actor})
                    </span>
                    <span className="esvs-st-val">
                      {ev.timestamp} • {ev.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'Payment Details' && (
            <div className="esvs-section-card">
              <div className="esvs-section-header">
                <ShieldCheck size={16} color="white" fill="#0052ff" />
                <h3>Payment Details</h3>
              </div>
              <div className="esvs-summary-table">
                <div className="esvs-st-row">
                  <span className="esvs-st-label">Payment ID</span>
                  <span className="esvs-st-val">{pay?.paymentId || '-'}</span>
                </div>
                <div className="esvs-st-row">
                  <span className="esvs-st-label">Payment Method</span>
                  <span className="esvs-st-val">{pay?.paymentMethod || '-'}</span>
                </div>
                <div className="esvs-st-row">
                  <span className="esvs-st-label">Amount</span>
                  <span className="esvs-st-val">
                    {pay?.amount !== undefined ? `₹ ${formatInrCurrency(pay.amount)}` : '-'}
                  </span>
                </div>
                <div className="esvs-st-row">
                  <span className="esvs-st-label">Gateway Reference</span>
                  <span className="esvs-st-val">{pay?.gatewayRef || '-'}</span>
                </div>
                <div className="esvs-st-row">
                  <span className="esvs-st-label">Status</span>
                  <span className="esvs-st-val badge-green-light">{pay?.status || '-'}</span>
                </div>
                <div className="esvs-st-row">
                  <span className="esvs-st-label">Paid At</span>
                  <span className="esvs-st-val">{pay?.paidAt || '-'}</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Share Details' && (
            <div className="esvs-section-card">
              <div className="esvs-section-header">
                <Lock size={16} color="white" fill="#0052ff" />
                <h3>Share Details</h3>
              </div>
              <div className="esvs-summary-table">
                <div className="esvs-st-row">
                  <span className="esvs-st-label">Lock ID</span>
                  <span className="esvs-st-val">{share?.lockId || '-'}</span>
                </div>
                <div className="esvs-st-row">
                  <span className="esvs-st-label">Transfer ID</span>
                  <span className="esvs-st-val">{share?.transferId || '-'}</span>
                </div>
                <div className="esvs-st-row">
                  <span className="esvs-st-label">ISIN</span>
                  <span className="esvs-st-val">{share?.isin || '-'}</span>
                </div>
                <div className="esvs-st-row">
                  <span className="esvs-st-label">Shares</span>
                  <span className="esvs-st-val">
                    {share?.shares !== undefined ? formatIndianNumber(share.shares) : '-'}
                  </span>
                </div>
                <div className="esvs-st-row">
                  <span className="esvs-st-label">From Demat</span>
                  <span className="esvs-st-val">{share?.fromDemat || '-'}</span>
                </div>
                <div className="esvs-st-row">
                  <span className="esvs-st-label">To Demat</span>
                  <span className="esvs-st-val">{share?.toDemat || '-'}</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Settlement Details' && (
            <div className="esvs-section-card">
              <div className="esvs-section-header">
                <Landmark size={16} color="white" fill="#0052ff" />
                <h3>Settlement Details</h3>
              </div>
              <div className="esvs-summary-table">
                <div className="esvs-st-row">
                  <span className="esvs-st-label">Settlement ID</span>
                  <span className="esvs-st-val">{setl?.settlementId || '-'}</span>
                </div>
                <div className="esvs-st-row">
                  <span className="esvs-st-label">Payout Amount</span>
                  <span className="esvs-st-val">
                    {setl?.payoutAmount !== undefined ? `₹ ${formatInrCurrency(setl.payoutAmount)}` : '-'}
                  </span>
                </div>
                <div className="esvs-st-row">
                  <span className="esvs-st-label">Payout Bank</span>
                  <span className="esvs-st-val">{setl?.payoutBank || '-'}</span>
                </div>
                <div className="esvs-st-row">
                  <span className="esvs-st-label">Reference No</span>
                  <span className="esvs-st-val">{setl?.referenceNo || '-'}</span>
                </div>
                <div className="esvs-st-row">
                  <span className="esvs-st-label">Completed At</span>
                  <span className="esvs-st-val">{setl?.completedAt || '-'}</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Documents' && (
            <div className="esvs-section-card">
              <div className="esvs-section-header">
                <FileText size={16} color="white" fill="#0052ff" />
                <h3>Escrow Documents</h3>
              </div>
              <div className="esvs-progress-list">
                {(detail?.documents || []).map((doc) => (
                  <div className="esvs-pl-item" key={doc.name}>
                    <div className="esvs-pl-icon">
                      <FileText size={14} color="white" />
                    </div>
                    <div className="esvs-pl-info">
                      <h4>{doc.name}</h4>
                      <p>
                        {doc.size} • {doc.date}
                      </p>
                    </div>
                    <button
                      className="esvs-pl-btn"
                      onClick={() =>
                        handleDownload(
                          doc.downloadUrl,
                          `${doc.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}_${activeEscrowId || 'document'}.pdf`
                        )
                      }
                    >
                      Download
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EscrowStatusViewScreen;