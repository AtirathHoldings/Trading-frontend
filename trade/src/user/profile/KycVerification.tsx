import React, { useCallback, useEffect, useState } from 'react';
import Header from '../../components/Header';
import {
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  FileText,
  Info,
  MoreVertical,
  PenTool,
  Upload,
  User,
  X,
  XCircle,
  Landmark,
} from 'lucide-react';
import '../../style/profilestyle/KycVerification.css';
import ProfileHeroCard from './ProfileHeroCard';
import { fetchProfileJson } from './profileApi';
import type {
  KycDocumentItemDto,
  KycVerificationPageDto,
} from './profileApi';

const KycVerification: React.FC = () => {
  const [data, setData] = useState<KycVerificationPageDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [viewingDoc, setViewingDoc] = useState<KycDocumentItemDto | null>(null);
  const [uploadingDoc, setUploadingDoc] = useState<KycDocumentItemDto | null>(null);
  const [uploadFileUrl, setUploadFileUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadKyc = useCallback(async () => {
    setError(null);
    try {
      const response = await fetchProfileJson<KycVerificationPageDto>(
        '/profile/kyc',
        'Failed to load KYC verification status.'
      );
      setData(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load KYC verification status.');
    }
  }, []);

  useEffect(() => {
    void loadKyc();
  }, [loadKyc]);

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadingDoc) return;
    if (!uploadFileUrl.trim()) {
      setError('Please select or enter a document file before submitting.');
      return;
    }
    setSubmitting(true);
    setError(null);
    setStatusMessage(null);
    try {
      await fetchProfileJson<KycDocumentItemDto>(
        `/profile/kyc/documents/${uploadingDoc.id}/upload`,
        'Failed to upload KYC document.',
        'POST',
        { fileUrl: uploadFileUrl.trim() }
      );
      setUploadingDoc(null);
      setUploadFileUrl('');
      setStatusMessage(`${uploadingDoc.title} submitted for verification.`);
      await loadKyc();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload KYC document.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderDocIcon = (id: number) => {
    if (id === 1) return <User size={22} color="#1A56DB" />;
    if (id === 2) return <FileText size={22} color="#1A56DB" />;
    if (id === 3) return <Building2 size={22} color="#1A56DB" />;
    if (id === 4) return <Landmark size={22} color="#1A56DB" />;
    return <PenTool size={22} color="#1A56DB" />;
  };

  const renderStatusBadge = (status: string) => {
    if (status === 'Verified') {
      return (
        <span className="status-badge verified">
          <CheckCircle2 size={14} /> Verified
        </span>
      );
    }
    if (status === 'Under Review') {
      return (
        <span className="status-badge review">
          <Clock size={14} /> Under Review
        </span>
      );
    }
    if (status === 'Not Required') {
      return <span className="status-badge review">Not Required</span>;
    }
    return (
      <span className="status-badge not-verified">
        <XCircle size={14} /> {status || 'Not Verified'}
      </span>
    );
  };

  const completion = data?.completionPercentage ?? 0;
  const activeStep = data?.activeStep ?? 1;
  const steps = data?.stepperSteps ?? [
    'Identity Verification',
    'Address Verification',
    'Organization Verification',
    'Bank Verification',
    'Final Review',
  ];

  return (
    <div className="kyc-container">
      <Header />
      <main className="kyc-main">
        <div className="kyc-title-row">
          <h1>KYC &amp; Verification</h1>
          <p>Complete your KYC verification to access all platform features.</p>
        </div>

        {error && (
          <div
            style={{
              marginBottom: '16px',
              padding: '12px 16px',
              borderRadius: '8px',
              background: '#FEF2F2',
              border: '1px solid #FECACA',
              color: '#B91C1C',
              fontSize: '13px',
            }}
          >
            {error}
          </div>
        )}

        {statusMessage && (
          <div
            style={{
              marginBottom: '16px',
              padding: '12px 16px',
              borderRadius: '8px',
              background: '#ECFDF5',
              border: '1px solid #A7F3D0',
              color: '#065F46',
              fontSize: '13px',
            }}
          >
            {statusMessage}
          </div>
        )}

        <ProfileHeroCard
          profile={data}
          rightSlot={
            <div className="hero-right">
              <div className="kyc-completion-box">
                <h3>KYC Completion</h3>
                <div className="donut-legend-row">
                  <div
                    className="donut-chart"
                    style={{
                      width: '72px',
                      height: '72px',
                      background: `conic-gradient(#10B981 0% ${completion}%, #E2E8F0 ${completion}% 100%)`,
                    }}
                  >
                    <div
                      className="donut-inner"
                      style={{ width: '52px', height: '52px', fontSize: '16px' }}
                    >
                      {completion}%
                    </div>
                  </div>
                  <div className="kyc-legend">
                    <div className="legend-row">
                      <span className="leg-label">
                        <CheckCircle2 size={14} color="#10B981" /> Verified
                      </span>
                      <span className="leg-count">{data?.verifiedCount ?? 0}</span>
                    </div>
                    <div className="legend-row">
                      <span className="leg-label">
                        <Clock size={14} color="#F59E0B" /> Under Review
                      </span>
                      <span className="leg-count">{data?.underReviewCount ?? 0}</span>
                    </div>
                    <div className="legend-row">
                      <span className="leg-label">
                        <XCircle size={14} color="#EF4444" /> Not Verified
                      </span>
                      <span className="leg-count">{data?.notVerifiedCount ?? 0}</span>
                    </div>
                    <div className="legend-row">
                      <span className="leg-label">
                        <Clock size={14} color="#94A3B8" /> Not Required
                      </span>
                      <span className="leg-count">{data?.notRequiredCount ?? 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          }
        />

        <div className="kyc-stepper-card">
          <div
            className="stepper-track-line"
            style={{
              background: `linear-gradient(to right, #1A56DB ${Math.min(100, (activeStep - 1) * 25)}%, #E2E8F0 ${Math.min(100, (activeStep - 1) * 25)}%)`,
            }}
          />
          {steps.map((stepLabel, idx) => {
            const stepNum = idx + 1;
            const isCompleted = stepNum < activeStep;
            const isActive = stepNum === activeStep;
            return (
              <div
                key={stepLabel}
                className={`step-item ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}
              >
                <div className="step-circle">
                  {isCompleted ? <CheckCircle2 size={16} /> : stepNum}
                </div>
                <span className="step-label">{stepLabel}</span>
              </div>
            );
          })}
        </div>

        <div className="kyc-content-grid">
          <div className="kyc-documents-card">
            <div className="card-header-v2">
              <h2>KYC Documents</h2>
              <p>Upload and verify your identity, address, organization and bank documents.</p>
            </div>

            <div className="kyc-doc-list">
              {(data?.documents || [])
                .filter((doc) => {
                  if (!/organization/i.test(`${doc.id} ${doc.title}`)) return true;
                  if (doc.status === 'NOT_REQUIRED') return false;
                  let storedType = '';
                  try {
                    const u = JSON.parse(localStorage.getItem('user') || '{}');
                    storedType = String(u?.accountType || u?.investorType || u?.userType || '');
                  } catch {}
                  const acctType = String(
                    (data as { accountType?: string; investorType?: string; userType?: string } | null)?.accountType ||
                      (data as { investorType?: string } | null)?.investorType ||
                      (data as { userType?: string } | null)?.userType ||
                      storedType
                  );
                  return /corporate|company|entity|organization|business|institutional/i.test(acctType);
                })
                .map((doc) => (
                <div key={doc.id} className="kyc-doc-row">
                  <div className="doc-card-top-row">
                    <div className="doc-left-info">
                      <div className="doc-icon-box">{renderDocIcon(doc.id)}</div>
                      <div className="doc-text-col">
                        <h4>{doc.title}</h4>
                        <p>{doc.description}</p>
                      </div>
                    </div>
                    <div className="doc-status-badge-wrap">
                      {renderStatusBadge(doc.status)}
                    </div>
                  </div>

                  <div className="doc-card-body">
                    {doc.fileUrl ? (
                      <div className="doc-file-info-chip">
                        <div className="df-icon">
                          <FileText size={18} color="#1A56DB" />
                        </div>
                        <div className="df-text">
                          <div className="df-title-row">
                            <span className="df-name">{doc.documentType}</span>
                            {doc.documentNumber && doc.documentNumber !== '-' && (
                              <span className="df-number">{doc.documentNumber}</span>
                            )}
                          </div>
                          <span className="df-date">Uploaded on {doc.uploadedOn || '-'}</span>
                        </div>
                      </div>
                    ) : (
                      <div
                        className="doc-upload-placeholder"
                        onClick={() => doc.canUpload && setUploadingDoc(doc)}
                        style={{ cursor: doc.canUpload ? 'pointer' : 'default' }}
                      >
                        <Upload size={18} color="#1A56DB" />
                        <div className="dup-text">
                          <span className="dup-title">Upload Document</span>
                          <span className="dup-sub">PDF, JPG, PNG (Max 5 MB)</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {!doc.canUpload && (
                    <div className="doc-actions">
                      <button className="btn-view-doc" onClick={() => setViewingDoc(doc)}>
                        <Eye size={14} /> View
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="kyc-right-sidebar">
            <div className="kyc-side-card">
              <h3>KYC Verification Status</h3>
              <div className="kyc-status-alert">
                <div className="ksa-icon">
                  <CheckCircle2 size={24} />
                </div>
                <div className="ksa-text">
                  <h4>{data?.statusAlertTitle || 'Verified KYC Status'}</h4>
                  <p>{data?.statusAlertMessage || 'Compliance checklist.'}</p>
                </div>
              </div>
            </div>

            <div className="kyc-side-card">
              <div className="notes-header">
                <Info size={18} color="#1A56DB" />
                <h3>Important Notes</h3>
              </div>
              <ul className="notes-list">
                {(data?.importantNotes || []).map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>

            <div className="kyc-side-card">
              <h3>Verification History</h3>
              <div className="history-timeline">
                {(data?.verificationHistory || []).map((item, idx) => (
                  <div key={`${item.title}-${idx}`} className="history-item">
                    <div
                      className={`h-icon-circle ${
                        item.status === 'Verified'
                          ? 'green'
                          : item.status === 'Submitted'
                            ? 'orange'
                            : 'gray'
                      }`}
                    >
                      {item.status === 'Verified' ? (
                        <CheckCircle2 size={14} />
                      ) : (
                        <Clock size={14} />
                      )}
                    </div>
                    <div className="h-content">
                      <h4>{item.title}</h4>
                      <span>{item.timestamp || '-'}</span>
                    </div>
                    <div className="h-actor">{item.actor || '-'}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {viewingDoc && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: '#fff',
              borderRadius: '12px',
              padding: '24px',
              width: '440px',
              maxWidth: '90vw',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', color: '#0F172A' }}>{viewingDoc.title}</h3>
              <button
                onClick={() => setViewingDoc(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              >
                <X size={18} color="#64748B" />
              </button>
            </div>
            <div style={{ fontSize: '13px', color: '#475569', display: 'grid', gap: '8px' }}>
              <div><strong>Document Type:</strong> {viewingDoc.documentType}</div>
              <div><strong>Reference:</strong> {viewingDoc.documentNumber || '-'}</div>
              <div><strong>Status:</strong> {viewingDoc.status}</div>
              <div><strong>Uploaded On:</strong> {viewingDoc.uploadedOn || '-'}</div>
              <div><strong>Stored Path:</strong> {viewingDoc.fileUrl || '-'}</div>
            </div>
          </div>
        </div>
      )}

      {uploadingDoc && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
        >
          <form
            onSubmit={handleUploadSubmit}
            style={{
              background: '#fff',
              borderRadius: '12px',
              padding: '24px',
              width: '440px',
              maxWidth: '90vw',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', color: '#0F172A' }}>
                Upload {uploadingDoc.title}
              </h3>
              <button
                type="button"
                onClick={() => setUploadingDoc(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              >
                <X size={18} color="#64748B" />
              </button>
            </div>
            <p style={{ fontSize: '12px', color: '#64748B', marginBottom: '14px' }}>
              Select a local document or enter a file reference to submit for verification.
            </p>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setUploadFileUrl(`/uploads/kyc/${f.name}`);
              }}
              style={{ marginBottom: '12px', width: '100%', fontSize: '13px' }}
            />
            <input
              type="text"
              placeholder="File path or document reference (e.g. /uploads/kyc/doc.pdf)"
              value={uploadFileUrl}
              onChange={(e) => setUploadFileUrl(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 10px',
                border: '1px solid #cbd5e1',
                borderRadius: '6px',
                fontSize: '13px',
                marginBottom: '16px',
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button type="button" className="btn-view-doc" onClick={() => setUploadingDoc(null)}>
                Cancel
              </button>
              <button type="submit" className="btn-upload-doc" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Document'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default KycVerification;
