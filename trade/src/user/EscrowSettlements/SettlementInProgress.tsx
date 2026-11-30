import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Header from '../../components/Header';
import {
  ArrowLeft,
  Check,
  Hourglass,
  Settings,
  Info,
  FileText,
  CheckCircle2,
  Circle,
  ShieldCheck,
  Headphones,
} from 'lucide-react';
import '../../style/escrowsettlementstyle/SettlementInProgress.css';
import logoFull from '../../assets/images/logo-full.png';
import companyLogo from '../../assets/images/logo-icon.png';
import {
  type EscrowPipelineDto,
  fetchEscrowPipeline,
  formatIndianNumber,
  formatInrCurrency,
  resolveEscrowId,
  setEscrowPipelineStage,
} from './escrowApi';

const SettlementInProgress: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const escrowId = resolveEscrowId(
    location.state as { escrowId?: string; id?: string } | null,
    searchParams
  );

  const [pipeline, setPipeline] = useState<EscrowPipelineDto | null>(null);
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadPipeline = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchEscrowPipeline(escrowId, 'SETTLEMENT_IN_PROGRESS');
      setPipeline(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load settlement status.');
    }
  }, [escrowId]);

  useEffect(() => {
    loadPipeline();
  }, [loadPipeline]);

  useEffect(() => {
    if (step < 5) {
      const timer = window.setTimeout(() => setStep((prev) => prev + 1), 1200);
      return () => window.clearTimeout(timer);
    }
    let cancelled = false;
    setEscrowPipelineStage(escrowId, 'COMPLETED')
      .catch(() => null)
      .finally(() => {
        if (!cancelled) {
          navigate('/escrow/completed', { state: { escrowId } });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [step, escrowId, navigate]);

  const summary = pipeline?.summary;
  const sip = pipeline?.settlementInProgress;
  const sd = sip?.settlementDetails;
  const overall = sip?.overallProgress || [];
  const checklist = sip?.processingChecklist || [];
  const topSteps = pipeline?.topStepper || [];

  return (
    <div className="settlement-prog-container">
      <Header />

      <div className="sp-content">
        <div className="sp-top-bar">
          <button
            className="sp-back-btn"
            onClick={() => navigate('/escrow/share-transfer', { state: { escrowId } })}
          >
            <ArrowLeft size={16} /> Back to Share Transfer
          </button>
        </div>

        <div className="sp-header">
          <h1 className="sp-title">Settlement</h1>
          <p className="sp-subtitle">
            The shares have been transferred. We are now releasing the funds to the seller.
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

        {/* Top Progress Bar */}
        <div className="sp-progress-bar">
          {(topSteps.length > 0
            ? topSteps
            : [
                { stepNumber: 1, title: 'Fund Escrow', subtext: 'Payment Completed', status: 'COMPLETED' },
                { stepNumber: 2, title: 'Payment Verification', subtext: 'Payment Confirmed', status: 'COMPLETED' },
                { stepNumber: 3, title: 'Share Lock', subtext: 'Shares Locked', status: 'COMPLETED' },
                { stepNumber: 4, title: 'Share Transfer', subtext: 'Transfer Completed', status: 'COMPLETED' },
                { stepNumber: 5, title: 'Settlement', subtext: 'Funds release to seller', status: 'ACTIVE' },
              ]
          ).map((s) => (
            <div className="sp-step" key={s.stepNumber}>
              <div className={`sp-step-icon ${s.status === 'ACTIVE' ? 'active' : ''}`}>
                {s.status === 'COMPLETED' ? <Check size={16} /> : s.stepNumber}
              </div>
              <div className="sp-step-info">
                <span className="sp-step-title">{s.title}</span>
                <span className="sp-step-desc">{s.subtext}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="sp-main-layout">
          {/* Left Column */}
          <div className="sp-left-col">
            <div className="sp-card">
              <div className="sp-status-header">
                <div className="sp-status-title-area">
                  <div className="sp-status-icon">
                    <Hourglass size={24} />
                  </div>
                  <div className="sp-status-text">
                    <h2>Settlement in Progress</h2>
                    <p>
                      The shares have been successfully transferred to the buyer. We are now processing
                      the release of funds to the seller.
                    </p>
                  </div>
                </div>
                <div className="sp-estimate-box">
                  <span className="sp-est-label">Estimated Settlement Time</span>
                  <span className="sp-est-time">
                    {sip?.estimatedSettlementTime || '10-30 minutes'}
                  </span>
                  <span className="sp-est-desc">
                    You will be notified once the settlement is completed.
                  </span>
                </div>
              </div>

              {/* Horizontal Timeline */}
              <div className="sp-hz-timeline">
                {(overall.length > 0
                  ? overall
                  : [
                      { title: 'Payment Completed', timestamp: '', status: 'COMPLETED' },
                      { title: 'Payment Verified', timestamp: '', status: 'COMPLETED' },
                      { title: 'Shares Locked', timestamp: '', status: 'COMPLETED' },
                      { title: 'Share Transfer Completed', timestamp: '', status: 'COMPLETED' },
                      { title: 'Settlement', timestamp: 'In Progress', status: 'IN_PROGRESS' },
                    ]
                ).map((item, idx) => (
                  <div className="sp-hz-item" key={idx}>
                    <div
                      className={`sp-hz-icon ${item.status === 'IN_PROGRESS' ? 'active' : ''}`}
                    >
                      {item.status === 'COMPLETED' ? <Check size={14} /> : null}
                    </div>
                    <div className="sp-hz-title">{item.title}</div>
                    <div className="sp-hz-time">{item.timestamp || '-'}</div>
                  </div>
                ))}
              </div>

              {/* Processing Details Box */}
              <div className="sp-processing-box">
                <div className="sp-proc-header">
                  <Settings className="sp-proc-icon" size={32} />
                  <div>
                    <h3 className="sp-proc-title">Processing Settlement...</h3>
                    <p className="sp-proc-desc">
                      We are releasing the funds from escrow to the seller's bank account. This usually
                      takes a few minutes.
                    </p>
                  </div>
                </div>
                <div className="sp-proc-list">
                  {checklist.map((item, idx) => {
                    const done = step > idx || item.status === 'COMPLETED';
                    const active = !done && step === idx;
                    return (
                      <div className="sp-proc-item" key={item.title}>
                        <div className="sp-proc-left">
                          <div
                            className={`sp-proc-status-icon ${
                              done ? 'done' : active ? 'active' : 'pending'
                            }`}
                          >
                            {done ? (
                              <CheckCircle2 size={18} />
                            ) : active ? (
                              <Circle size={18} fill="#3b82f6" fillOpacity={0.2} />
                            ) : (
                              <Circle size={18} />
                            )}
                          </div>
                          <span className="sp-proc-item-text">{item.title}</span>
                        </div>
                        <span className={`sp-proc-right ${active ? 'active' : ''}`}>
                          {done
                            ? item.timestamp || 'Completed'
                            : active
                            ? 'In Progress'
                            : 'Pending'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Note Box */}
            <div className="sp-note-box">
              <Info className="sp-note-icon" size={20} />
              <div className="sp-note-content">
                <h3>Please Note</h3>
                <ul className="sp-note-list">
                  {(sip?.pleaseNote || []).map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="sp-right-col">
            <div className="sp-side-card">
              <div className="sp-side-header">
                <FileText size={16} color="#3b82f6" />
                <span className="sp-side-title">Escrow Summary</span>
              </div>
              <div className="sp-details-list">
                <div className="sp-detail-item">
                  <span className="sp-detail-label">Escrow ID</span>
                  <span className="sp-detail-value">
                    {summary?.escrowId || escrowId}
                    <span className="sp-badge prog">{summary?.statusBadge || 'Settlement In Progress'}</span>
                  </span>
                </div>
                <div className="sp-detail-item">
                  <span className="sp-detail-label">Trade ID</span>
                  <span className="sp-detail-value">{summary?.tradeId || '-'}</span>
                </div>
                <div className="sp-detail-item">
                  <span className="sp-detail-label">Negotiation ID</span>
                  <span className="sp-detail-value">{summary?.negotiationId || '-'}</span>
                </div>
                <div className="sp-detail-item">
                  <span className="sp-detail-label">Company</span>
                  <span className="sp-detail-value sp-company-info">
                    <img src={companyLogo} alt="Logo" className="sp-company-logo" />
                    {summary ? `${summary.companyName} (${summary.companySymbol})` : '-'}
                  </span>
                </div>
                <div className="sp-detail-item">
                  <span className="sp-detail-label">Buyer</span>
                  <span className="sp-detail-value">{summary?.buyerName || '-'}</span>
                </div>
                <div className="sp-detail-item">
                  <span className="sp-detail-label">Seller</span>
                  <span className="sp-detail-value">{summary?.sellerName || '-'}</span>
                </div>
                <div className="sp-detail-item">
                  <span className="sp-detail-label">Quantity (Shares)</span>
                  <span className="sp-detail-value">
                    {summary?.quantity !== undefined ? formatIndianNumber(summary.quantity) : '-'}
                  </span>
                </div>
                <div className="sp-detail-item">
                  <span className="sp-detail-label">Price per Share</span>
                  <span className="sp-detail-value">
                    {summary?.pricePerShare !== undefined
                      ? `₹ ${formatInrCurrency(summary.pricePerShare)}`
                      : '-'}
                  </span>
                </div>
                <div className="sp-detail-item">
                  <span className="sp-detail-label">Total Trade Value</span>
                  <span className="sp-detail-value total">
                    {summary?.totalEscrowAmountFormatted || '-'}
                  </span>
                </div>
              </div>
            </div>

            <div className="sp-side-card">
              <div className="sp-side-header">
                <ShieldCheck size={16} color="#3b82f6" />
                <span className="sp-side-title">Settlement Details</span>
              </div>
              <div className="sp-details-list">
                <div className="sp-detail-item">
                  <span className="sp-detail-label">Settlement ID</span>
                  <span className="sp-detail-value">{sd?.settlementId || '-'}</span>
                </div>
                <div className="sp-detail-item">
                  <span className="sp-detail-label">Expected Payout Amount</span>
                  <span className="sp-detail-value">
                    {sd?.expectedPayoutAmount !== undefined
                      ? `₹ ${formatInrCurrency(sd.expectedPayoutAmount)}`
                      : '-'}
                  </span>
                </div>
                <div className="sp-detail-item">
                  <span className="sp-detail-label">Payout Bank Account</span>
                  <span className="sp-detail-value" style={{ textAlign: 'right' }}>
                    {sd?.payoutBankAccount || '-'}
                  </span>
                </div>
                <div className="sp-detail-item">
                  <span className="sp-detail-label">Initiated On</span>
                  <span className="sp-detail-value">{sd?.initiatedOn || '-'}</span>
                </div>
                <div className="sp-detail-item">
                  <span className="sp-detail-label">Status</span>
                  <span className="sp-detail-value">
                    <span className="sp-badge prog">{sd?.status || 'Processing'}</span>
                  </span>
                </div>
                <div className="sp-detail-item">
                  <span className="sp-detail-label">Estimated Completion</span>
                  <span className="sp-detail-value">{sd?.estimatedCompletion || '-'}</span>
                </div>
              </div>
            </div>

            <div className="sp-secure-box">
              <ShieldCheck className="sp-secure-icon" size={24} />
              <div>
                <div className="sp-secure-title">Secure & Compliant Settlement</div>
                <div className="sp-secure-desc">
                  All settlements are processed through regulated banking channels with complete audit
                  trail and compliance with applicable regulations.
                </div>
              </div>
            </div>

            <div className="sp-help-card">
              <div className="sp-help-icon">
                <Headphones size={20} />
              </div>
              <div className="sp-help-content">
                <div className="sp-help-title">Need Help?</div>
                <div className="sp-help-desc">Our support team is available 24/7 to assist you.</div>
              </div>
              <button
                className="sp-help-btn"
                onClick={() =>
                  setNotice(`Support notification created for Settlement ${sd?.settlementId || escrowId}.`)
                }
              >
                Contact Support
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettlementInProgress;
