import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Header from '../../components/Header';
import { ChevronRight, ArrowLeft, Check, FileText, Download, TrendingUp, Star } from 'lucide-react';
import { FaRupeeSign, FaClock } from 'react-icons/fa';
import '../../style/escrowsettlementstyle/SettlementCompleted.css';
import logoFull from '../../assets/images/logo-full.png';
import companyLogo from '../../assets/images/logo-icon.png';
import {
  downloadAuthenticatedTradeFile,
  type EscrowPipelineDto,
  fetchEscrowPipeline,
  formatIndianNumber,
  formatInrCurrency,
  rememberSettlementId,
  resolveEscrowId,
} from './escrowApi';

const SettlementCompleted: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const escrowId = resolveEscrowId(
    location.state as { escrowId?: string; id?: string } | null,
    searchParams
  );

  const [pipeline, setPipeline] = useState<EscrowPipelineDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadPipeline = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchEscrowPipeline(escrowId, 'COMPLETED');
      setPipeline(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load settlement summary.');
    }
  }, [escrowId]);

  useEffect(() => {
    loadPipeline();
  }, [loadPipeline]);

  const summary = pipeline?.summary;
  const sc = pipeline?.settlementCompleted;
  const settlementId = sc?.settlementId || 'SET250918001';
  const completedParts = (sc?.completedOn || '').split(',');

  const handleDownloadDocuments = async () => {
    setError(null);
    try {
      await downloadAuthenticatedTradeFile(
        `/api/v1/escrow/settlement/${encodeURIComponent(settlementId)}/documents/settlement-letter`,
        `settlement-letter_${settlementId}.pdf`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download settlement document.');
    }
  };

  const handleViewTradeDetails = () => {
    rememberSettlementId(settlementId);
    const targetTradeId = summary?.tradeId ? String(summary.tradeId) : '';
    const navState = {
      tradeId: summary?.tradeId,
      settlementId,
      escrowId,
    };

    if (targetTradeId) {
      navigate(`/portfolio/trade-details/${encodeURIComponent(targetTradeId)}`, {
        state: navState,
      });
    } else {
      navigate('/portfolio/trade-details', { state: navState });
    }
  };

  return (
    <div className="settlement-completed-container">
      <Header />

      <div className="sc-content">
        <div className="sc-top-bar">
          <button
            className="sc-back-btn"
            onClick={() => navigate('/escrow/details', { state: { escrowId } })}
          >
            <ArrowLeft size={16} /> Back to Escrow Details
          </button>
        </div>

        <div className="sc-header">
          <h1 className="sc-title">Settlement Completed</h1>
          <p className="sc-subtitle">
            The trade has been successfully settled. Funds have been released to the seller.
          </p>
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

        <div className="sc-progress-bar">
          {(pipeline?.topStepper && pipeline.topStepper.length > 0
            ? pipeline.topStepper
            : [
                { stepNumber: 1, title: 'Fund Escrow', subtext: 'Payment Completed', status: 'COMPLETED' },
                { stepNumber: 2, title: 'Payment Verification', subtext: 'Payment Confirmed', status: 'COMPLETED' },
                { stepNumber: 3, title: 'Share Lock', subtext: 'Shares Locked', status: 'COMPLETED' },
                { stepNumber: 4, title: 'Share Transfer', subtext: 'Transfer Completed', status: 'COMPLETED' },
                { stepNumber: 5, title: 'Settlement', subtext: 'Funds Released', status: 'COMPLETED' },
              ]
          ).map((step) => (
            <div className="sc-step" key={step.stepNumber}>
              <div className="sc-step-icon">
                <Check size={16} />
              </div>
              <div className="sc-step-info">
                <span className="sc-step-title">{step.title}</span>
                <span className="sc-step-desc">{step.subtext}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="sc-main-layout">
          <div className="sc-left-col">
            <div className="sc-success-card">
              <div className="sc-success-icon-container">
                <div className="sc-success-icon">
                  <Check size={40} />
                </div>
                <div className="confetti-dot confetti-1"></div>
                <div className="confetti-dot confetti-2"></div>
                <div className="confetti-dot confetti-3"></div>
                <div className="confetti-dot confetti-4"></div>
                <div className="confetti-dot confetti-5"></div>
                <div className="confetti-dot confetti-6"></div>
              </div>

              <h2 className="sc-success-title">Trade Successfully Completed!</h2>
              <p className="sc-success-desc">
                The shares have been transferred and the funds have been released to the seller.
                <br />
                This transaction is now closed.
              </p>

              <div className="sc-success-alert">
                <div className="sc-alert-title">Thank you for trading on Atirath Internal Market</div>
                <div className="sc-alert-desc">
                  Your transaction has been completed successfully and recorded in our system.
                </div>
              </div>

              <div className="sc-stats-grid">
                <div className="sc-stat-card">
                  <TrendingUp className="sc-stat-icon" size={24} />
                  <div className="sc-stat-value">
                    {sc?.sharesTraded !== undefined ? formatIndianNumber(sc.sharesTraded) : '-'}
                  </div>
                  <div className="sc-stat-label">Shares Traded</div>
                </div>
                <div className="sc-stat-card">
                  <FaRupeeSign className="sc-stat-icon" size={24} />
                  <div className="sc-stat-value">
                    {sc?.totalTradeValue !== undefined
                      ? `₹ ${formatIndianNumber(Math.round(sc.totalTradeValue))}`
                      : '-'}
                  </div>
                  <div className="sc-stat-label">Total Trade Value</div>
                </div>
                <div className="sc-stat-card">
                  <FaClock className="sc-stat-icon" size={24} />
                  <div className="sc-stat-value" style={{ fontSize: '15px' }}>
                    {completedParts[0]?.trim() || sc?.completedOn || '-'}
                  </div>
                  <div className="sc-stat-label">
                    Completed On
                    {completedParts[1] ? (
                      <>
                        <br />
                        {completedParts[1].trim()}
                      </>
                    ) : null}
                  </div>
                </div>
                <div className="sc-stat-card">
                  <FileText className="sc-stat-icon" size={24} />
                  <div className="sc-stat-value" style={{ fontSize: '14px' }}>
                    {settlementId}
                  </div>
                  <div className="sc-stat-label">Settlement ID</div>
                </div>
              </div>

              <div className="sc-whats-next">
                <div className="sc-whats-next-icon">
                  <Star size={18} fill="#3b82f6" />
                </div>
                <div className="sc-whats-next-content">
                  <div className="sc-whats-next-title">What's Next?</div>
                  <ul className="sc-whats-next-list">
                    {(sc?.whatsNext || []).map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="sc-actions-row">
                <button className="sc-btn sc-btn-primary" onClick={handleViewTradeDetails}>
                  <FileText size={16} /> View Trade Details
                </button>
                <button className="sc-btn sc-btn-outline" onClick={handleDownloadDocuments}>
                  <Download size={16} /> Download Documents <ChevronRight size={16} />
                </button>
                <button className="sc-btn sc-btn-outline" onClick={() => navigate('/portfolio')}>
                  <TrendingUp size={16} /> Go to Portfolio
                </button>
              </div>
            </div>
          </div>

          <div className="sc-right-col">
            <div className="sc-side-card">
              <div className="sc-card-header">
                <FileText size={18} color="#3b82f6" />
                <span className="sc-card-title">Escrow Summary</span>
              </div>
              <div className="sc-details-list">
                <div className="sc-detail-item">
                  <span className="sc-detail-label">Escrow ID</span>
                  <span className="sc-detail-value">
                    {summary?.escrowId || escrowId}
                    <span className="sc-badge success">Completed</span>
                  </span>
                </div>
                <div className="sc-detail-item">
                  <span className="sc-detail-label">Trade ID</span>
                  <span className="sc-detail-value">{summary?.tradeId || '-'}</span>
                </div>
                <div className="sc-detail-item">
                  <span className="sc-detail-label">Negotiation ID</span>
                  <span className="sc-detail-value">{summary?.negotiationId || '-'}</span>
                </div>
                <div className="sc-detail-item">
                  <span className="sc-detail-label">Company</span>
                  <span className="sc-detail-value sc-company-info">
                    <img src={companyLogo} alt="Logo" className="sc-company-logo" />
                    {summary ? `${summary.companyName} (${summary.companySymbol})` : '-'}
                  </span>
                </div>
                <div className="sc-detail-item">
                  <span className="sc-detail-label">Buyer (You)</span>
                  <span className="sc-detail-value">{summary?.buyerName || '-'}</span>
                </div>
                <div className="sc-detail-item">
                  <span className="sc-detail-label">Seller</span>
                  <span className="sc-detail-value">{summary?.sellerName || '-'}</span>
                </div>
                <div className="sc-detail-item">
                  <span className="sc-detail-label">Quantity (Shares)</span>
                  <span className="sc-detail-value">
                    {summary?.quantity !== undefined ? formatIndianNumber(summary.quantity) : '-'}
                  </span>
                </div>
                <div className="sc-detail-item">
                  <span className="sc-detail-label">Price per Share</span>
                  <span className="sc-detail-value">
                    {summary?.pricePerShare !== undefined
                      ? `₹ ${formatInrCurrency(summary.pricePerShare)}`
                      : '-'}
                  </span>
                </div>
                <div className="sc-detail-item highlight-total">
                  <span className="sc-detail-label">Total Trade Value</span>
                  <span className="sc-detail-value total">
                    {summary?.totalEscrowAmountFormatted || '-'}
                  </span>
                </div>
              </div>
            </div>

            <div className="sc-side-card">
              <div className="sc-card-header">
                <Check size={18} color="#3b82f6" />
                <span className="sc-card-title">Settlement Details</span>
              </div>
              <div className="sc-details-list">
                <div className="sc-detail-item">
                  <span className="sc-detail-label">Settlement ID</span>
                  <span className="sc-detail-value">{sc?.settlementId || '-'}</span>
                </div>
                <div className="sc-detail-item">
                  <span className="sc-detail-label">Settlement Date & Time</span>
                  <span className="sc-detail-value">{sc?.settlementDateTime || '-'}</span>
                </div>
                <div className="sc-detail-item">
                  <span className="sc-detail-label">Payout Amount</span>
                  <span className="sc-detail-value">
                    {sc?.payoutAmount !== undefined ? `₹ ${formatInrCurrency(sc.payoutAmount)}` : '-'}
                  </span>
                </div>
                <div className="sc-detail-item">
                  <span className="sc-detail-label">Payout Bank Account</span>
                  <span className="sc-detail-value" style={{ textAlign: 'right' }}>
                    {sc?.payoutBankAccount || '-'}
                  </span>
                </div>
                <div className="sc-detail-item">
                  <span className="sc-detail-label">Status</span>
                  <span className="sc-detail-value">
                    <span className="sc-badge success">{sc?.status || 'Completed'}</span>
                  </span>
                </div>
                <div className="sc-detail-item">
                  <span className="sc-detail-label">Reference No.</span>
                  <span className="sc-detail-value">{sc?.referenceNo || '-'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettlementCompleted;