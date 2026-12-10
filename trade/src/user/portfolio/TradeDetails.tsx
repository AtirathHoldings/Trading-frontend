import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../../components/Header';
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Check,
  Clock,
  Download,
  FileText,
} from 'lucide-react';
import '../../style/portfoliestyle/TradeHistory.css';
import { downloadPortfolioCsv, fetchPortfolioJson } from './portfolioApi';

interface TradeTimelineStepDto {
  label: string;
  timestamp: string;
  completed: boolean;
}

interface TradeDetailDto {
  tradeId: number;
  tradeNo: string;
  tradeDate: string;
  tradeTime: string;
  companyId?: number;
  companyName: string;
  symbol?: string;
  tradeType: string;
  shares: number;
  formattedPricePerShare: string;
  formattedGrossValue: string;
  formattedCharges: string;
  formattedNetAmount: string;
  settlementStatus: string;
  counterparty: string;
  escrowReference: string;
  timeline: TradeTimelineStepDto[];
}

const mapBackendDetail = (raw: any): TradeDetailDto => {
  const src = raw?.selectedTradeDetail ?? raw;
  const [datePart = '', timePart = ''] = String(src?.tradeDateTime || '').split('\n');

  return {
    tradeId: src.tradeId,
    tradeNo: src.tradeNo || `#${src.tradeId}`,
    tradeDate: src.tradeDate || datePart || '—',
    tradeTime: src.tradeTime || timePart || '',
    companyId: src.companyId,
    companyName: src.companyName || '—',
    symbol: src.symbol || src.companyCode || '',
    tradeType: src.tradeType || '—',
    shares: Number(src.shares ?? src.quantity ?? 0),
    formattedPricePerShare: src.formattedPricePerShare || src.formattedPrice || '—',
    formattedGrossValue: src.formattedGrossValue || src.formattedTotalValue || src.formattedTradeValue || '—',
    formattedCharges: src.formattedCharges || '₹ 0',
    formattedNetAmount: src.formattedNetAmount || src.formattedTotalValue || src.formattedTradeValue || '—',
    settlementStatus: src.settlementStatus || src.status || '—',
    counterparty: src.counterparty || '—',
    escrowReference: src.escrowReference || src.settlementRef || '—',
    timeline: Array.isArray(src.timeline)
      ? src.timeline.map((step: any) => ({
          label: step.label || step.stepName || '—',
          timestamp: step.timestamp || '',
          completed: Boolean(step.completed ?? step.isCurrent ?? step.status === 'COMPLETED'),
        }))
      : [],
  };
};

const TradeDetails: React.FC = () => {
  const navigate = useNavigate();
  const { tradeId } = useParams<{ tradeId: string }>();

  const [detail, setDetail] = useState<TradeDetailDto | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!tradeId) {
      setError('Trade ID not found in URL.');
      setLoading(false);
      return;
    }

    let isMounted = true;
    const loadDetail = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetchPortfolioJson<any>(
          `/portfolio/trades/${tradeId}`,
          'Failed to load trade details from server'
        );
        if (isMounted) {
          setDetail(mapBackendDetail(res));
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err?.message || 'Failed to load trade details.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadDetail();
    return () => {
      isMounted = false;
    };
  }, [tradeId]);

  return (
    <div className="th-page-container">
      <Header />

      <main className="th-page-main">
        <div className="th-header-row" style={{ marginBottom: '20px' }}>
          <div className="th-header-left">
            <button
              type="button"
              className="th-back-btn"
              onClick={() => navigate('/portfolio/trade-history')}
              style={{ marginBottom: '12px' }}
            >
              <ArrowLeft size={14} /> Back to Trade History
            </button>
            <div className="th-title">
              <h1>Trade Details</h1>
              <p>Complete execution summary, settlement timeline, and quick actions.</p>
            </div>
          </div>
        </div>

        {loading && (
          <div className="th-panel-card" style={{ padding: '32px', textAlign: 'center', color: '#64748B' }}>
            Loading trade details...
          </div>
        )}

        {!loading && error && (
          <div
            className="th-panel-card"
            style={{ padding: '20px', color: '#B91C1C', background: '#FEF2F2', borderColor: '#FECACA' }}
          >
            {error}
          </div>
        )}

        {!loading && !error && detail && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', alignItems: 'start' }}>
            <div className="th-panel-card">
              <div className="th-panel-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#1E3A8A', fontWeight: 800, fontSize: '15px' }}>
                  <div style={{ background: '#1A56DB', borderRadius: '4px', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FileText size={14} color="white" />
                  </div>
                  Trade Details
                </div>
              </div>

              <div className="th-detail-list">
                <div className="th-detail-row">
                  <span className="th-detail-label">Trade ID</span>
                  <span className="th-detail-val" style={{ color: '#1A56DB' }}>{detail.tradeNo}</span>
                </div>
                <div className="th-detail-row">
                  <span className="th-detail-label">Date &amp; Time</span>
                  <span className="th-detail-val">
                    {detail.tradeDate}{detail.tradeTime ? `, ${detail.tradeTime}` : ''}
                  </span>
                </div>
                <div className="th-detail-row">
                  <span className="th-detail-label">Company</span>
                  <span className="th-detail-val">
                    {detail.companyName} {detail.symbol ? `(${detail.symbol})` : ''}
                  </span>
                </div>
                <div className="th-detail-row">
                  <span className="th-detail-label">Trade Type</span>
                  <span className={`th-type-badge ${(detail.tradeType || '').toLowerCase()}`}>
                    {detail.tradeType}
                  </span>
                </div>
                <div className="th-detail-row">
                  <span className="th-detail-label">Shares</span>
                  <span className="th-detail-val">{detail.shares.toLocaleString('en-IN')}</span>
                </div>
                <div className="th-detail-row">
                  <span className="th-detail-label">Price per Share</span>
                  <span className="th-detail-val">{detail.formattedPricePerShare}</span>
                </div>
                <div className="th-detail-row">
                  <span className="th-detail-label">Gross Value</span>
                  <span className="th-detail-val">{detail.formattedGrossValue}</span>
                </div>
                <div className="th-detail-row">
                  <span className="th-detail-label">Charges &amp; Fees</span>
                  <span className="th-detail-val">{detail.formattedCharges}</span>
                </div>
                <div className="th-detail-row">
                  <span className="th-detail-label">Net Amount</span>
                  <span className="th-detail-val" style={{ fontWeight: 700, color: '#0F172A' }}>{detail.formattedNetAmount}</span>
                </div>
                <div className="th-detail-row">
                  <span className="th-detail-label">Settlement Status</span>
                  <span className={`th-status-badge ${(detail.settlementStatus || '').toLowerCase()}`}>
                    {detail.settlementStatus}
                  </span>
                </div>
                <div className="th-detail-row">
                  <span className="th-detail-label">Counterparty</span>
                  <span className="th-detail-val">{detail.counterparty}</span>
                </div>
                <div className="th-detail-row">
                  <span className="th-detail-label">Escrow Reference</span>
                  <span className="th-detail-val">{detail.escrowReference}</span>
                </div>
              </div>
            </div>

            <div className="th-panel-card">
              <div className="th-panel-header" style={{ color: '#1E3A8A', fontWeight: 800, fontSize: '15px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ background: '#1A56DB', borderRadius: '4px', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Clock size={14} color="white" />
                  </div>
                  Trade Timeline
                </div>
              </div>
              <div className="th-timeline-list">
                {detail.timeline.length === 0 ? (
                  <div style={{ color: '#64748B', fontSize: '13px' }}>No timeline events recorded.</div>
                ) : (
                  detail.timeline.map((step, idx) => (
                    <div key={idx} className="th-timeline-item">
                      <div className={`th-timeline-icon ${step.completed ? 'completed' : 'pending'}`}>
                        {step.completed ? <Check size={12} color="white" /> : <Clock size={12} color="#64748B" />}
                      </div>
                      <div className="th-timeline-content">
                        <div className="th-timeline-title">{step.label}</div>
                        <div className="th-timeline-time">{step.timestamp}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="th-panel-card">
              <div className="th-panel-header" style={{ color: '#1E3A8A', fontWeight: 800, fontSize: '15px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ background: '#1A56DB', borderRadius: '4px', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Briefcase size={14} color="white" />
                  </div>
                  Quick Actions
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <button
                  type="button"
                  className="th-qa-btn"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => downloadPortfolioCsv(`/portfolio/download/trade-receipt/${detail.tradeId}`, `contract_${detail.tradeNo}.csv`)}
                >
                  <FileText size={14} /> Download Contract
                </button>
                <button
                  type="button"
                  className="th-qa-btn"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => downloadPortfolioCsv(`/portfolio/download/trade-receipt/${detail.tradeId}`, `trade_receipt_${detail.tradeNo}.csv`)}
                >
                  <Download size={14} /> Download Trade Receipt
                </button>
                <button
                  type="button"
                  className="th-qa-btn"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => navigate('/portfolio/analytics')}
                >
                  <ArrowUpRight size={14} /> View Company
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default TradeDetails;