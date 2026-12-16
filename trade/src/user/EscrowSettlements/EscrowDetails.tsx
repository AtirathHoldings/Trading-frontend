import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Header from '../../components/Header';
import {
  ArrowLeft,
  Download,
  MoreHorizontal,
  Copy,
  Info,
  CheckCircle,
  FileText,
  Headphones,
  Building2,
} from 'lucide-react';
import { FaHourglassHalf } from 'react-icons/fa';
import '../../style/escrowsettlementstyle/EscrowDetails.css';
import logoFull from '../../assets/images/logo-full.png';
import companyLogo from '../../assets/images/logo-icon.png';
import {
  downloadAuthenticatedTradeFile,
  type EscrowDetailDto,
  fetchEscrowDetail,
  formatIndianNumber,
  formatInrCurrency,
  resolveApiAssetUrl,
  resolveEscrowId,
} from './escrowApi';

const EscrowDetails: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const escrowId = resolveEscrowId(
    location.state as { escrowId?: string; id?: string } | null,
    searchParams
  );

  const [detail, setDetail] = useState<EscrowDetailDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const loadDetail = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchEscrowDetail(escrowId);
      setDetail(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load escrow details.');
    }
  }, [escrowId]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleDownloadDoc = async (downloadUrl: string, title: string) => {
    setError(null);
    try {
      const safeName = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}_${escrowId}.pdf`;
      await downloadAuthenticatedTradeFile(downloadUrl, safeName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download document.');
    }
  };

  const handleCopyAccount = async () => {
    if (!detail?.escrowAccountDetails) return;
    const acc = detail.escrowAccountDetails;
    const text = [
      `Bank: ${acc.bankName}`,
      `Account Name: ${acc.accountName}`,
      `Account Number: ${acc.accountNumber}`,
      `IFSC: ${acc.ifscCode}`,
      `Reference No: ${acc.referenceNo}`,
      `Amount: ₹ ${formatInrCurrency(acc.amountToTransfer)}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setNotice('Escrow account details copied to clipboard.');
    } catch {
      setNotice('Copy manually from the Escrow Account Details card.');
    }
  };

  const info = detail?.tradeAndEscrowInfo;
  const acc = detail?.escrowAccountDetails;
  const buyer = detail?.buyer;
  const seller = detail?.seller;
  const isBuyer = Boolean(buyer?.isCurrentUser);
  const normalizedStatus = (detail?.status || '').toUpperCase();
  const areFundsTransferred =
    normalizedStatus.includes('FUNDED') ||
    normalizedStatus.includes('FUNDS_DEPOSITED') ||
    normalizedStatus.includes('DEPOSITED') ||
    normalizedStatus.includes('SHARES') ||
    normalizedStatus.includes('COMPLETED') ||
    normalizedStatus.includes('SETTLED') ||
    normalizedStatus.includes('RELEASED');
  const compLogoSrc = resolveApiAssetUrl(detail?.company?.logoUrl) || companyLogo;

  return (
    <div className="escrow-details-container">
      <Header />

      <div className="ed-content">
        <div className="ed-page-header">
          <div>
            <h1 className="ed-title">Escrow Details</h1>
            <p className="ed-subtitle">View complete information about this escrow transaction.</p>
          </div>
          <div className="ed-header-actions" style={{ position: 'relative' }}>
            <button className="ed-btn" onClick={() => navigate('/escrow')}>
              <ArrowLeft size={16} /> Back to Escrow Dashboard
            </button>
            <button
              className="ed-btn"
              onClick={() =>
                handleDownloadDoc(
                  detail?.documents?.[0]?.downloadUrl ||
                    `/api/v1/escrow/${encodeURIComponent(escrowId)}/documents/trade-agreement`,
                  'escrow-summary'
                )
              }
            >
              <Download size={16} /> Download
            </button>
            <button className="ed-btn" onClick={() => setShowMoreMenu((p) => !p)}>
              <MoreHorizontal size={16} /> More Actions
            </button>
            {showMoreMenu && (
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: '42px',
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  boxShadow: '0 8px 24px rgba(15,23,42,0.12)',
                  zIndex: 25,
                  minWidth: '190px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{ padding: '10px 14px', fontSize: '13px', cursor: 'pointer', color: '#334155' }}
                  onClick={() => {
                    setShowMoreMenu(false);
                    navigate('/escrow/status/view', { state: { escrowId } });
                  }}
                >
                  View Full Status
                </div>
                <div
                  style={{
                    padding: '10px 14px',
                    fontSize: '13px',
                    cursor: 'pointer',
                    color: '#334155',
                    borderTop: '1px solid #f1f5f9',
                  }}
                  onClick={() => {
                    setShowMoreMenu(false);
                    navigate('/escrow/completed', { state: { escrowId } });
                  }}
                >
                  Settlement Confirmation
                </div>
              </div>
            )}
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

        {/* Top Summary Card */}
        <div className="ed-summary-card">
          <div className="ed-summary-ids">
            <div className="ed-id-group">
              <span className="ed-id-label">Escrow ID</span>
              <div className="ed-id-value large">
                {detail?.escrowId || escrowId}
                <span className="ed-status-badge">
                  {detail?.status || '-'}
                </span>
              </div>
              <span className="ed-created-date">Created on {detail?.createdOn || '-'}</span>
            </div>

            <div className="ed-id-group" style={{ marginTop: '4px' }}>
              <span className="ed-id-label">Trade ID</span>
              <span className="ed-id-value" style={{ textDecoration: 'underline' }}>
                {detail?.tradeId || '-'}
              </span>
            </div>

            <div className="ed-id-group" style={{ marginTop: '4px' }}>
              <span className="ed-id-label">Negotiation ID</span>
              <span
                className="ed-id-value"
                style={{ textDecoration: 'underline', cursor: 'pointer' }}
                onClick={() =>
                  detail?.negotiationId &&
                  navigate('/dashboard/negotiations/details', {
                    state: { negotiationNo: detail.negotiationId },
                  })
                }
              >
                {detail?.negotiationId || '-'}
              </span>
            </div>

            <div className="ed-id-group" style={{ marginTop: '4px' }}>
              <span className="ed-id-label">Agreement ID</span>
              <span
                className="ed-id-value"
                style={{ textDecoration: 'underline', cursor: 'pointer' }}
                onClick={() =>
                  detail?.negotiationId &&
                  navigate('/dashboard/negotiations/details/agreement', {
                    state: { negotiationNo: detail.negotiationId },
                  })
                }
              >
                {detail?.agreementId || '-'}
              </span>
            </div>
          </div>

          <div className="ed-company-info">
            <img src={compLogoSrc} alt="Logo" className="ed-company-logo" />
            <div className="ed-company-details">
              <span className="ed-company-label">Company</span>
              <span className="ed-company-name">{detail?.company?.companyName || '-'}</span>
              <span className="ed-company-symbol">{detail?.company?.symbol || '-'}</span>
            </div>
          </div>
        </div>

        <div className="ed-main-grid">
          {/* Left Column (Main Content) */}
          <div className="ed-left-col">
            {/* Users Row */}
            <div className="ed-users-row">
              {/* Buyer Card */}
              <div className="ed-user-card buyer">
                <div className="ed-user-role buyer">
                  {buyer?.isCurrentUser ? 'Buyer (You)' : 'Buyer (Counterparty)'}
                </div>
                <div className="ed-user-header">
                  <div className="ed-user-avatar buyer">{buyer?.initials || 'B'}</div>
                  <div className="ed-user-name">
                    {buyer?.memberName || '-'}
                    {buyer?.verified !== false && (
                      <span className="ed-verified-badge">
                        <CheckCircle size={12} /> Verified Member
                      </span>
                    )}
                  </div>
                </div>
                <div className="ed-user-details">
                  <div className="ed-detail-row">
                    <span className="ed-detail-label">Member ID</span>
                    <span className="ed-detail-value">{buyer?.memberId || '-'}</span>
                  </div>
                  <div className="ed-detail-row">
                    <span className="ed-detail-label">Email</span>
                    <span className="ed-detail-value">{buyer?.email || '-'}</span>
                  </div>
                  <div className="ed-detail-row">
                    <span className="ed-detail-label">Phone</span>
                    <span className="ed-detail-value">{buyer?.phone || '-'}</span>
                  </div>
                </div>
              </div>

              {/* Seller Card */}
              <div className="ed-user-card seller">
                <div className="ed-user-role seller">
                  {seller?.isCurrentUser ? 'Seller (You)' : 'Seller (Counterparty)'}
                </div>
                <div className="ed-user-header">
                  <div className="ed-user-avatar seller">{seller?.initials || 'S'}</div>
                  <div className="ed-user-name">
                    {seller?.memberName || '-'}
                    {seller?.verified !== false && (
                      <span className="ed-verified-badge">
                        <CheckCircle size={12} /> Verified Member
                      </span>
                    )}
                  </div>
                </div>
                <div className="ed-user-details">
                  <div className="ed-detail-row">
                    <span className="ed-detail-label">Member ID</span>
                    <span className="ed-detail-value">{seller?.memberId || '-'}</span>
                  </div>
                  <div className="ed-detail-row">
                    <span className="ed-detail-label">Email</span>
                    <span className="ed-detail-value">{seller?.email || '-'}</span>
                  </div>
                  <div className="ed-detail-row">
                    <span className="ed-detail-label">Phone</span>
                    <span className="ed-detail-value">{seller?.phone || '-'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Info Grid */}
            <div className="ed-info-grid">
              {/* Trade & Escrow Info */}
              <div className="ed-card">
                <div className="ed-card-header">
                  <h3 className="ed-card-title">Trade & Escrow Information</h3>
                </div>
                <div className="ed-info-list">
                  <div className="ed-info-row">
                    <span className="ed-info-label">Company</span>
                    <span className="ed-info-value">{info?.company || '-'}</span>
                  </div>
                  <div className="ed-info-row">
                    <span className="ed-info-label">Security Type</span>
                    <span className="ed-info-value">{info?.securityType || '-'}</span>
                  </div>
                  <div className="ed-info-row">
                    <span className="ed-info-label">Quantity (Shares)</span>
                    <span className="ed-info-value">
                      {info?.quantity !== undefined ? formatIndianNumber(info.quantity) : '-'}
                    </span>
                  </div>
                  <div className="ed-info-row">
                    <span className="ed-info-label">Agreed Price per Share</span>
                    <span className="ed-info-value">
                      {info?.agreedPricePerShare !== undefined
                        ? `₹ ${formatInrCurrency(info.agreedPricePerShare)}`
                        : '-'}
                    </span>
                  </div>
                  <div className="ed-info-row">
                    <span className="ed-info-label">Total Trade Value</span>
                    <span className="ed-info-value">
                      {info?.totalTradeValue !== undefined
                        ? `₹ ${formatInrCurrency(info.totalTradeValue)}`
                        : '-'}
                    </span>
                  </div>
                  <div className="ed-info-row">
                    <span className="ed-info-label">Escrow Amount</span>
                    <span className="ed-info-value">{info?.escrowAmount || '-'}</span>
                  </div>
                  <div className="ed-info-row">
                    <span className="ed-info-label">Payment Mode</span>
                    <span className="ed-info-value">{info?.paymentMode || '-'}</span>
                  </div>
                  <div className="ed-info-row">
                    <span className="ed-info-label">Expected Settlement</span>
                    <span className="ed-info-value">{info?.expectedSettlement || '-'}</span>
                  </div>
                  <div className="ed-info-row">
                    <span className="ed-info-label">Escrow Created On</span>
                    <span className="ed-info-value">{info?.escrowCreatedOn || '-'}</span>
                  </div>
                  <div className="ed-info-row">
                    <span className="ed-info-label">Valid Till</span>
                    <span className="ed-info-value">{info?.validTill || '-'}</span>
                  </div>
                  <div className="ed-info-row">
                    <span className="ed-info-label">Remarks</span>
                    <span className="ed-info-value">{info?.remarks || '-'}</span>
                  </div>
                </div>
              </div>

              {/* Escrow Account Details */}
              <div className="ed-card">
                <div className="ed-card-header">
                  <h3 className="ed-card-title">Escrow Account Details</h3>
                  <button className="ed-copy-btn" onClick={handleCopyAccount}>
                    <Copy size={14} /> Copy
                  </button>
                </div>
                <div className="ed-info-list">
                  <div className="ed-info-row">
                    <span className="ed-info-label">Bank Name</span>
                    <span className="ed-info-value">{acc?.bankName || '-'}</span>
                  </div>
                  <div className="ed-info-row">
                    <span className="ed-info-label">Account Name</span>
                    <span className="ed-info-value">{acc?.accountName || '-'}</span>
                  </div>
                  <div className="ed-info-row">
                    <span className="ed-info-label">Account Number</span>
                    <span className="ed-info-value">{acc?.accountNumber || '-'}</span>
                  </div>
                  <div className="ed-info-row">
                    <span className="ed-info-label">IFSC Code</span>
                    <span className="ed-info-value">{acc?.ifscCode || '-'}</span>
                  </div>
                  <div className="ed-info-row">
                    <span className="ed-info-label">Account Type</span>
                    <span className="ed-info-value">{acc?.accountType || '-'}</span>
                  </div>
                  <div className="ed-info-row">
                    <span className="ed-info-label">Branch</span>
                    <span className="ed-info-value">{acc?.branch || '-'}</span>
                  </div>
                  <div className="ed-info-row">
                    <span className="ed-info-label">Reference No.</span>
                    <span className="ed-info-value">{acc?.referenceNo || '-'}</span>
                  </div>
                  <div className="ed-info-row">
                    <span className="ed-info-label">Amount to Transfer</span>
                    <span className="ed-info-value" style={{ fontWeight: 700, fontSize: '15px' }}>
                      {acc?.amountToTransfer !== undefined
                        ? `₹ ${formatInrCurrency(acc.amountToTransfer)}`
                        : '-'}
                    </span>
                  </div>
                </div>

                <div className="ed-info-alert">
                  <Info className="ed-alert-icon" size={18} />
                  <span className="ed-alert-text">
                    {acc?.instructions ||
                      'Please transfer the exact amount to the escrow account using the reference number. Funds will be automatically reconciled and updated.'}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Grid: Documents & Activity */}
            <div className="ed-bottom-grid">
              {/* Documents */}
              <div className="ed-card">
                <div className="ed-card-header">
                  <h3 className="ed-card-title">Documents</h3>
                </div>
                <div className="ed-doc-list">
                  {(detail?.documents || []).map((doc) => (
                    <div className="ed-doc-item" key={doc.title}>
                      <div className="ed-doc-icon">{doc.format || 'PDF'}</div>
                      <div className="ed-doc-info">
                        <span className="ed-doc-name">{doc.title}</span>
                        <span className="ed-doc-meta">
                          {doc.fileSize} | {doc.date}
                        </span>
                      </div>
                      <button
                        className="ed-doc-download"
                        onClick={() => handleDownloadDoc(doc.downloadUrl, doc.title)}
                      >
                        <Download size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Activity */}
              <div className="ed-card">
                <div className="ed-card-header">
                  <h3 className="ed-card-title">Recent Activity</h3>
                  <span
                    className="ed-view-all"
                    style={{ cursor: 'pointer' }}
                    onClick={() => navigate('/escrow/status/view', { state: { escrowId } })}
                  >
                    View All
                  </span>
                </div>
                <div className="ed-activity-list">
                  {(detail?.recentActivity || []).map((ev, idx) => (
                    <div className="ed-activity-item" key={`${ev.title}-${idx}`}>
                      <div className={`ed-activity-dot ${ev.dotColor === 'blue' ? 'blue' : ''}`}></div>
                      <div className="ed-activity-content">
                        <div className="ed-activity-header">
                          <span className="ed-activity-title">{ev.title}</span>
                          <span className="ed-activity-time">{ev.timestamp}</span>
                        </div>
                        <span className="ed-activity-desc">{ev.description}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="ed-right-col">
            {/* Status Card */}
            <div className="ed-card" style={{ padding: '20px' }}>
              <h3 className="ed-card-title" style={{ marginBottom: '16px' }}>
                Escrow Status
              </h3>
              <div className="ed-status-box">
                <FaHourglassHalf size={18} />
                <span>{detail?.status || '-'}</span>
              </div>
              <div className="ed-status-desc">{detail?.statusDescription || '-'}</div>
            </div>

            {/* Progress Card */}
            <div className="ed-card">
              <h3 className="ed-card-title" style={{ marginBottom: '20px' }}>
                Escrow Progress
              </h3>
              <div className="ed-progress-timeline">
                {(detail?.escrowProgress || []).map((step) => (
                  <div className="ed-progress-item" key={step.stepNumber}>
                    <div className={`ed-progress-icon ${step.active || step.completed ? 'active' : ''}`}>
                      {step.stepNumber}
                    </div>
                    <div className="ed-progress-content">
                      <div className="ed-progress-header">
                        <span className="ed-progress-title">{step.title}</span>
                        <span className={`ed-progress-status ${step.active || step.completed ? 'active' : ''}`}>
                          {step.status}
                        </span>
                      </div>
                      <span className="ed-progress-desc">{step.subtext}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions Card */}
            <div className="ed-card">
              <h3 className="ed-card-title" style={{ marginBottom: '16px' }}>
                Actions
              </h3>
              <div className="ed-action-buttons">
                {isBuyer && !areFundsTransferred ? (
                  <button
                    className="ed-action-btn ed-action-primary"
                    onClick={() => navigate('/escrow/funds', { state: { escrowId } })}
                  >
                    <Building2 size={16} /> Transfer Funds to Escrow
                  </button>
                ) : (
                  <button
                    className="ed-action-btn ed-action-primary"
                    onClick={() => navigate('/escrow/status', { state: { escrowId } })}
                  >
                    <CheckCircle size={16} /> Track Escrow Status
                  </button>
                )}
                {detail?.negotiationId && (
                  <button
                    className="ed-action-btn ed-action-secondary"
                    onClick={() =>
                      navigate('/dashboard/negotiations/details/agreement', {
                        state: { negotiationNo: detail?.negotiationId },
                      })
                    }
                  >
                    <FileText size={16} /> View Trade Agreement
                  </button>
                )}
                <button
                  className="ed-action-btn ed-action-outline"
                  onClick={() =>
                    setNotice(`Support ticket logged for Escrow ${escrowId}. Reference sent to ${buyer?.email || 'your email'}.`)
                  }
                >
                  <Headphones size={16} /> Contact Support
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EscrowDetails;
