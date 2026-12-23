import React, { useCallback, useEffect, useState } from 'react';
import Header from '../../components/Header';
import {
  FileText,
  User,
  Building2,
  Landmark,
  MoreHorizontal,
  Search,
  Eye,
  Upload,
  CheckCircle2,
  Clock,
  Info,
  X,
} from 'lucide-react';
import '../../style/profilestyle/Documents.css';
import '../../style/profilestyle/Profile.css';
import ProfileHeroCard from './ProfileHeroCard';
import { fetchProfileJson } from './profileApi';
import type {
  DocumentRecordDto,
  DocumentsPageDto,
} from './profileApi';

const INDIVIDUAL_CATEGORIES = ['All Documents', 'Identity', 'Bank'];
const CORPORATE_CATEGORIES = ['All Documents', 'Organization', 'Bank'];

const detectEntityType = (data?: DocumentsPageDto | null): 'personal' | 'organization' => {
  try {
    const params = new URLSearchParams(window.location.search);
    const qType = params.get('type')?.toLowerCase();
    if (qType === 'organization' || qType === 'corporate') return 'organization';
    if (qType === 'personal' || qType === 'individual') return 'personal';
  } catch {}

  if (data) {
    const payload = data as DocumentsPageDto & {
      accountType?: string;
      userType?: string;
      investorType?: string;
    };
    const payloadAcc = (payload.accountType || payload.userType || payload.investorType || '')
      .toString()
      .toLowerCase();
    if (payloadAcc === 'corporate' || payloadAcc === 'organization' || payloadAcc === 'company' || payloadAcc === 'institutional') {
      return 'organization';
    }
    if (payloadAcc === 'individual' || payloadAcc === 'personal') {
      return 'personal';
    }
  }

  try {
    const rawUser = localStorage.getItem('user');
    if (rawUser) {
      const u = JSON.parse(rawUser);
      const acc = (u.accountType || u.userType || u.investorType || u.type || '').toString().toLowerCase();
      if (acc === 'corporate' || acc === 'organization' || acc === 'company' || acc === 'institutional') {
        return 'organization';
      }
      if (acc === 'individual' || acc === 'personal') {
        return 'personal';
      }
    }
  } catch {}

  const storedAcc = (
    localStorage.getItem('accountType') ||
    localStorage.getItem('pendingAccountType') ||
    localStorage.getItem('profileEntityType') ||
    ''
  ).toLowerCase();
  if (storedAcc === 'corporate' || storedAcc === 'organization') {
    return 'organization';
  }
  if (storedAcc === 'individual' || storedAcc === 'personal') {
    return 'personal';
  }

  if (data) {
    const badge = (data.memberBadge || '').toLowerCase();
    if (badge.includes('corporate') || badge.includes('organization') || badge.includes('company')) {
      return 'organization';
    }
    if (badge.includes('individual')) {
      return 'personal';
    }
  }

  return 'personal';
};

const Documents: React.FC = () => {
  const [entityType, setEntityType] = useState<'personal' | 'organization'>(() => detectEntityType(null));
  const categories = entityType === 'organization' ? CORPORATE_CATEGORIES : INDIVIDUAL_CATEGORIES;
  const defaultUploadCategory = entityType === 'organization' ? 'Organization' : 'Identity';

  const [activeTab, setActiveTab] = useState('All Documents');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterOption, setFilterOption] = useState('ALL');
  const [data, setData] = useState<DocumentsPageDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [viewingDoc, setViewingDoc] = useState<DocumentRecordDto | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    name: '',
    category: defaultUploadCategory,
    fileName: '',
    fileUrl: '',
  });
  const [uploading, setUploading] = useState(false);

  const loadDocuments = useCallback(async () => {
    setError(null);
    try {
      const cat = activeTab === 'All Documents' ? 'ALL' : activeTab;
      const qs = new URLSearchParams();
      if (cat && cat !== 'ALL') qs.set('category', cat);
      if (searchTerm.trim()) qs.set('search', searchTerm.trim());
      const query = qs.toString();
      const response = await fetchProfileJson<DocumentsPageDto>(
        `/profile/documents${query ? `?${query}` : ''}`,
        'Failed to load documents.'
      );
      setData(response);
      const resolved = detectEntityType(response);
      setEntityType(resolved);
      const allowedCategories = resolved === 'organization' ? CORPORATE_CATEGORIES : INDIVIDUAL_CATEGORIES;
      setActiveTab((prev) => (allowedCategories.includes(prev) ? prev : 'All Documents'));
      setUploadForm((prev) => {
        const nextDefault = resolved === 'organization' ? 'Organization' : 'Identity';
        const validUploadCats = resolved === 'organization' ? ['Organization', 'Bank', 'Other'] : ['Identity', 'Bank', 'Other'];
        return validUploadCats.includes(prev.category) ? prev : { ...prev, category: nextDefault };
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load documents.');
    }
  }, [activeTab, searchTerm]);

  useEffect(() => {
    void loadDocuments();
  }, [loadDocuments]);

  const handleQuickUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    setError(null);
    setStatusMessage(null);
    try {
      await fetchProfileJson<DocumentRecordDto>(
        '/profile/documents/upload',
        'Failed to upload document.',
        'POST',
        {
          name: uploadForm.name.trim() || 'Uploaded Document',
          category: uploadForm.category,
          fileName: uploadForm.fileName.trim() || 'document.pdf',
          fileUrl: uploadForm.fileUrl.trim() || undefined,
        }
      );
      setShowUploadModal(false);
      setUploadForm({ name: '', category: defaultUploadCategory, fileName: '', fileUrl: '' });
      setStatusMessage('Document uploaded successfully.');
      await loadDocuments();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload document.');
    } finally {
      setUploading(false);
    }
  };

  const renderTabIcon = (cat: string) => {
    if (cat === 'All Documents') return <FileText size={16} />;
    if (cat === 'Identity') return <User size={16} />;
    if (cat === 'Organization') return <Building2 size={16} />;
    if (cat === 'Bank') return <Landmark size={16} />;
    return <MoreHorizontal size={16} />;
  };

  const visibleDocs = (data?.documents || []).filter((doc) => {
    if (filterOption === 'ALL') return true;
    return doc.status.toLowerCase() === filterOption.toLowerCase();
  });

  return (
    <div className="docs-container">
      <Header />
      <main className="docs-main">
        <div className="docs-header-area">
          <h1>Documents</h1>
          <p>View, upload and manage your submitted verification and compliance documents.</p>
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

        <ProfileHeroCard profile={data} compact />

        <div className="docs-tabs-row">
          <div className="docs-tabs">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`doc-tab ${activeTab === cat ? 'active' : ''}`}
                onClick={() => setActiveTab(cat)}
              >
                {renderTabIcon(cat)} {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="docs-content-grid">
          <div className="docs-left-col">
            <div className="documents-card-main">
              <div className="doc-card-header">
                <div className="doc-card-title">
                  <h3>{activeTab}</h3>
                  <p>View and manage your uploaded documents.</p>
                </div>
                <div className="doc-filters">
                  <div className="search-box">
                    <Search size={14} color="#94A3B8" />
                    <input
                      type="text"
                      placeholder="Search documents..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <select
                    className="filter-select"
                    value={filterOption}
                    onChange={(e) => setFilterOption(e.target.value)}
                  >
                    <option value="ALL">All Status</option>
                    <option value="Verified">Verified</option>
                    <option value="Under Review">Under Review</option>
                  </select>
                </div>
              </div>

              <div className="table-responsive">
                <table className="docs-table">
                  <thead>
                    <tr>
                      <th>Document Name</th>
                      <th>Category</th>
                      <th>Uploaded On</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleDocs.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', color: '#64748B', padding: '24px' }}>
                          No documents found.
                        </td>
                      </tr>
                    ) : (
                      visibleDocs.map((doc) => (
                        <tr key={doc.id}>
                          <td>
                            <div className="doc-name-cell">
                              <div className="file-icon-container" style={{ background: '#EFF6FF', color: '#1A56DB' }}>
                                <FileText size={16} />
                              </div>
                              <div className="file-info">
                                <h4>{doc.name}</h4>
                                <span>{doc.fileName}</span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="badge-cat">{doc.category}</span>
                          </td>
                          <td>{doc.uploadedOn}</td>
                          <td>
                            {doc.status === 'Verified' ? (
                              <span className="status-verified">
                                <CheckCircle2 size={14} /> Verified
                              </span>
                            ) : (
                              <span className="status-review">
                                <Clock size={14} /> {doc.status}
                              </span>
                            )}
                          </td>
                          <td className="action-cell">
                            <button className="btn-view" onClick={() => setViewingDoc(doc)}>
                              <Eye size={14} /> View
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

          <div className="docs-bottom-grid">
            <div className="side-card">
              <div className="side-card-header">
                <div className="side-title-left">
                  <Info size={18} color="#1A56DB" />
                  <h4>Document Guidelines</h4>
                </div>
              </div>
              <ul className="bullet-list">
                {(data?.documentGuidelines || []).map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            </div>

            <div className="side-card">
              <div className="side-card-header">
                <div className="side-title-left">
                  <Clock size={18} color="#1A56DB" />
                  <h4>Expiry Alerts</h4>
                </div>
              </div>
              {(data?.expiryAlerts || []).length === 0 ? (
                <p style={{ fontSize: '12.5px', color: '#64748B', margin: 0 }}>
                  All uploaded documents are up to date with no upcoming expirations.
                </p>
              ) : (
                (data?.expiryAlerts || []).map((alert, idx) => (
                  <div key={`${alert.name}-${idx}`} className="alert-item">
                    <div className={`alert-dot ${alert.theme === 'red' ? 'red' : 'green'}`}></div>
                    <div className="alert-info">
                      <h5>{alert.name}</h5>
                      <p>{alert.alertText}</p>
                    </div>
                    <div className="alert-date">{alert.expiryDate}</div>
                  </div>
                ))
              )}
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
              width: '420px',
              maxWidth: '90vw',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', color: '#0F172A' }}>{viewingDoc.name}</h3>
              <button onClick={() => setViewingDoc(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} color="#64748B" />
              </button>
            </div>
            <div style={{ display: 'grid', gap: '8px', fontSize: '13px', color: '#475569' }}>
              <div><strong>File Name:</strong> {viewingDoc.fileName}</div>
              <div><strong>Category:</strong> {viewingDoc.category}</div>
              <div><strong>Status:</strong> {viewingDoc.status}</div>
              <div><strong>Uploaded On:</strong> {viewingDoc.uploadedOn}</div>
              <div><strong>Stored Reference:</strong> {viewingDoc.fileUrl || '-'}</div>
            </div>
          </div>
        </div>
      )}

      {showUploadModal && (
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
            onSubmit={handleQuickUpload}
            style={{
              background: '#fff',
              borderRadius: '12px',
              padding: '24px',
              width: '420px',
              maxWidth: '90vw',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', color: '#0F172A' }}>Upload Document</h3>
              <button type="button" onClick={() => setShowUploadModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} color="#64748B" />
              </button>
            </div>
            <div style={{ display: 'grid', gap: '12px' }}>
              <input
                required
                placeholder="Document Name (e.g. Board Resolution)"
                value={uploadForm.name}
                onChange={(e) => setUploadForm({ ...uploadForm, name: e.target.value })}
                style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px' }}
              />
              <select
                value={uploadForm.category}
                onChange={(e) => setUploadForm({ ...uploadForm, category: e.target.value })}
                style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px' }}
              >
                {entityType === 'organization' ? (
                  <option value="Organization">Organization</option>
                ) : (
                  <option value="Identity">Identity</option>
                )}
                <option value="Bank">Bank</option>
                <option value="Other">Other</option>
              </select>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setUploadForm((prev) => ({
                      ...prev,
                      fileName: file.name,
                      fileUrl: `/uploads/${file.name}`,
                      name: prev.name || file.name,
                    }));
                  }
                }}
                style={{ fontSize: '13px' }}
              />
              <input
                placeholder="File Name (e.g. document.pdf)"
                value={uploadForm.fileName}
                onChange={(e) => setUploadForm({ ...uploadForm, fileName: e.target.value })}
                style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px' }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '18px' }}>
              <button type="button" className="btn-view" onClick={() => setShowUploadModal(false)}>
                Cancel
              </button>
              <button
                type="submit"
                className="btn-view"
                disabled={uploading}
                style={{ background: '#1A56DB', color: '#fff', borderColor: '#1A56DB' }}
              >
                {uploading ? 'Uploading...' : 'Upload'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Documents;
