import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Header from '../../components/Header';
import {
  Home,
  ChevronRight,
  CheckCircle,
  ArrowLeft,
  FileText,
  Download,
  Printer,
  User,
} from 'lucide-react';
import '../../style/escrowsettlementstyle/settlementconfirmation.css';
import logoFull from '../../assets/images/logo-full.png';
import {
  downloadAuthenticatedTradeFile,
  fetchSettlementConfirmation,
  formatIndianNumber,
  formatInrCurrency,
  resolveEscrowId,
  resolveSettlementId,
  type SettlementConfirmationDto,
} from './escrowApi';

const stepIcons = [
  <svg key="1" width="22" height="22" fill="none" viewBox="0 0 24 24">
    <path
      d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M8 10v11M12 10v11M16 10v11M20 10v11"
      stroke="#059669"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>,
  <svg key="2" width="22" height="22" fill="none" viewBox="0 0 24 24">
    <rect x="2" y="5" width="20" height="14" rx="2" stroke="#059669" strokeWidth="1.8" />
    <path d="M2 10h20" stroke="#059669" strokeWidth="1.8" />
    <path d="M6 15h4" stroke="#059669" strokeWidth="1.8" strokeLinecap="round" />
  </svg>,
  <svg key="3" width="22" height="22" fill="none" viewBox="0 0 24 24">
    <rect x="5" y="11" width="14" height="10" rx="2" stroke="#059669" strokeWidth="1.8" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" stroke="#059669" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="12" cy="16" r="1.5" fill="#059669" />
  </svg>,
  <svg key="4" width="22" height="22" fill="none" viewBox="0 0 24 24">
    <path
      d="M16 7l4 4-4 4M8 17l-4-4 4-4"
      stroke="#059669"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M20 11H4" stroke="#059669" strokeWidth="1.8" strokeLinecap="round" />
  </svg>,
  <svg key="5" width="22" height="22" fill="none" viewBox="0 0 24 24">
    <path
      d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"
      stroke="#059669"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <line x1="4" y1="22" x2="4" y2="15" stroke="#059669" strokeWidth="1.8" strokeLinecap="round" />
  </svg>,
];

const confettiDots = [
  { top: '10%', left: '8%', bg: '#fbbf24' },
  { top: '18%', left: '20%', bg: '#f87171' },
  { top: '8%', left: '80%', bg: '#34d399' },
  { top: '20%', left: '90%', bg: '#60a5fa' },
  { top: '70%', left: '5%', bg: '#a78bfa' },
  { top: '75%', left: '85%', bg: '#f472b6' },
  { top: '60%', left: '15%', bg: '#34d399' },
  { top: '55%', left: '88%', bg: '#fbbf24' },
];

const SettlementConfirmation: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const locState = location.state as { settlementId?: string; escrowId?: string } | null;
  const settlementId = resolveSettlementId(locState, searchParams);
  const escrowId = resolveEscrowId(locState, searchParams);

  const [data, setData] = useState<SettlementConfirmationDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadConfirmation = useCallback(async () => {
    setError(null);
    try {
      const resp = await fetchSettlementConfirmation({ settlementId, escrowId });
      setData(resp);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load settlement confirmation.');
    }
  }, [settlementId, escrowId]);

  useEffect(() => {
    loadConfirmation();
  }, [loadConfirmation]);

  const handleDownload = async (downloadUrl: string, title: string) => {
    setError(null);
    try {
      const safeName = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}_${data?.settlementId || settlementId}.pdf`;
      await downloadAuthenticatedTradeFile(downloadUrl, safeName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download settlement document.');
    }
  };

  const sd = data?.settlementDetails;
  const success = data?.successDetails;
  const steps = data?.progressSteps || [];
  const docs = data?.documents || [];

  return (
    <div className="sc-page">
      <Header />
      <div className="sc-content">
        {/* Breadcrumb */}
        <div className="sc-breadcrumb">
          <Home size={13} />
          <ChevronRight size={13} />
          <span className="link" onClick={() => navigate('/escrow')}>
            Escrow & Settlement
          </span>
          <span className="sep">
            <ChevronRight size={13} />
          </span>
          <span className="link" onClick={() => navigate('/escrow/settlement')}>
            Settlement
          </span>
          <span className="sep">
            <ChevronRight size={13} />
          </span>
          <span className="active">Settlement Confirmation</span>
        </div>

        {/* Top Row */}
        <div className="sc-top-row">
          <div className="sc-header">
            <h1>Settlement Confirmation</h1>
            <p>The escrow transaction has been successfully settled.</p>
          </div>
          <button className="sc-btn-history" onClick={() => navigate('/transactions')}>
            <ArrowLeft size={14} /> View in Transaction History
          </button>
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

        {/* Progress Stepper */}
        <div className="sc-stepper-card">
          <div className="sc-tick-row">
            <div className="sc-tick-line" />
            {(steps.length > 0 ? steps : [0, 1, 2, 3, 4]).map((_, i) => (
              <div className="sc-tick-dot" key={i}>
                <CheckCircle size={26} color="white" fill="#10b981" />
              </div>
            ))}
          </div>
          <div className="sc-steps-row">
            {steps.map((step, i) => (
              <div className="sc-step-item" key={step.stepNumber}>
                <div className="sc-step-large-icon">{stepIcons[i] || stepIcons[4]}</div>
                <div className="sc-step-body">
                  <h4>{step.title}</h4>
                  <p>{step.status}</p>
                  <span>{step.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main Grid */}
        <div className="sc-main-grid">
          {/* Left: Settlement Details */}
          <div>
            <div className="sc-card">
              <div className="sc-card-header">
                <div className="icon-box">
                  <FileText size={13} color="white" />
                </div>
                <h3>Settlement Details</h3>
              </div>
              <table className="sc-details-table">
                <tbody>
                  <tr>
                    <td>Settlement ID</td>
                    <td className="text-blue">{sd?.settlementId || settlementId}</td>
                  </tr>
                  <tr>
                    <td>Escrow ID</td>
                    <td className="text-blue">{sd?.escrowId || escrowId}</td>
                  </tr>
                  <tr>
                    <td>Trade ID</td>
                    <td className="text-blue">{sd?.tradeId || '-'}</td>
                  </tr>
                  <tr>
                    <td>Company</td>
                    <td>
                      <div className="text-company">
                        <img src={logoFull} alt="logo" />
                        {sd?.companyName || '-'}
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td>From (Seller)</td>
                    <td className="text-blue">{sd?.fromSeller || '-'}</td>
                  </tr>
                  <tr>
                    <td>To (Buyer)</td>
                    <td className="text-blue">{sd?.toBuyer || '-'}</td>
                  </tr>
                  <tr>
                    <td>ISIN</td>
                    <td>{sd?.isin || '-'}</td>
                  </tr>
                  <tr>
                    <td>Quantity (Shares)</td>
                    <td>{sd?.quantity !== undefined ? formatIndianNumber(sd.quantity) : '-'}</td>
                  </tr>
                  <tr>
                    <td>Price per Share</td>
                    <td>
                      {sd?.pricePerShare !== undefined
                        ? `₹ ${formatInrCurrency(sd.pricePerShare)}`
                        : '-'}
                    </td>
                  </tr>
                  <tr>
                    <td>Total Amount</td>
                    <td className="text-amount">
                      {sd?.totalAmount !== undefined ? `₹ ${formatInrCurrency(sd.totalAmount)}` : '-'}
                    </td>
                  </tr>
                  <tr>
                    <td>Transfer Date</td>
                    <td>{sd?.transferDate || '-'}</td>
                  </tr>
                  <tr>
                    <td>Settlement Date</td>
                    <td>{sd?.settlementDate || '-'}</td>
                  </tr>
                  <tr>
                    <td>Settlement Status</td>
                    <td>
                      <span className="badge-completed">{sd?.settlementStatus || 'Completed'}</span>
                    </td>
                  </tr>
                  <tr>
                    <td>Settlement Reference No.</td>
                    <td>{sd?.settlementReferenceNo || '-'}</td>
                  </tr>
                  <tr>
                    <td>Clearing Corporation</td>
                    <td>{sd?.clearingCorporation || '-'}</td>
                  </tr>
                  <tr>
                    <td>Payment Reference No.</td>
                    <td>{sd?.paymentReferenceNo || '-'}</td>
                  </tr>
                  <tr>
                    <td>Created On</td>
                    <td>{sd?.createdOn || '-'}</td>
                  </tr>
                  <tr>
                    <td>Last Updated</td>
                    <td>{sd?.lastUpdated || '-'}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Column */}
          <div>
            {/* Unified Success Card */}
            <div className="sc-success-card">
              <div className="sc-success-banner">
                <div className="sc-confetti">
                  {confettiDots.map((d, i) => (
                    <div
                      key={i}
                      className="sc-dot"
                      style={{ top: d.top, left: d.left, backgroundColor: d.bg }}
                    />
                  ))}
                </div>
                <div className="sc-success-icon">
                  <CheckCircle size={30} color="white" strokeWidth={3} />
                </div>
                <h2>{success?.headline || 'Settlement Successful!'}</h2>
                <p>{success?.subheadline}</p>
                <div className="sc-trade-tag">
                  {success?.tagline || '"Trade Completed. Trust Delivered."'}
                </div>
              </div>

              <div className="sc-transfer-row">
                <div className="sc-transfer-box">
                  <div className="tb-top">
                    <div className="tb-avatar" style={{ background: '#eff6ff' }}>
                      <User size={14} color="#0052ff" />
                    </div>
                    <span className="tb-label">
                      {success?.buyerDelivery?.label || 'Buyer (Shares Received)'}
                    </span>
                  </div>
                  <div className="tb-name">
                    {success?.buyerDelivery
                      ? `${success.buyerDelivery.memberName} (${success.buyerDelivery.memberId})`
                      : '-'}
                  </div>
                  <div className="tb-amount">
                    {success?.buyerDelivery?.sharesFormatted || '-'}
                  </div>
                  <span className="tb-tag green">
                    {success?.buyerDelivery?.statusMessage || 'Shares credited to demat account'}
                  </span>
                  <div className="tb-date">{success?.buyerDelivery?.timestamp || '-'}</div>
                </div>
                <div className="sc-transfer-divider" />
                <div className="sc-transfer-box">
                  <div className="tb-top">
                    <div className="tb-avatar" style={{ background: '#ecfdf5' }}>
                      <User size={14} color="#059669" />
                    </div>
                    <span className="tb-label">
                      {success?.sellerPayment?.label || 'Seller (Payment Received)'}
                    </span>
                  </div>
                  <div className="tb-name">
                    {success?.sellerPayment
                      ? `${success.sellerPayment.memberName} (${success.sellerPayment.memberId})`
                      : '-'}
                  </div>
                  <div className="tb-amount">
                    {success?.sellerPayment?.amountFormatted || '-'}
                  </div>
                  <span className="tb-tag green">
                    {success?.sellerPayment?.statusMessage || 'Funds credited to bank account'}
                  </span>
                  <div className="tb-date">{success?.sellerPayment?.timestamp || '-'}</div>
                </div>
              </div>
            </div>

            {/* Documents */}
            <div className="sc-card" style={{ marginTop: 16 }}>
              <div className="sc-card-header">
                <div className="icon-box">
                  <FileText size={13} color="white" />
                </div>
                <h3>Documents</h3>
                <span
                  className="view-all"
                  style={{ cursor: 'pointer' }}
                  onClick={() => navigate('/escrow/status/view', { state: { escrowId, tab: 'Documents' } })}
                >
                  View All
                </span>
              </div>
              <div className="sc-doc-list">
                {docs.map((doc) => (
                  <div className="sc-doc-row" key={doc.id}>
                    <div className="sc-doc-info">
                      <div className="sc-doc-icon">
                        <FileText size={15} color="#0052ff" />
                      </div>
                      <div>
                        <div className="sc-doc-name">{doc.title}</div>
                        <div className="sc-doc-meta">
                          {doc.fileFormat} · {doc.fileSize}
                        </div>
                      </div>
                    </div>
                    <button
                      className="sc-btn-download"
                      onClick={() => handleDownload(doc.downloadUrl, doc.title)}
                    >
                      <Download size={12} /> Download
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Action Buttons */}
        <div className="sc-bottom-actions">
          <button className="sc-btn-secondary" onClick={() => window.print()}>
            <Printer size={14} /> Print Confirmation
          </button>
          <button
            className="sc-btn-secondary"
            onClick={() =>
              handleDownload(
                docs[0]?.downloadUrl ||
                  `/api/v1/escrow/settlement/${encodeURIComponent(data?.settlementId || settlementId)}/documents/settlement-letter`,
                'settlement-summary'
              )
            }
          >
            <Download size={14} /> Download Summary
          </button>
          <button className="sc-btn-primary" onClick={() => navigate('/escrow')}>
            <ArrowLeft size={14} /> Back to Escrow Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettlementConfirmation;
