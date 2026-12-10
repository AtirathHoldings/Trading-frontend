import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRightLeft,
  ShieldCheck,
  Send,
  Info,
  Tag,
  Settings,
  FileText,
  Phone,
  Download,
  AlertCircle,
  ChevronDown,
  RefreshCw,
} from 'lucide-react';
import Header from '../../components/Header';
import logoFull from '../../assets/images/logo-full.png';
import '../../style/memberdashboardstyle/memberdashboard.css';
import '../../style/negotiationstyle/negotiationdetails.css';
import '../../style/negotiationstyle/counteroffer.css';
import '../../style/memberdashboardstyle/pendingactions.css';
import {
  downloadAuthenticatedTradeFile,
  fetchNegotiationDetail,
  fetchNegotiationHistory,
  formatIndianNumber,
  formatInrCurrency,
  type NegotiationDetailDto,
  type NegotiationHistoryDto,
  requestNegotiationCall,
  resolveNegotiationNo,
  submitCounterOffer,
} from './negotiationApi';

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

const CounterOffer: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const negotiationNo = resolveNegotiationNo(
    location.state as { negotiationNo?: string; negotiationId?: string } | null,
    searchParams
  );

  const [detail, setDetail] = useState<NegotiationDetailDto | null>(null);
  const [history, setHistory] = useState<NegotiationHistoryDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [pricePerShare, setPricePerShare] = useState('');
  const [quantity, setQuantity] = useState('');
  const [settlementTimeline, setSettlementTimeline] = useState('T+3 Days');
  const [paymentMode, setPaymentMode] = useState('Bank Transfer (Escrow)');
  const [otherTerms, setOtherTerms] = useState('');

  const loadData = useCallback(async () => {
    setError(null);
    try {
      const [detailData, historyData] = await Promise.all([
        fetchNegotiationDetail(negotiationNo),
        fetchNegotiationHistory(negotiationNo).catch(() => null),
      ]);
      setDetail(detailData);
      setHistory(historyData);

      const priceRow = detailData.negotiationTerms?.find((t) =>
        t.parameter.toLowerCase().includes('price')
      );
      const parsedPrice = priceRow?.currentProposal
        ? priceRow.currentProposal.replace(/[^0-9.]/g, '')
        : '';
      if (parsedPrice) {
        setPricePerShare(parsedPrice);
      } else if (detailData.companyShareDetails?.lastTradedPrice !== undefined) {
        setPricePerShare(String(detailData.companyShareDetails.lastTradedPrice.toFixed(2)));
      }

      const defaultQty = detailData.buyer?.quantity ?? detailData.seller?.quantity ?? 1000;
      setQuantity(String(defaultQty));

      const settlementRow = detailData.negotiationTerms?.find((t) =>
        t.parameter.toLowerCase().includes('settlement')
      );
      if (settlementRow?.currentProposal) {
        setSettlementTimeline(settlementRow.currentProposal);
      }
      const payRow = detailData.negotiationTerms?.find((t) =>
        t.parameter.toLowerCase().includes('payment')
      );
      if (payRow?.currentProposal) {
        setPaymentMode(payRow.currentProposal);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load counter offer details.');
    }
  }, [negotiationNo]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const suggestedRange = useMemo(() => {
    const ltp = detail?.companyShareDetails?.lastTradedPrice ?? 0;
    if (!ltp) return '-';
    const low = ltp * 0.98;
    const high = ltp * 1.02;
    return `₹ ${formatInrCurrency(low)} - ₹ ${formatInrCurrency(high)}`;
  }, [detail]);

  const handleResetQuantity = () => {
    const defaultQty = detail?.buyer?.quantity ?? detail?.seller?.quantity ?? 1000;
    setQuantity(String(defaultQty));
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const numericPrice = Number(pricePerShare);
    const numericQty = Number(String(quantity).replace(/,/g, ''));
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError('Please enter a valid positive price per share.');
      return;
    }
    if (!Number.isFinite(numericQty) || numericQty < 1) {
      setError('Please enter a valid share quantity (at least 1).');
      return;
    }

    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      await submitCounterOffer(negotiationNo, {
        pricePerShare: numericPrice,
        quantity: Math.round(numericQty),
        settlementTimeline,
        paymentMode,
        otherTerms: otherTerms.trim() || undefined,
      });
      navigate('/dashboard/negotiations/details', { state: { negotiationNo } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit counter offer.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestCall = async () => {
    setError(null);
    setNotice(null);
    try {
      await requestNegotiationCall(negotiationNo);
      setNotice('Discussion call request sent to counterparty.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send call request.');
    }
  };

  const handleDownloadSummary = async () => {
    setError(null);
    try {
      await downloadAuthenticatedTradeFile(
        `/api/v1/negotiations/${encodeURIComponent(negotiationNo)}/summary/download`,
        `Negotiation_Summary_${negotiationNo}.pdf`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download summary PDF.');
    }
  };

  const buyer = detail?.buyer;
  const seller = detail?.seller;
  const share = detail?.companyShareDetails;

  return (
    <div className="dashboard-container" style={{ backgroundColor: '#f8fafc' }}>
      <Header />

      <main
        className="dashboard-content"
        style={{ display: 'flex', flexDirection: 'column', padding: '16px', minWidth: 0, maxWidth: '100%' }}
      >
        {/* Page Header Row */}
        <div className="co-page-header-row">
          <div className="co-page-header-left">
            <div className="co-header-text">
              <h1>Counter Offer</h1>
              <p>Send a revised offer to continue the negotiation.</p>
            </div>
          </div>
          <div className="nd-header-actions">
            <button
              className="nd-btn-secondary"
              onClick={() => navigate('/dashboard/negotiations/details', { state: { negotiationNo } })}
            >
              <ArrowLeft size={16} /> Back to Negotiation Details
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

        {/* Sub-header Banner */}
        <div className="co-subheader-card">
          <div className="co-sh-left">
            <div className="co-sh-title-group">
              <h3>{detail?.negotiationNo || negotiationNo}</h3>
              <div className="co-badge-blue">{detail?.status || 'Under Negotiation'}</div>
            </div>
            <div className="co-sh-meta">Initiated on {detail?.initiatedOn || '-'}</div>
          </div>
          <div className="co-sh-right-card">
            <div className="co-sh-meta">Expires in</div>
            <div className="co-sh-red-bold">{detail?.expiresIn || '-'}</div>
          </div>
        </div>

        {/* Main Content Layout */}
        <div className="co-main-layout">
          {/* Left Column */}
          <div className="co-left-col">
            {/* Participant Cards Layout */}
            <div className="nd-top-cards-layout co-participants">
              {/* Buyer Card */}
              <div className="nd-participant-card buyer-bg">
                <div className="nd-pc-header green-text">
                  {buyer?.isCurrentUser ? 'Buyer (You)' : 'Buyer (Counterparty)'}
                </div>
                <div className="nd-pc-company">
                  <CompanyLogo symbol={buyer?.companySymbol || 'ATG-H'} />
                  <div className="nd-pc-company-info">
                    <h4>{buyer?.companyName || '-'}</h4>
                    <div className="nd-pc-company-meta">
                      <span>{buyer?.companySymbol || '-'}</span>
                      {buyer?.verified !== false && (
                        <div className="nd-verified-badge">
                          <ShieldCheck size={12} /> Verified Member
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="nd-pc-details">
                  <div className="nd-pcd-row">
                    <span className="nd-pcd-label">Member ID</span>
                    <span className="nd-pcd-val">{buyer?.memberId || '-'}</span>
                  </div>
                  <div className="nd-pcd-row">
                    <span className="nd-pcd-label">Member Name</span>
                    <span className="nd-pcd-val">{buyer?.memberName || '-'}</span>
                  </div>
                  <div className="nd-pcd-row">
                    <span className="nd-pcd-label">Current Holdings</span>
                    <span className="nd-pcd-val">
                      {buyer?.currentHoldings !== undefined ? `${formatIndianNumber(buyer.currentHoldings)} shares` : '-'}
                    </span>
                  </div>
                  <div className="nd-pcd-row">
                    <span className="nd-pcd-label">Interested Quantity</span>
                    <span className="nd-pcd-val font-bold">
                      {buyer?.quantity !== undefined ? `${formatIndianNumber(buyer.quantity)} shares` : '-'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Center Negotiating Indicator */}
              <div className="nd-negotiating-indicator">
                <div className="nd-ni-icon">
                  <ArrowRightLeft size={20} color="#2563eb" />
                </div>
                <div className="nd-ni-title">Negotiating</div>
                <div className="nd-ni-desc">Let's find a mutually acceptable price</div>
              </div>

              {/* Seller Card */}
              <div className="nd-participant-card seller-bg">
                <div className="nd-pc-header red-text">
                  {seller?.isCurrentUser ? 'Seller (You)' : 'Seller (Counterparty)'}
                </div>
                <div className="nd-pc-company">
                  <CompanyLogo symbol={seller?.companySymbol || 'FVT'} />
                  <div className="nd-pc-company-info">
                    <h4>{seller?.companyName || '-'}</h4>
                    <div className="nd-pc-company-meta">
                      <span>{seller?.companySymbol || '-'}</span>
                      {seller?.verified !== false && (
                        <div className="nd-verified-badge">
                          <ShieldCheck size={12} /> Verified Member
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="nd-pc-details">
                  <div className="nd-pcd-row">
                    <span className="nd-pcd-label">Member ID</span>
                    <span className="nd-pcd-val">{seller?.memberId || '-'}</span>
                  </div>
                  <div className="nd-pcd-row">
                    <span className="nd-pcd-label">Member Name</span>
                    <span className="nd-pcd-val">{seller?.memberName || '-'}</span>
                  </div>
                  <div className="nd-pcd-row">
                    <span className="nd-pcd-label">Current Holdings</span>
                    <span className="nd-pcd-val">
                      {seller?.currentHoldings !== undefined ? `${formatIndianNumber(seller.currentHoldings)} shares` : '-'}
                    </span>
                  </div>
                  <div className="nd-pcd-row">
                    <span className="nd-pcd-label">Offered Quantity</span>
                    <span className="nd-pcd-val font-bold">
                      {seller?.quantity !== undefined ? `${formatIndianNumber(seller.quantity)} shares` : '-'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Current Negotiation Terms */}
            <div className="nd-card co-card">
              <div className="nd-card-header">
                <h3>Current Negotiation Terms</h3>
              </div>
              <div style={{ overflowX: 'auto', width: '100%' }}>
                <table className="nd-terms-table">
                  <thead>
                    <tr>
                      <th>Parameter</th>
                      <th>Buyer's Last Offer<br />(You)</th>
                      <th>Seller's Last Offer</th>
                      <th>Difference</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(detail?.negotiationTerms || []).length === 0 ? (
                      <tr>
                        <td colSpan={4} style={{ textAlign: 'center', color: '#64748b', padding: '20px' }}>
                          No terms available.
                        </td>
                      </tr>
                    ) : (
                      detail!.negotiationTerms.map((row) => (
                        <tr key={row.parameter}>
                          <td className="nd-param">{row.parameter}</td>
                          <td className={row.parameter.includes('Quantity') ? 'nd-bold-val' : ''}>{row.buyerOffer}</td>
                          <td className={row.parameter.includes('Quantity') ? 'nd-bold-val' : ''}>{row.sellerOffer}</td>
                          <td
                            className={row.difference && row.difference !== '-' ? 'nd-text-red' : ''}
                            style={{ whiteSpace: 'nowrap' }}
                          >
                            {row.difference || '-'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Your Counter Offer Form */}
            <form className="nd-card co-card" onSubmit={handleSubmit}>
              <div className="nd-card-header">
                <h3>Your Counter Offer</h3>
              </div>

              <div className="co-form-grid">
                {/* Row 1 */}
                <div className="co-form-group">
                  <label>Price per Share (₹)</label>
                  <div className="co-input-wrapper number-input">
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={pricePerShare}
                      onChange={(e) => setPricePerShare(e.target.value)}
                    />
                    <div className="co-spin-buttons"></div>
                  </div>
                </div>

                <div className="co-form-group">
                  <label style={{ display: 'flex', alignItems: 'center' }}>
                    Quantity (Shares)
                    <RefreshCw
                      size={10}
                      color="#2563eb"
                      style={{ marginLeft: '4px', cursor: 'pointer' }}
                      onClick={handleResetQuantity}
                    />
                  </label>
                  <div className="co-input-wrapper number-input">
                    <input
                      type="number"
                      min={1}
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                    />
                    <div className="co-spin-buttons"></div>
                  </div>
                </div>

                <div className="co-form-group">
                  <label>Settlement Timeline</label>
                  <div className="co-input-wrapper select-input">
                    <select
                      value={settlementTimeline}
                      onChange={(e) => setSettlementTimeline(e.target.value)}
                    >
                      <option value="T+3 Days">T+3 Days</option>
                      <option value="T+2 Days">T+2 Days</option>
                      <option value="T+1 Days">T+1 Days</option>
                    </select>
                    <ChevronDown size={14} className="co-select-icon" />
                  </div>
                </div>

                {/* Row 2 */}
                <div className="co-form-group">
                  <label>Payment Mode</label>
                  <div className="co-input-wrapper select-input">
                    <select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}>
                      <option value="Bank Transfer (Escrow)">Bank Transfer (Escrow)</option>
                      <option value="Wire Transfer">Wire Transfer</option>
                    </select>
                    <ChevronDown size={14} className="co-select-icon" />
                  </div>
                </div>

                <div className="co-form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Other Terms (Optional)</label>
                  <div className="co-input-wrapper">
                    <input
                      type="text"
                      placeholder="e.g. Any specific terms or notes..."
                      value={otherTerms}
                      onChange={(e) => setOtherTerms(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Alert and Actions Row */}
              <div className="co-bottom-actions-row">
                <div className="co-alert-box">
                  <div className="co-alert-icon-wrapper">
                    <Info size={16} color="white" fill="#004ae0" />
                  </div>
                  <div className="co-alert-text">
                    Your counter offer will be shared with the counterparty.<br />
                    You can continue negotiating until both parties reach an agreement.
                  </div>
                </div>

                <div className="co-form-actions">
                  <button
                    type="button"
                    className="co-btn-cancel"
                    onClick={() => navigate('/dashboard/negotiations/details', { state: { negotiationNo } })}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="co-btn-submit" disabled={submitting} aria-busy={submitting}>
                    <Send size={16} /> {submitting ? 'Sending...' : 'Send Counter Offer'}
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Right Column (Sidebar) */}
          <div className="co-right-col">
            {/* Negotiation Summary */}
            <div className="nd-card co-sidebar-card">
              <div className="nd-card-header">
                <h3>Negotiation Summary</h3>
              </div>
              <div className="co-sb-row">
                <span className="co-sb-label">Negotiation ID</span>
                <span className="co-sb-val font-bold">{detail?.negotiationNo || negotiationNo}</span>
              </div>
              <div className="co-sb-row">
                <span className="co-sb-label">Status</span>
                <span className="nd-verified-badge">{detail?.status || '-'}</span>
              </div>
              <div className="co-sb-row">
                <span className="co-sb-label">Initiated On</span>
                <span className="co-sb-val">{detail?.initiatedOn || '-'}</span>
              </div>
              <div className="co-sb-row">
                <span className="co-sb-label">Last Offer Received</span>
                <span className="co-sb-val">{history?.lastActivity || detail?.initiatedOn || '-'}</span>
              </div>
              <div className="co-sb-row">
                <span className="co-sb-label">Expires In</span>
                <span className="co-sb-val text-red font-bold">{detail?.expiresIn || '-'}</span>
              </div>
            </div>

            {/* Price Suggestions */}
            <div className="nd-card co-sidebar-card">
              <div className="nd-card-header flex-align-center">
                <Tag size={16} color="white" fill="#2563eb" />
                <h3>Price Suggestions</h3>
              </div>
              <div className="co-sb-row">
                <span className="co-sb-label">Last Traded Price</span>
                <span className="co-sb-val">
                  {share?.lastTradedPrice !== undefined ? `₹ ${formatInrCurrency(share.lastTradedPrice)}` : '-'}
                </span>
              </div>
              <div className="co-sb-row">
                <span className="co-sb-label">52 Week High</span>
                <span className="co-sb-val">
                  {share?.fiftyTwoWeekHigh !== undefined ? `₹ ${formatInrCurrency(share.fiftyTwoWeekHigh)}` : '-'}
                </span>
              </div>
              <div className="co-sb-row">
                <span className="co-sb-label">52 Week Low</span>
                <span className="co-sb-val">
                  {share?.fiftyTwoWeekLow !== undefined ? `₹ ${formatInrCurrency(share.fiftyTwoWeekLow)}` : '-'}
                </span>
              </div>
              <div className="co-sb-row">
                <span className="co-sb-label">Suggested Range</span>
                <span className="co-sb-val green-text font-bold">{suggestedRange}</span>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="nd-card co-sidebar-card">
              <div className="nd-card-header flex-align-center">
                <Settings size={16} color="#2563eb" />
                <h3>Quick Actions</h3>
              </div>

              <div
                className="co-qa-item"
                onClick={() => navigate('/dashboard/negotiations/details/history', { state: { negotiationNo } })}
                style={{ cursor: 'pointer' }}
              >
                <div className="co-qa-icon">
                  <FileText size={16} />
                </div>
                <div className="co-qa-text">
                  <h4>View Negotiation History</h4>
                  <p>See all offers and counter offers</p>
                </div>
              </div>

              <div className="co-qa-item" onClick={handleRequestCall} style={{ cursor: 'pointer' }}>
                <div className="co-qa-icon">
                  <Phone size={16} />
                </div>
                <div className="co-qa-text">
                  <h4>Request Call</h4>
                  <p>Schedule a discussion with counterparty</p>
                </div>
              </div>

              <div className="co-qa-item" onClick={handleDownloadSummary} style={{ cursor: 'pointer' }}>
                <div className="co-qa-icon">
                  <Download size={16} />
                </div>
                <div className="co-qa-text">
                  <h4>Download Summary</h4>
                  <p>Download negotiation details (PDF)</p>
                </div>
              </div>
            </div>

            {/* Important Notes */}
            <div className="nd-card co-sidebar-card info-bg">
              <div className="nd-card-header flex-align-center">
                <AlertCircle size={16} color="#ea580c" />
                <h3>Important Notes</h3>
              </div>
              <ul className="nd-info-list co-info-list">
                <li>All offers are binding once accepted.</li>
                <li>The trade will move to escrow after mutual agreement.</li>
                <li>Ensure all details are correct before sending.</li>
                <li>You can negotiate on price, quantity and settlement terms.</li>
                <li>Communication is recorded for compliance.</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CounterOffer;
