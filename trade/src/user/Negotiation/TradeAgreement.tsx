import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Download,
  Printer,
  MoreHorizontal,
  CheckCircle2,
  Handshake,
  ArrowRightLeft,
  FileText,
  ShieldCheck,
  Edit3,
  X,
  Check,
  User,
  Lock,
  FileCheck,
  RefreshCw,
  CheckCircle,
} from 'lucide-react';
import Header from '../../components/Header';
import logoImg from '../../assets/logo.jpg';
import logoFull from '../../assets/images/logo-full.png';
import '../../style/memberdashboardstyle/memberdashboard.css';
import '../../style/negotiationstyle/negotiationdetails.css';
import '../../style/negotiationstyle/tradeagreement.css';
import {
  confirmTradeAgreement,
  downloadAuthenticatedTradeFile,
  fetchTradeAgreement,
  formatIndianNumber,
  formatInrCurrency,
  rejectNegotiationOffer,
  resolveNegotiationNo,
  type TradeAgreementDto,
} from './negotiationApi';
import { createEscrowTransaction, fetchEscrowDashboard } from '../EscrowSettlements/escrowApi';

const CompanyLogo = ({ symbol, src }: { symbol: string; src?: string }) => {
  if (src) {
    return (
      <img
        src={src}
        alt={symbol}
        style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }}
      />
    );
  }
  const sym = (symbol || '').toUpperCase();
  if (sym === 'ATG-H') {
    return (
      <div className="table-logo-container" style={{ width: 40, height: 40 }}>
        <div className="logo-icon-triangle-red small-logo"></div>
        <div className="logo-icon-triangle-blue small-logo"></div>
      </div>
    );
  }
  const palette: Record<string, string> = {
    FVT: '#22c55e',
    GEM: '#ef4444',
    CSI: '#1e293b',
    TEB: '#3b82f6',
    ROHE: '#f59e0b',
  };
  return (
    <div
      style={{
        width: 40,
        height: 40,
        borderRadius: '50%',
        backgroundColor: palette[sym] || '#64748b',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 16,
        fontWeight: 'bold',
      }}
    >
      {sym.charAt(0) || 'A'}
    </div>
  );
};

const stepIconFor = (stepNum: number) => {
  switch (stepNum) {
    case 1:
      return <User size={14} />;
    case 2:
      return <Lock size={14} />;
    case 3:
      return <FileCheck size={14} />;
    case 4:
      return <ArrowRightLeft size={14} />;
    default:
      return <CheckCircle2 size={14} />;
  }
};

const TradeAgreement: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const negotiationNo = resolveNegotiationNo(
    location.state as { negotiationNo?: string; negotiationId?: string } | null,
    searchParams
  );

  const [agreement, setAgreement] = useState<TradeAgreementDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [escrowId, setEscrowId] = useState<string | null>(null);

  const [checks, setChecks] = useState<Record<string, boolean>>({
    readAndUnderstood: true,
    informationAccurate: true,
    agreeToEscrowAndSettlement: true,
  });

  const loadAgreement = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchTradeAgreement(negotiationNo);
      setAgreement(data);
      if (data.confirmations && data.confirmations.length > 0) {
        const nextChecks: Record<string, boolean> = {};
        data.confirmations.forEach((c) => {
          nextChecks[c.key] = c.confirmed;
        });
        setChecks(nextChecks);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load trade agreement.');
    }
  }, [negotiationNo]);

  useEffect(() => {
    loadAgreement();
  }, [loadAgreement]);

  const handleDownload = async () => {
    setError(null);
    try {
      const url =
        agreement?.document?.downloadUrl ||
        `/api/v1/negotiations/${encodeURIComponent(negotiationNo)}/trade-agreement/download`;
      const filename =
        agreement?.document?.documentName || `Trade_Agreement_${negotiationNo}.pdf`;
      await downloadAuthenticatedTradeFile(url, filename);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download trade agreement PDF.');
    }
  };

  const toggleCheck = (key: string) => {
    setChecks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const resolveOrCreateEscrow = async (agr: TradeAgreementDto | null): Promise<string | null> => {
    const negId = agr?.negotiationNo || negotiationNo;
    try {
      const dash = await fetchEscrowDashboard({ search: negId, page: 1, size: 5 });
      const existing =
        dash?.transactions?.content?.find(
          (t) => t.tradeId === agr?.agreementNo || t.tradeId === negId
        ) || (dash?.transactions?.content?.length === 1 ? dash.transactions.content[0] : undefined);
      if (existing?.escrowId) {
        return existing.escrowId;
      }
    } catch {
      // continue to create escrow
    }

    try {
      const agreed = agr?.finalAgreedTerms;
      const compText = agr?.agreementNo || negId;
      const created = await createEscrowTransaction({
        tradeId: agr?.agreementNo || negId,
        negotiationId: negId,
        agreementId: agr?.agreementNo,
        companySymbol: (agr as any)?.companySymbol || compText,
        companyName: (agr as any)?.companyName || 'Atirath Group Company',
        buyerMemberId: agr?.parties?.buyer?.memberId || 'BUYER',
        sellerMemberId: agr?.parties?.seller?.memberId || 'SELLER',
        quantity: Number(agreed?.quantity || 1),
        pricePerShare: Number(agreed?.sharePrice || 1),
        paymentMode: agreed?.paymentMode || 'UPI',
        expectedSettlement: agreed?.settlementTimeline || 'T+3 Days',
      });
      return created?.escrowId || null;
    } catch {
      return null;
    }
  };

  const handleConfirm = async () => {
    const readAndUnderstood = checks.readAndUnderstood ?? false;
    const informationAccurate = checks.informationAccurate ?? false;
    const agreeToEscrowAndSettlement = checks.agreeToEscrowAndSettlement ?? false;
    if (!readAndUnderstood || !informationAccurate || !agreeToEscrowAndSettlement) {
      setError('Please tick all confirmation checkboxes before proceeding.');
      return;
    }
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await confirmTradeAgreement(negotiationNo, {
        readAndUnderstood,
        informationAccurate,
        agreeToEscrowAndSettlement,
      });
      setAgreement(updated);
      const targetEscrowId = await resolveOrCreateEscrow(updated);
      if (targetEscrowId) {
        setEscrowId(targetEscrowId);
        setNotice('Trade agreement confirmed. Redirecting to Escrow settlement...');
        navigate('/escrow/funds', { state: { escrowId: targetEscrowId, negotiationNo } });
      } else {
        setNotice('Trade agreement confirmed. Escrow settlement has been initiated.');
        navigate('/escrow', { state: { negotiationNo } });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to confirm trade agreement.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDecline = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await rejectNegotiationOffer(negotiationNo, 'Trade agreement declined by user');
      navigate('/negotiations');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to decline agreement.');
    } finally {
      setSubmitting(false);
    }
  };

  const terms = agreement?.finalAgreedTerms;
  const buyer = agreement?.parties?.buyer;
  const seller = agreement?.parties?.seller;
  const doc = agreement?.document;
  const isConfirmed = (agreement?.status || '').toLowerCase().includes('confirmed');

  return (
    <div className="dashboard-container" style={{ backgroundColor: '#f8fafc' }}>
      <Header />

      <main
        className="dashboard-content"
        style={{ display: 'flex', flexDirection: 'column', padding: '16px', minWidth: 0, maxWidth: '100%' }}
      >
        {/* Top Header Row */}
        <div className="co-page-header-row" style={{ marginBottom: 0 }}>
          <div className="co-page-header-left">
            <div className="co-header-text">
              <h1>Trade Agreement</h1>
              <p>Review and confirm the final agreed terms before proceeding to escrow.</p>
            </div>
          </div>
          <div className="ta-header-actions">
            <div className="ta-status-badge">
              <CheckCircle fill="#16a34a" color="white" size={16} />{' '}
              {agreement?.status || 'Agreement Ready'}
            </div>
            <button className="ta-btn-outline" onClick={handleDownload}>
              <Download size={16} /> Download
            </button>
            <button className="ta-btn-outline" onClick={() => window.print()}>
              <Printer size={16} /> Print
            </button>
            <button
              className="ta-btn-icon-only"
              onClick={() => navigate('/dashboard/negotiations/details', { state: { negotiationNo } })}
              title="Back to Negotiation Details"
            >
              <MoreHorizontal size={16} />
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
              marginTop: '12px',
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
              marginTop: '12px',
              fontSize: '13px',
            }}
          >
            {notice}
          </div>
        )}

        {/* Status Banner */}
        <div className="ta-banner">
          <div className="ta-banner-left">
            <div className="ta-status-header">Negotiation ID</div>
            <div className="ta-banner-id">
              {agreement?.negotiationNo || negotiationNo}
              <span className="ta-badge-green">
                {isConfirmed ? 'Agreement Confirmed' : 'Agreement Reached'}
              </span>
            </div>
            <div className="ta-banner-date">Initiated on {agreement?.initiatedOn || '-'}</div>
          </div>

          <div className="ta-banner-center">
            <div className="ta-party-block">
              <span className="ta-party-label">
                {buyer?.isCurrentUser ? 'Buyer (You)' : 'Buyer (Counterparty)'}
              </span>
              <div className="ta-party-info">
                <CompanyLogo
                  symbol={buyer?.companySymbol || 'ATG-H'}
                  src={buyer?.companySymbol === 'ATG-H' ? logoImg : undefined}
                />
                <div className="ta-party-details">
                  <span className="ta-party-name">{buyer?.companyName || '-'}</span>
                  <span className="ta-party-sub">{buyer?.companySymbol || '-'}</span>
                  <span className="ta-party-sub">
                    {buyer ? `${buyer.memberName} (${buyer.memberId})` : '-'}
                  </span>
                  {buyer?.verified !== false && (
                    <div className="ta-verified-badge">
                      <ShieldCheck size={10} /> Verified Member
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="nh-banner-divider" style={{ flexShrink: 0 }}>
              <ArrowRightLeft size={16} />
            </div>

            <div className="ta-party-block">
              <span className="ta-party-label seller">
                {seller?.isCurrentUser ? 'Seller (You)' : 'Seller (Counterparty)'}
              </span>
              <div className="ta-party-info">
                <CompanyLogo symbol={seller?.companySymbol || 'FVT'} />
                <div className="ta-party-details">
                  <span className="ta-party-name">{seller?.companyName || '-'}</span>
                  <span className="ta-party-sub">{seller?.companySymbol || '-'}</span>
                  <span className="ta-party-sub">
                    {seller ? `${seller.memberName} (${seller.memberId})` : '-'}
                  </span>
                  {seller?.verified !== false && (
                    <div className="ta-verified-badge">
                      <ShieldCheck size={10} /> Verified Member
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="ta-banner-right">
            <div className="ta-status-header">Status</div>
            <div className="ta-status-content">
              <div className="ta-status-icon">
                <Handshake size={18} />
              </div>
              <div className="ta-status-text">
                <span className="ta-status-title">{agreement?.status || 'Agreement Ready'}</span>
                <span className="ta-status-desc">
                  Both parties have agreed on the terms.<br />
                  {isConfirmed ? 'Escrow transfer is now initiated.' : 'Please review and confirm to proceed.'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="ta-grid">
          {/* Left Column */}
          <div className="ta-left-col">
            {/* Final Agreed Terms */}
            <div className="ta-card">
              <div className="ta-card-header">
                <FileText size={18} color="#2563eb" />
                <h3>Final Agreed Terms</h3>
              </div>
              <div style={{ overflowX: 'auto', width: '100%' }}>
                <table className="ta-terms-table">
                  <tbody>
                    <tr>
                      <td>Share Price (per share)</td>
                      <td>{terms ? `₹ ${formatInrCurrency(terms.sharePrice)}` : '-'}</td>
                    </tr>
                    <tr>
                      <td>Quantity (shares)</td>
                      <td>{terms ? formatIndianNumber(terms.quantity) : '-'}</td>
                    </tr>
                    <tr>
                      <td>Total Trade Value</td>
                      <td style={{ fontWeight: 600 }}>
                        {terms ? `₹ ${formatInrCurrency(terms.totalTradeValue)}` : '-'}
                      </td>
                    </tr>
                    <tr>
                      <td>Payment Mode</td>
                      <td>{terms?.paymentMode || '-'}</td>
                    </tr>
                    <tr>
                      <td>Settlement Timeline</td>
                      <td>{terms?.settlementTimeline || '-'}</td>
                    </tr>
                    <tr>
                      <td>Order Type</td>
                      <td>{terms?.orderType || '-'}</td>
                    </tr>
                    <tr>
                      <td>Other Terms</td>
                      <td>{terms?.otherTerms || '-'}</td>
                    </tr>
                    <tr>
                      <td>Agreement Date</td>
                      <td>{terms?.agreementDate || '-'}</td>
                    </tr>
                    <tr>
                      <td>Valid Till</td>
                      <td>{terms?.validTill || '-'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Parties to the Agreement */}
            <div className="ta-card">
              <div className="ta-card-header">
                <User size={18} color="#2563eb" />
                <h3>Parties to the Agreement</h3>
              </div>
              <div className="ta-parties-grid">
                <div className="ta-party-card">
                  <div className="ta-party-badge">Buyer</div>
                  <div className="ta-party-info">
                    <CompanyLogo
                      symbol={buyer?.companySymbol || 'ATG-H'}
                      src={buyer?.companySymbol === 'ATG-H' ? logoImg : undefined}
                    />
                    <div className="ta-party-details">
                      <span className="ta-party-name">{buyer?.companyName || '-'}</span>
                      <span className="ta-party-sub">{buyer?.companySymbol || '-'}</span>
                      <div className="ta-contact-info">
                        <span>{buyer?.memberName || '-'}</span>
                        <span>Member ID: {buyer?.memberId || '-'}</span>
                        <span>Email: {buyer?.email || '-'}</span>
                        <span>Phone: {buyer?.phone || '-'}</span>
                      </div>
                      {buyer?.verified !== false && (
                        <div className="ta-verified-badge">
                          <ShieldCheck size={10} /> Verified Member
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="ta-party-card">
                  <div className="ta-party-badge">Seller</div>
                  <div className="ta-party-info">
                    <CompanyLogo symbol={seller?.companySymbol || 'FVT'} />
                    <div className="ta-party-details">
                      <span className="ta-party-name">{seller?.companyName || '-'}</span>
                      <span className="ta-party-sub">{seller?.companySymbol || '-'}</span>
                      <div className="ta-contact-info">
                        <span>{seller?.memberName || '-'}</span>
                        <span>Member ID: {seller?.memberId || '-'}</span>
                        <span>Email: {seller?.email || '-'}</span>
                        <span>Phone: {seller?.phone || '-'}</span>
                      </div>
                      {seller?.verified !== false && (
                        <div className="ta-verified-badge">
                          <ShieldCheck size={10} /> Verified Member
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="ta-right-col">
            {/* Agreement Document */}
            <div className="ta-card">
              <div className="ta-card-header">
                <FileText fill="#2563eb" color="white" size={18} />
                <h3>Agreement Document</h3>
              </div>
              <div className="ta-doc-item">
                <div className="ta-doc-left">
                  <div className="ta-doc-icon">PDF</div>
                  <div className="ta-doc-info">
                    <span className="ta-doc-name">
                      {doc?.documentName || `Trade_Agreement_${negotiationNo}.pdf`}
                    </span>
                    <span className="ta-doc-meta">
                      {doc ? `${doc.fileSize} • Generated on ${doc.generatedAt}` : 'Preparing document...'}
                    </span>
                  </div>
                </div>
                <button className="ta-btn-outline" style={{ padding: '6px 12px' }} onClick={handleDownload}>
                  <Download size={14} /> Download
                </button>
              </div>
              <div className="ta-doc-note">
                {doc?.notice ||
                  'This document contains the complete terms and conditions of the trade agreement. Please review all details carefully before confirming.'}
              </div>
            </div>

            {/* Confirmation */}
            <div className="ta-card">
              <div className="ta-card-header">
                <ShieldCheck fill="#2563eb" color="white" size={18} />
                <h3>Confirmation</h3>
              </div>
              <div className="ta-checkbox-list">
                {(agreement?.confirmations || []).map((item) => {
                  const checked = checks[item.key] ?? item.confirmed;
                  return (
                    <div
                      key={item.key}
                      className="ta-checkbox-item"
                      onClick={() => toggleCheck(item.key)}
                      style={{ cursor: 'pointer' }}
                    >
                      <div
                        className="ta-checkbox-box"
                        style={{
                          backgroundColor: checked ? '#2563eb' : '#fff',
                          borderColor: checked ? '#2563eb' : '#cbd5e1',
                          color: '#fff',
                        }}
                      >
                        {checked && <Check size={14} strokeWidth={3} />}
                      </div>
                      <div className="ta-checkbox-text">{item.text}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Next Steps */}
            <div className="ta-card">
              <div className="ta-card-header">
                <RefreshCw fill="#2563eb" color="white" size={18} />
                <h3>Next Steps</h3>
              </div>
              <div className="ta-steps-list">
                {(agreement?.nextSteps || []).map((step) => (
                  <div
                    key={step.stepNumber}
                    className={`ta-step-item ${step.stepNumber === 1 || step.completed ? 'active' : ''}`}
                  >
                    <div className="ta-step-left">
                      <div className="ta-step-num">{stepIconFor(step.stepNumber)}</div>
                      <span>{step.title}</span>
                    </div>
                    <div className="ta-step-right">
                      {(step.completed || step.stepNumber === 1) && (
                        <CheckCircle fill="#16a34a" color="white" size={14} />
                      )}{' '}
                      {step.statusText}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="ta-bottom-actions" style={{ marginTop: '8px' }}>
          <button
            className="ta-btn-outline-blue"
            onClick={() =>
              navigate('/dashboard/negotiations/details/counter-offer', {
                state: { negotiationNo },
              })
            }
          >
            <Edit3 fill="#2563eb" size={16} /> Request Changes
          </button>
          <button className="ta-btn-decline" disabled={submitting} onClick={handleDecline}>
            <X size={16} /> Decline Agreement
          </button>
          <div style={{ flex: 1 }}></div>
          {isConfirmed ? (
            <button
              className="ta-btn-confirm"
              onClick={() =>
                escrowId
                  ? navigate('/escrow/funds', { state: { escrowId, negotiationNo } })
                  : navigate('/escrow', { state: { negotiationNo } })
              }
            >
              <ArrowRightLeft size={16} /> Proceed to Escrow Settlement
            </button>
          ) : (
            <button
              className="ta-btn-confirm"
              disabled={submitting}
              onClick={handleConfirm}
            >
              <Check size={16} strokeWidth={3} />{' '}
              {submitting ? 'Confirming & Creating Escrow...' : 'Confirm Agreement & Proceed'}
            </button>
          )}
        </div>
      </main>
    </div>
  );
};

export default TradeAgreement;
