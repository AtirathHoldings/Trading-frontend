import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Upload,
  ChevronDown,
  Search,
  X,
  ArrowUp,
  FileText,
  PieChart as PieChartIcon,
  BarChart2,
  Download,
  Eye
} from 'lucide-react';
import Header from '../../components/Header';
import { adminSubsidiaryApi, adminParentApi } from '../adminApi';
import '../../adminstyle/subsidarystyle/CompanyDocuments.css';

interface DocumentItem {
  id: number;
  name: string;
  category: 'Statutory' | 'Regulatory' | 'Corporate' | 'Financial' | 'Others';
  documentType: string;
  fileFormat: 'PDF' | 'DOCX';
  uploadedOn: string;
  expiryDate: string;
  status: 'Verified' | 'Active' | 'Expiring Soon' | 'Expired';
  fileName: string;
  fileSize: string;
  uploadedTime: string;
  uploadedBy: string;
  documentNumber: string;
  issuedBy: string;
  description: string;
}

interface PieSlice {
  name: string;
  count: number;
  pct: number;
  color: string;
}

const SolidPieChart: React.FC<{ slices: PieSlice[]; emptyLabel?: string }> = ({ slices }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const nonZero = slices.filter((s) => s.count > 0);
  if (nonZero.length === 0) {
    return (
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        <svg viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="#e2e8f0" />
        </svg>
      </div>
    );
  }

  const total = nonZero.reduce((sum, s) => sum + s.count, 0);
  const hoveredSlice = hoveredIdx !== null ? nonZero[hoveredIdx] : null;

  if (nonZero.length === 1) {
    const only = nonZero[0];
    return (
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        <svg viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            fill={only.color}
            style={{ cursor: 'pointer', transition: 'transform 0.15s ease', transformOrigin: '50px 50px', transform: hoveredIdx === 0 ? 'scale(1.04)' : 'scale(1)' }}
            onMouseEnter={() => setHoveredIdx(0)}
            onMouseLeave={() => setHoveredIdx(null)}
          />
        </svg>
        {hoveredSlice && (
          <div
            style={{
              position: 'absolute',
              top: '-6px',
              left: '50%',
              transform: 'translateX(-50%)',
              backgroundColor: '#0f172a',
              color: '#ffffff',
              fontSize: '10px',
              fontWeight: 600,
              padding: '4px 8px',
              borderRadius: '6px',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.2)',
              zIndex: 20,
            }}
          >
            {hoveredSlice.name}: {hoveredSlice.pct.toFixed(1)}% ({hoveredSlice.count})
          </div>
        )}
      </div>
    );
  }

  let cumulativeAngle = -90;
  const cx = 50;
  const cy = 50;
  const r = 45;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <svg viewBox="0 0 100 100">
        {nonZero.map((slice, idx) => {
          const angle = (slice.count / total) * 360;
          const startRad = (cumulativeAngle * Math.PI) / 180;
          const endRad = ((cumulativeAngle + angle) * Math.PI) / 180;
          const x1 = cx + r * Math.cos(startRad);
          const y1 = cy + r * Math.sin(startRad);
          const x2 = cx + r * Math.cos(endRad);
          const y2 = cy + r * Math.sin(endRad);
          const largeArc = angle > 180 ? 1 : 0;
          const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
          cumulativeAngle += angle;
          const isHovered = hoveredIdx === idx;
          return (
            <path
              key={slice.name}
              d={d}
              fill={slice.color}
              stroke="#ffffff"
              strokeWidth="1"
              style={{
                cursor: 'pointer',
                transition: 'transform 0.15s ease, opacity 0.15s ease',
                transformOrigin: '50px 50px',
                transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                opacity: hoveredIdx !== null && !isHovered ? 0.78 : 1,
              }}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
          );
        })}
      </svg>
      {hoveredSlice && (
        <div
          style={{
            position: 'absolute',
            top: '-6px',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: '#0f172a',
            color: '#ffffff',
            fontSize: '10px',
            fontWeight: 600,
            padding: '4px 8px',
            borderRadius: '6px',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            boxShadow: '0 4px 12px rgba(15, 23, 42, 0.2)',
            zIndex: 20,
          }}
        >
          {hoveredSlice.name}: {hoveredSlice.pct.toFixed(1)}% ({hoveredSlice.count})
        </div>
      )}
    </div>
  );
};

const CompanyDocuments: React.FC = () => {
  const [selectedSubsidiary, setSelectedSubsidiary] = useState('Atirath Holdings');
  const [subsidiaryOptions, setSubsidiaryOptions] = useState<string[]>([]);
  const [isSubsidiaryMenuOpen, setIsSubsidiaryMenuOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Verified' | 'Active' | 'Expiring Soon' | 'Expired'>('All');
  const [isStatusMenuOpen, setIsStatusMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('All Documents');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDocId, setSelectedDocId] = useState<number | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [activeDetailsTab, setActiveDetailsTab] = useState<'Details' | 'Version History' | 'Access Control' | 'Activity'>('Details');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [editingDocId, setEditingDocId] = useState<number | null>(null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  const actionsRef = useRef<HTMLDivElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  // Upload / Edit Document Modal State
  const [newDocName, setNewDocName] = useState('');
  const [newCategory, setNewCategory] = useState<DocumentItem['category']>('Statutory');
  const [newDocType, setNewDocType] = useState('Incorporation');
  const [newFileFormat, setNewFileFormat] = useState<'PDF' | 'DOCX'>('PDF');
  const [newDocNumber, setNewDocNumber] = useState('');
  const [newIssuedBy, setNewIssuedBy] = useState('');
  const [newDescription, setNewDescription] = useState('');

  const mapDoc = (d: any, idx: number): DocumentItem => ({
    id: d.number || Number(d.id) || idx + 1,
    name: d.documentName || d.name || '',
    category: (d.category || 'Statutory') as any,
    documentType: d.documentType || 'General',
    fileFormat: (d.fileType || d.fileFormat || 'PDF') as any,
    uploadedOn: d.uploadedOn || '01 Jan 2026',
    expiryDate: d.expiryDate || '-',
    status: (d.status || 'Verified') as any,
    fileName: d.fileName || `${(d.documentName || d.name || 'document').replace(/\s+/g, '_')}.pdf`,
    fileSize: d.fileSize || '1.5 MB',
    uploadedTime: d.uploadedTime || '01 Jan 2026, 10:00 AM',
    uploadedBy: d.uploadedBy || 'Admin User',
    documentNumber: d.documentNumber || `DOC-${String(d.number || d.id || idx + 1).padStart(4, '0')}`,
    issuedBy: d.issuedBy || 'Ministry of Corporate Affairs',
    description: d.description || 'Corporate filing document.'
  });

  const [documentsList, setDocumentsList] = useState<DocumentItem[]>([]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (actionsRef.current && !actionsRef.current.contains(e.target as Node)) {
        setIsSubsidiaryMenuOpen(false);
        setIsStatusMenuOpen(false);
      }
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getDashboard().then((data: any) => {
      if (!isMounted || !data || !Array.isArray(data.subsidiaries)) return;
      const names = data.subsidiaries
        .map((s: any) => s.name || s.companyName)
        .filter((n: any): n is string => Boolean(n));
      if (names.length > 0) {
        setSubsidiaryOptions(names);
      }
    });
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    let isMounted = true;
    setSelectedDocId(null);
    setIsDetailsOpen(false);
    adminSubsidiaryApi.getCompanyDocuments(selectedSubsidiary).then((data: any) => {
      if (isMounted && data?.documents) {
        setDocumentsList(data.documents.map(mapDoc));
      } else if (isMounted) {
        setDocumentsList([]);
      }
    });
    return () => { isMounted = false; };
  }, [selectedSubsidiary]);

  const getStatusClass = (status?: string) => {
    const s = (status || 'Verified').toLowerCase();
    if (s.includes('expiring')) return 'expiring';
    if (s === 'expired') return 'expired';
    if (s === 'active') return 'active';
    return 'verified';
  };

  // Tab & Status Filtering
  const filteredDocuments = (documentsList || []).filter((doc) => {
    if (statusFilter !== 'All' && (doc.status || 'Verified') !== statusFilter) return false;

    const q = (searchQuery || '').toLowerCase();
    const matchesSearch =
      (doc.name || (doc as any).documentName || '').toLowerCase().includes(q) ||
      (doc.category || '').toLowerCase().includes(q) ||
      (doc.documentType || '').toLowerCase().includes(q) ||
      (doc.status || '').toLowerCase().includes(q);

    if (!matchesSearch) return false;

    if (activeTab !== 'All Documents') return doc.category === activeTab;
    return true;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery, selectedSubsidiary, statusFilter, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredDocuments.length / pageSize));
  const paginatedDocuments = filteredDocuments.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const selectedDoc = selectedDocId !== null
    ? documentsList.find(d => d.id === selectedDocId) || null
    : null;

  const openUploadModal = () => {
    setEditingDocId(null);
    setNewDocName('');
    setNewCategory('Statutory');
    setNewDocType('Incorporation');
    setNewFileFormat('PDF');
    setNewDocNumber('');
    setNewIssuedBy('');
    setNewDescription('');
    setIsUploadModalOpen(true);
  };

  const openEditDocModal = (doc: DocumentItem) => {
    setEditingDocId(doc.id);
    setNewDocName(doc.name);
    setNewCategory(doc.category);
    setNewDocType(doc.documentType);
    setNewFileFormat(doc.fileFormat);
    setNewDocNumber(doc.documentNumber);
    setNewIssuedBy(doc.issuedBy);
    setNewDescription(doc.description);
    setIsMoreMenuOpen(false);
    setIsUploadModalOpen(true);
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName.trim()) return;

    if (editingDocId !== null) {
      setDocumentsList(prev =>
        prev.map(d =>
          d.id === editingDocId
            ? {
                ...d,
                name: newDocName,
                category: newCategory,
                documentType: newDocType,
                fileFormat: newFileFormat,
                documentNumber: newDocNumber || d.documentNumber,
                issuedBy: newIssuedBy || d.issuedBy,
                description: newDescription || d.description,
                fileName: `${newDocName.toLowerCase().replace(/\s+/g, '_')}.${newFileFormat.toLowerCase()}`
              }
            : d
        )
      );
      setSelectedDocId(editingDocId);
      setIsDetailsOpen(true);
    } else {
      const newId = documentsList.reduce((max, d) => Math.max(max, d.id), 0) + 1;
      const newDoc: DocumentItem = {
        id: newId,
        name: newDocName,
        category: newCategory,
        documentType: newDocType,
        fileFormat: newFileFormat,
        uploadedOn: '04 Dec 2026',
        expiryDate: '-',
        status: 'Verified',
        fileName: `${newDocName.toLowerCase().replace(/\s+/g, '_')}.${newFileFormat.toLowerCase()}`,
        fileSize: '1.5 MB',
        uploadedTime: '04 Dec 2026, Just now',
        uploadedBy: 'Admin User',
        documentNumber: newDocNumber || `DOC-${newId}-2026`,
        issuedBy: newIssuedBy || 'Issuing Authority',
        description: newDescription || `Uploaded document record for ${newDocName}.`
      };
      setDocumentsList(prev => [newDoc, ...prev]);
      setSelectedDocId(newId);
      setIsDetailsOpen(true);
    }

    setIsUploadModalOpen(false);
    setEditingDocId(null);
    setNewDocName('');
    setNewDocNumber('');
    setNewIssuedBy('');
    setNewDescription('');
  };

  const handleDownloadDoc = (doc: DocumentItem) => {
    const content = [
      `Document Name: ${doc.name}`,
      `Document Number: ${doc.documentNumber}`,
      `Category: ${doc.category}`,
      `Document Type: ${doc.documentType}`,
      `Subsidiary: ${selectedSubsidiary}`,
      `Status: ${doc.status}`,
      `Issued By: ${doc.issuedBy}`,
      `Uploaded On: ${doc.uploadedTime}`,
      `Expiry Date: ${doc.expiryDate}`,
      `Description: ${doc.description}`
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = doc.fileName || `${doc.name.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleChangeDocStatus = (docId: number, status: DocumentItem['status']) => {
    setDocumentsList(prev => prev.map(d => (d.id === docId ? { ...d, status } : d)));
    setIsMoreMenuOpen(false);
  };

  const handleRemoveDoc = (docId: number) => {
    setDocumentsList(prev => prev.filter(d => d.id !== docId));
    setIsMoreMenuOpen(false);
    setIsDetailsOpen(false);
    setSelectedDocId(null);
  };

  // Dynamic Analytics Computations
  const categorySlices: PieSlice[] = useMemo(() => {
    const palette = ['#2563eb', '#a855f7', '#eab308', '#10b981', '#f43f5e', '#06b6d4', '#f97316', '#6366f1'];
    const counts: Record<string, number> = {};
    documentsList.forEach(doc => {
      const cat = doc.category || 'Others';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    const total = documentsList.length || 1;
    return Object.entries(counts).map(([name, count], idx) => ({
      name,
      count,
      pct: (count / total) * 100,
      color: palette[idx % palette.length]
    }));
  }, [documentsList]);

  const statusSlices: PieSlice[] = useMemo(() => {
    const colorMap: Record<string, string> = {
      Verified: '#10b981',
      Active: '#06b6d4',
      'Expiring Soon': '#f59e0b',
      Expired: '#ef4444'
    };
    const fallbackPalette = ['#10b981', '#06b6d4', '#f59e0b', '#ef4444', '#6366f1'];
    const counts: Record<string, number> = {};
    documentsList.forEach(doc => {
      const st = doc.status || 'Verified';
      counts[st] = (counts[st] || 0) + 1;
    });
    const total = documentsList.length || 1;
    return Object.entries(counts).map(([name, count], idx) => ({
      name,
      count,
      pct: (count / total) * 100,
      color: colorMap[name] || fallbackPalette[idx % fallbackPalette.length]
    }));
  }, [documentsList]);

  const expiryBars = useMemo(() => {
    const buckets = [
      { label: '< 3 Months', count: 0, color: '#eab308' },
      { label: '3 - 6 Months', count: 0, color: '#f97316' },
      { label: '6 - 12 Months', count: 0, color: '#3b82f6' },
      { label: '> 1 Year', count: 0, color: '#94a3b8' }
    ];
    const now = new Date();
    documentsList.forEach(doc => {
      if (!doc.expiryDate || doc.expiryDate === '-') return;
      const dt = new Date(doc.expiryDate);
      if (isNaN(dt.getTime())) return;
      const diffMonths = (dt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24 * 30);
      if (diffMonths < 3) buckets[0].count += 1;
      else if (diffMonths <= 6) buckets[1].count += 1;
      else if (diffMonths <= 12) buckets[2].count += 1;
      else buckets[3].count += 1;
    });
    const maxCount = Math.max(1, ...buckets.map(b => b.count));
    return buckets.map(b => ({
      ...b,
      height: b.count === 0 ? '4px' : `${Math.max(15, Math.round((b.count / maxCount) * 85))}%`
    }));
  }, [documentsList]);

  return (
    <div className="cdoc-container">
      <Header />

      <div className="cdoc-content">
        {/* Title Area */}
        <div className="cdoc-header-row">
          <div className="cdoc-title-area">
            <h1>Company Documents</h1>
            <p>Manage all statutory, regulatory, corporate and operational documents.</p>
          </div>

          {/* Right Action Controls */}
          <div className="cdoc-actions-area" ref={actionsRef}>
            <div style={{ position: 'relative' }}>
              <button
                className="cdoc-select-btn"
                type="button"
                onClick={() => {
                  setIsSubsidiaryMenuOpen((prev) => !prev);
                  setIsStatusMenuOpen(false);
                }}
              >
                <span>{selectedSubsidiary}</span>
                <ChevronDown size={14} />
              </button>

              {isSubsidiaryMenuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 4px)',
                    right: 0,
                    minWidth: '200px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.12)',
                    zIndex: 50,
                    padding: '4px',
                    maxHeight: '240px',
                    overflowY: 'auto',
                  }}
                >
                  {subsidiaryOptions.length === 0 ? (
                    <div style={{ padding: '8px 10px', fontSize: '12px', color: '#64748b' }}>
                      No subsidiaries available
                    </div>
                  ) : (
                    subsidiaryOptions.map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => {
                          setSelectedSubsidiary(sub);
                          setIsSubsidiaryMenuOpen(false);
                        }}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '7px 10px',
                          border: 'none',
                          borderRadius: '6px',
                          backgroundColor: selectedSubsidiary === sub ? '#eff6ff' : 'transparent',
                          color: selectedSubsidiary === sub ? '#2563eb' : '#334155',
                          fontSize: '12px',
                          fontWeight: selectedSubsidiary === sub ? 600 : 500,
                          cursor: 'pointer',
                        }}
                      >
                        {sub}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <div style={{ position: 'relative' }}>
              <button
                className="cdoc-status-pill"
                type="button"
                onClick={() => {
                  setIsStatusMenuOpen((prev) => !prev);
                  setIsSubsidiaryMenuOpen(false);
                }}
                style={{
                  cursor: 'pointer',
                  ...(statusFilter === 'Expired'
                    ? { backgroundColor: '#fee2e2', color: '#dc2626', borderColor: '#fecaca' }
                    : statusFilter === 'Expiring Soon'
                    ? { backgroundColor: '#fef3c7', color: '#d97706', borderColor: '#fde68a' }
                    : statusFilter === 'All'
                    ? { backgroundColor: '#f1f5f9', color: '#334155', borderColor: '#cbd5e1' }
                    : {}),
                }}
              >
                <span
                  className="cdoc-status-dot"
                  style={{
                    backgroundColor:
                      statusFilter === 'Expired'
                        ? '#dc2626'
                        : statusFilter === 'Expiring Soon'
                        ? '#d97706'
                        : statusFilter === 'All'
                        ? '#2563eb'
                        : undefined,
                  }}
                ></span>
                <span>{statusFilter === 'All' ? 'All Status' : statusFilter}</span>
                <ChevronDown size={13} style={{ marginLeft: 2 }} />
              </button>

              {isStatusMenuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 4px)',
                    right: 0,
                    minWidth: '150px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.12)',
                    zIndex: 50,
                    padding: '4px',
                  }}
                >
                  {(['All', 'Verified', 'Active', 'Expiring Soon', 'Expired'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setStatusFilter(opt);
                        setIsStatusMenuOpen(false);
                      }}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '7px 10px',
                        border: 'none',
                        borderRadius: '6px',
                        backgroundColor: statusFilter === opt ? '#eff6ff' : 'transparent',
                        color: statusFilter === opt ? '#2563eb' : '#334155',
                        fontSize: '12px',
                        fontWeight: statusFilter === opt ? 600 : 500,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <span
                        style={{
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          backgroundColor:
                            opt === 'Verified' || opt === 'Active'
                              ? '#22c55e'
                              : opt === 'Expiring Soon'
                              ? '#f59e0b'
                              : opt === 'Expired'
                              ? '#ef4444'
                              : '#2563eb',
                        }}
                      />
                      <span>{opt === 'All' ? 'All Status' : opt}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              className="cdoc-btn-upload"
              onClick={openUploadModal}
              type="button"
            >
              <Upload size={14} />
              <span>Upload Document</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Top Stat Cards */}
        <div className="cdoc-kpi-grid">
          <div className="cdoc-kpi-card card-blue">
            <div className="cdoc-kpi-icon-box blue">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2Z" fill="#2563eb" />
                <path d="M14 2V8H20" fill="#93c5fd" />
                <line x1="8" y1="13" x2="16" y2="13" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
                <line x1="8" y1="17" x2="13" y2="17" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </div>
            <div className="cdoc-kpi-info">
              <span className="cdoc-kpi-title">Total Documents</span>
              <span className="cdoc-kpi-value">{documentsList.length}</span>
              <div className="cdoc-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          <div className="cdoc-kpi-card card-green">
            <div className="cdoc-kpi-icon-box green">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L4 5V11.09C4 16.14 7.41 20.85 12 22C16.59 20.85 20 16.14 20 11.09V5L12 2Z" fill="#16a34a" />
                <path d="M8.5 11.5L11 14L15.5 9.5" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="cdoc-kpi-info">
              <span className="cdoc-kpi-title">Verified Documents</span>
              <span className="cdoc-kpi-value">{documentsList.filter(d => d.status === 'Verified').length}</span>
              <div className="cdoc-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          <div className="cdoc-kpi-card card-rose">
            <div className="cdoc-kpi-icon-box rose">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10.5" fill="#ef4444" />
                <line x1="12" y1="7" x2="12" y2="13" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="12" cy="16.8" r="1.3" fill="#ffffff" />
              </svg>
            </div>
            <div className="cdoc-kpi-info">
              <span className="cdoc-kpi-title">Expiring Soon</span>
              <span className="cdoc-kpi-value">{documentsList.filter(d => d.status === 'Expiring Soon').length}</span>
              <div className="cdoc-kpi-trend negative">
                <ArrowUp size={11} strokeWidth={2.8} color="#dc2626" />
                <span style={{ color: '#dc2626' }}>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          <div className="cdoc-kpi-card card-purple">
            <div className="cdoc-kpi-icon-box purple">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="#7c3aed">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                <path d="M19.5 11c1.38 0 2.5-1.12 2.5-2.5S20.88 6 19.5 6s-2.5 1.12-2.5 2.5 1.12 2.5 2.5 2.5zm0 1.5c-1.25 0-2.45.31-3.5.85 1.19.89 2 2.21 2 3.65v2h5v-2c0-1.87-3.33-2.85-5.5-2.85z" />
                <path d="M4.5 11c1.38 0 2.5-1.12 2.5-2.5S5.88 6 4.5 6 2 7.12 2 8.5 3.12 11 4.5 11zm0 1.5C2.33 12.5 0 13.48 0 15.35v2h5v-2c0-1.44.81-2.76 2-3.65-1.05-.54-2.25-.85-3.5-.85z" />
              </svg>
            </div>
            <div className="cdoc-kpi-info">
              <span className="cdoc-kpi-title">Document Categories</span>
              <span className="cdoc-kpi-value">{new Set(documentsList.map(d => d.category).filter(Boolean)).size}</span>
              <div className="cdoc-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Top Section: Table (Left) + Document Details (Right) Equal Height Grid */}
        <div className={`cdoc-table-details-grid ${!isDetailsOpen ? 'details-closed' : ''}`}>
          {/* Left Table Card */}
          <div className="cdoc-card cdoc-table-card">
            <div className="cdoc-card-header">
              <div className="cdoc-tabs-nav">
                <button
                  className={`cdoc-tab-btn ${activeTab === 'All Documents' ? 'active' : ''}`}
                  onClick={() => setActiveTab('All Documents')}
                >
                  All Documents ({documentsList.length})
                </button>
                {categorySlices.map((cat) => (
                  <button
                    key={cat.name}
                    className={`cdoc-tab-btn ${activeTab === cat.name ? 'active' : ''}`}
                    onClick={() => setActiveTab(cat.name)}
                  >
                    {cat.name} ({cat.count})
                  </button>
                ))}
              </div>

              <div className="cdoc-table-controls">
                <div className="cdoc-search-box">
                  <Search size={13} />
                  <input
                    type="text"
                    placeholder="Search by document name, category..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Table Data */}
            <div className="cdoc-table-wrapper">
              <table className="cdoc-table">
                <thead>
                  <tr>
                    <th>Document Name</th>
                    <th>Category</th>
                    <th>Document Type</th>
                    <th>File Type</th>
                    <th>Uploaded On</th>
                    <th>Expiry Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedDocuments.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                        No documents found
                      </td>
                    </tr>
                  ) : (
                    paginatedDocuments.map((item, idx) => {
                      const isSelected = isDetailsOpen && selectedDocId === item.id;
                      const catClass = (item.category || '').toLowerCase();
                      const statusClass = getStatusClass(item.status);
                      const rowNum = (currentPage - 1) * pageSize + idx + 1;

                      return (
                        <tr
                          key={item.id}
                          className={`${isSelected ? 'selected-row' : ''}`}
                          onClick={() => {
                            setSelectedDocId(item.id);
                            setIsDetailsOpen(true);
                          }}
                        >
                          <td>
                            <div className="cdoc-name-cell">
                              <FileText
                                size={14}
                                className={`cdoc-file-icon ${(item.fileFormat || 'pdf').toLowerCase()}`}
                              />
                              <span className="cdoc-name-text">{item.name}</span>
                            </div>
                          </td>
                          <td>
                            <span className={`cdoc-cat-badge ${catClass}`}>
                              {item.category}
                            </span>
                          </td>
                          <td>
                            <span className="cdoc-type-text">{item.documentType}</span>
                          </td>
                          <td>
                            <span className={`cdoc-fmt-badge ${(item.fileFormat || 'pdf').toLowerCase()}`}>
                              {item.fileFormat}
                            </span>
                          </td>
                          <td>
                            <span className="cdoc-date-text">{item.uploadedOn}</span>
                          </td>
                          <td>
                            <span className="cdoc-date-text">{item.expiryDate}</span>
                          </td>
                          <td>
                            <span className={`cdoc-status-badge ${statusClass}`}>
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            <div className="cdoc-table-footer">
              <div>
                Showing {filteredDocuments.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} to{' '}
                {Math.min(currentPage * pageSize, filteredDocuments.length)} of {filteredDocuments.length} documents
              </div>

              <div className="cdoc-pagination-controls">
                <div className="cdoc-page-btns">
                  <button
                    className="cdoc-page-btn"
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  >
                    &lt;
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      className={`cdoc-page-btn ${currentPage === page ? 'active' : ''}`}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    className="cdoc-page-btn"
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  >
                    &gt;
                  </button>
                </div>

                <select
                  className="cdoc-page-size-select"
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                >
                  <option value={10}>10 / page</option>
                  <option value={25}>25 / page</option>
                  <option value={50}>50 / page</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right Column: Document Details Card (Equal Height) */}
          {isDetailsOpen && selectedDoc && (
            <div className="cdoc-card cdoc-details-card">
              <div className="cdoc-details-body">
                <div className="cdoc-details-header">
                  <h3>Document Details</h3>
                  <button
                    className="cdoc-close-btn"
                    onClick={() => setIsDetailsOpen(false)}
                    title="Close"
                    type="button"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="cdoc-details-banner">
                  <div className="cdoc-banner-icon-box">
                    <span>{selectedDoc.fileFormat}</span>
                  </div>
                  <div className="cdoc-banner-meta">
                    <div className="cdoc-banner-top">
                      <span className="cdoc-banner-name">{selectedDoc.name}</span>
                      <span className={`cdoc-status-badge ${getStatusClass(selectedDoc.status)}`}>
                        <span className="cdoc-dot-inline" />
                        {selectedDoc.status}
                      </span>
                    </div>
                    <div className="cdoc-banner-badges">
                      <span className="cdoc-badge-pill statutory">{selectedDoc.category}</span>
                      <span className="cdoc-badge-pill">{selectedDoc.documentType}</span>
                    </div>
                  </div>
                </div>

                <div className="cdoc-details-tabs">
                  {(['Details', 'Version History', 'Access Control', 'Activity'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      className={`cdoc-dtab-btn ${activeDetailsTab === tab ? 'active' : ''}`}
                      onClick={() => setActiveDetailsTab(tab)}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                {activeDetailsTab === 'Details' && (
                  <>
                    <div className="cdoc-details-list">
                      <div className="cdoc-kv-row">
                        <span className="cdoc-kv-label">Document Name</span>
                        <span className="cdoc-kv-value">{selectedDoc.name}</span>
                      </div>
                      <div className="cdoc-kv-row">
                        <span className="cdoc-kv-label">Category</span>
                        <span className="cdoc-kv-value">{selectedDoc.category}</span>
                      </div>
                      <div className="cdoc-kv-row">
                        <span className="cdoc-kv-label">Document Type</span>
                        <span className="cdoc-kv-value">{selectedDoc.documentType}</span>
                      </div>
                      <div className="cdoc-kv-row">
                        <span className="cdoc-kv-label">File Name</span>
                        <span className="cdoc-kv-value" style={{ color: '#2563eb' }}>{selectedDoc.fileName}</span>
                      </div>
                      <div className="cdoc-kv-row">
                        <span className="cdoc-kv-label">File Size</span>
                        <span className="cdoc-kv-value">{selectedDoc.fileSize}</span>
                      </div>
                      <div className="cdoc-kv-row">
                        <span className="cdoc-kv-label">Uploaded On</span>
                        <span className="cdoc-kv-value">{selectedDoc.uploadedTime}</span>
                      </div>
                      <div className="cdoc-kv-row">
                        <span className="cdoc-kv-label">Uploaded By</span>
                        <span className="cdoc-kv-value">{selectedDoc.uploadedBy}</span>
                      </div>
                      <div className="cdoc-kv-row">
                        <span className="cdoc-kv-label">Expiry Date</span>
                        <span className="cdoc-kv-value">{selectedDoc.expiryDate}</span>
                      </div>
                      <div className="cdoc-kv-row">
                        <span className="cdoc-kv-label">Status</span>
                        <span className={`cdoc-status-badge ${getStatusClass(selectedDoc.status)}`}>
                          <span className="cdoc-dot-inline" />
                          {selectedDoc.status}
                        </span>
                      </div>
                      <div className="cdoc-kv-row">
                        <span className="cdoc-kv-label">Document Number</span>
                        <span className="cdoc-kv-value">{selectedDoc.documentNumber}</span>
                      </div>
                      <div className="cdoc-kv-row">
                        <span className="cdoc-kv-label">Issued By</span>
                        <span className="cdoc-kv-value">{selectedDoc.issuedBy}</span>
                      </div>
                    </div>

                    <div className="cdoc-desc-box">
                      <span className="cdoc-desc-title">Description</span>
                      <p className="cdoc-desc-content">{selectedDoc.description}</p>
                    </div>
                  </>
                )}

                {activeDetailsTab === 'Version History' && (
                  <div className="cdoc-tab-empty-pane">
                    <div className="cdoc-vh-item current">
                      <div className="cdoc-vh-header">
                        <span className="cdoc-vh-ver">v1.2 (Current)</span>
                        <span className="cdoc-status-badge verified">
                          <span className="cdoc-dot-inline" />
                          Current
                        </span>
                      </div>
                      <span className="cdoc-vh-date">{selectedDoc.uploadedTime}</span>
                      <span className="cdoc-vh-by">Updated by {selectedDoc.uploadedBy}</span>
                    </div>
                    <div className="cdoc-vh-item">
                      <div className="cdoc-vh-header">
                        <span className="cdoc-vh-ver">v1.1</span>
                      </div>
                      <span className="cdoc-vh-date">10 Jan 2024, 02:15 PM</span>
                      <span className="cdoc-vh-by">Updated by Admin User</span>
                    </div>
                  </div>
                )}

                {activeDetailsTab === 'Access Control' && (
                  <div className="cdoc-tab-empty-pane">
                    <div className="cdoc-ac-row">
                      <span className="cdoc-kv-label">Access Level</span>
                      <span className="cdoc-kv-value">Confidential (Board & Admin)</span>
                    </div>
                    <div className="cdoc-ac-row">
                      <span className="cdoc-kv-label">Allowed Roles</span>
                      <span className="cdoc-kv-value">Admin, Director, Auditor</span>
                    </div>
                    <div className="cdoc-ac-row">
                      <span className="cdoc-kv-label">Downloadable</span>
                      <span className="cdoc-status-badge verified">
                        <span className="cdoc-dot-inline" />
                        Allowed
                      </span>
                    </div>
                  </div>
                )}

                {activeDetailsTab === 'Activity' && (
                  <div className="cdoc-tab-empty-pane">
                    <div className="cdoc-act-item">
                      <span className="cdoc-dot-inline" style={{ color: '#2563eb', marginTop: 5 }} />
                      <div className="cdoc-act-info">
                        <span className="cdoc-act-text">Document status: {selectedDoc.status}</span>
                        <span className="cdoc-act-time">{selectedDoc.uploadedTime}</span>
                      </div>
                    </div>
                    <div className="cdoc-act-item">
                      <span className="cdoc-dot-inline" style={{ color: '#16a34a', marginTop: 5 }} />
                      <div className="cdoc-act-info">
                        <span className="cdoc-act-text">Document uploaded by {selectedDoc.uploadedBy}</span>
                        <span className="cdoc-act-time">{selectedDoc.uploadedTime}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Action Buttons */}
              <div className="cdoc-details-actions">
                <button
                  className="cdoc-btn-download"
                  type="button"
                  onClick={() => handleDownloadDoc(selectedDoc)}
                >
                  <Download size={14} />
                  <span>Download</span>
                </button>

                <button
                  className="cdoc-btn-view"
                  type="button"
                  onClick={() => setIsPreviewModalOpen(true)}
                >
                  <Eye size={14} />
                  <span>View</span>
                </button>

                <div style={{ position: 'relative' }} ref={moreMenuRef}>
                  <button
                    className="cdoc-btn-more-doc"
                    type="button"
                    onClick={() => setIsMoreMenuOpen((prev) => !prev)}
                  >
                    <span>More</span>
                    <ChevronDown size={14} />
                  </button>

                  {isMoreMenuOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 'calc(100% + 6px)',
                        right: 0,
                        minWidth: '165px',
                        backgroundColor: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        boxShadow: '0 8px 20px rgba(15, 23, 42, 0.14)',
                        zIndex: 60,
                        padding: '4px',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => openEditDocModal(selectedDoc)}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '7px 10px',
                          border: 'none',
                          borderRadius: '6px',
                          backgroundColor: 'transparent',
                          color: '#334155',
                          fontSize: '11.5px',
                          fontWeight: 500,
                          cursor: 'pointer',
                        }}
                      >
                        Edit Document
                      </button>
                      <button
                        type="button"
                        onClick={() => handleChangeDocStatus(selectedDoc.id, 'Verified')}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '7px 10px',
                          border: 'none',
                          borderRadius: '6px',
                          backgroundColor: 'transparent',
                          color: '#15803d',
                          fontSize: '11.5px',
                          fontWeight: 500,
                          cursor: 'pointer',
                        }}
                      >
                        Mark as Verified
                      </button>
                      <button
                        type="button"
                        onClick={() => handleChangeDocStatus(selectedDoc.id, 'Expiring Soon')}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '7px 10px',
                          border: 'none',
                          borderRadius: '6px',
                          backgroundColor: 'transparent',
                          color: '#d97706',
                          fontSize: '11.5px',
                          fontWeight: 500,
                          cursor: 'pointer',
                        }}
                      >
                        Mark Expiring Soon
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveDoc(selectedDoc.id)}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '7px 10px',
                          border: 'none',
                          borderRadius: '6px',
                          backgroundColor: 'transparent',
                          color: '#dc2626',
                          fontSize: '11.5px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Remove Document
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom 3 Analytics Cards (Solid Pie Charts + Expiry Timeline) */}
        <div className="cdoc-analytics-row">
          <div className="cdoc-chart-card">
            <div className="cdoc-chart-header">
              <PieChartIcon size={14} className="cdoc-chart-icon" />
              <h3>Documents by Category</h3>
            </div>

            <div className="cdoc-donut-container">
              <div className="cdoc-donut-svg-wrapper">
                <SolidPieChart slices={categorySlices} />
              </div>

              <div className="cdoc-donut-legend-col">
                {categorySlices.map((seg) => (
                  <div className="cdoc-legend-row" key={seg.name}>
                    <div className="cdoc-legend-left">
                      <span className="cdoc-legend-dot" style={{ backgroundColor: seg.color }}></span>
                      <span className="cdoc-legend-name">{seg.name}</span>
                    </div>
                    <span className="cdoc-legend-val">{seg.pct.toFixed(1)}% ({seg.count})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="cdoc-chart-card">
            <div className="cdoc-chart-header">
              <PieChartIcon size={14} className="cdoc-chart-icon" />
              <h3>Document Status</h3>
            </div>

            <div className="cdoc-donut-container">
              <div className="cdoc-donut-svg-wrapper">
                <SolidPieChart slices={statusSlices} />
              </div>

              <div className="cdoc-donut-legend-col">
                {statusSlices.map((seg) => (
                  <div className="cdoc-legend-row" key={seg.name}>
                    <div className="cdoc-legend-left">
                      <span className="cdoc-legend-dot" style={{ backgroundColor: seg.color }}></span>
                      <span className="cdoc-legend-name">{seg.name}</span>
                    </div>
                    <span className="cdoc-legend-val">{seg.pct.toFixed(1)}% ({seg.count})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="cdoc-chart-card">
            <div className="cdoc-chart-header">
              <BarChart2 size={14} className="cdoc-chart-icon" />
              <h3>Expiry Timeline</h3>
            </div>

            <div className="cdoc-barchart-wrapper">
              <div className="cdoc-y-axis-title">No. of Documents</div>

              <div className="cdoc-barchart-inner">
                {expiryBars.map((b) => (
                  <div className="cdoc-bar-item" key={b.label}>
                    <span className="cdoc-bar-num">{b.count}</span>
                    <div className="cdoc-bar-rect" style={{ height: b.height, backgroundColor: b.color }}></div>
                    <span className="cdoc-bar-label">{b.label}</span>
                  </div>
                ))}
              </div>

              <div className="cdoc-x-axis-title">Timeline</div>
            </div>
          </div>
        </div>
      </div>

      {/* Upload / Edit Document Modal */}
      {isUploadModalOpen && (
        <div className="cdoc-modal-overlay" onClick={() => setIsUploadModalOpen(false)}>
          <div className="cdoc-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cdoc-modal-header">
              <h3>{editingDocId !== null ? 'Edit Company Document' : 'Upload Company Document'}</h3>
              <button
                className="cdoc-close-btn"
                onClick={() => setIsUploadModalOpen(false)}
                type="button"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit}>
              <div className="cdoc-modal-body">
                <div className="cdoc-form-group">
                  <label>Document Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Certificate of Incorporation"
                    value={newDocName}
                    onChange={(e) => setNewDocName(e.target.value)}
                  />
                </div>

                <div className="cdoc-form-group">
                  <label>Category *</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                  >
                    <option value="Statutory">Statutory</option>
                    <option value="Regulatory">Regulatory</option>
                    <option value="Corporate">Corporate</option>
                    <option value="Financial">Financial</option>
                    <option value="Others">Others</option>
                  </select>
                </div>

                <div className="cdoc-form-group">
                  <label>Document Type *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Incorporation, Governing Document"
                    value={newDocType}
                    onChange={(e) => setNewDocType(e.target.value)}
                  />
                </div>

                <div className="cdoc-form-group">
                  <label>Upload File *</label>
                  <label
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      padding: '16px',
                      border: '1.5px dashed #93c5fd',
                      borderRadius: '10px',
                      backgroundColor: '#f8fafc',
                      cursor: 'pointer',
                      textAlign: 'center'
                    }}
                  >
                    <span style={{ fontSize: '13px', fontWeight: 600, color: '#1d4ed8' }}>
                      Click to choose a file
                    </span>
                    <span style={{ fontSize: '11.5px', color: '#64748b' }}>
                      Supports PDF, DOCX, XLSX, PNG, JPG (auto-detects format)
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        if (!newDocName.trim()) {
                          setNewDocName(file.name.replace(/\.[^/.]+$/, ''));
                        }
                        const ext = file.name.split('.').pop()?.toUpperCase() || '';
                        if (ext === 'DOC' || ext === 'DOCX') setNewFileFormat('DOCX' as any);
                        else if (ext === 'XLS' || ext === 'XLSX') setNewFileFormat('XLSX' as any);
                        else if (ext === 'PNG') setNewFileFormat('PNG' as any);
                        else if (ext === 'JPG' || ext === 'JPEG') setNewFileFormat('JPG' as any);
                        else if (ext === 'PDF') setNewFileFormat('PDF' as any);
                      }}
                    />
                  </label>
                </div>

                <div className="cdoc-form-group">
                  <label>Document Number / Reference</label>
                  <input
                    type="text"
                    placeholder="e.g. CIN: U40100TG2024PLC123456"
                    value={newDocNumber}
                    onChange={(e) => setNewDocNumber(e.target.value)}
                  />
                </div>

                <div className="cdoc-form-group">
                  <label>Issued By</label>
                  <input
                    type="text"
                    placeholder="e.g. Ministry of Corporate Affairs"
                    value={newIssuedBy}
                    onChange={(e) => setNewIssuedBy(e.target.value)}
                  />
                </div>

                <div className="cdoc-form-group">
                  <label>Description</label>
                  <textarea
                    rows={2}
                    placeholder="Short description of the document..."
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                  />
                </div>
              </div>

              <div className="cdoc-modal-footer">
                <button
                  type="button"
                  className="cdoc-modal-btn-cancel"
                  onClick={() => setIsUploadModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="cdoc-modal-btn-submit"
                >
                  {editingDocId !== null ? 'Update' : 'Upload'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Document Preview Modal */}
      {isPreviewModalOpen && selectedDoc && (
        <div className="cdoc-modal-overlay" onClick={() => setIsPreviewModalOpen(false)}>
          <div className="cdoc-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cdoc-modal-header">
              <h3>{selectedDoc.name}</h3>
              <button
                className="cdoc-close-btn"
                onClick={() => setIsPreviewModalOpen(false)}
                type="button"
              >
                <X size={16} />
              </button>
            </div>
            <div className="cdoc-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: '#2563eb' }}>{selectedDoc.fileName}</span>
                <span className={`cdoc-status-badge ${getStatusClass(selectedDoc.status)}`}>
                  <span className="cdoc-dot-inline" />
                  {selectedDoc.status}
                </span>
              </div>
              <div style={{ fontSize: '12px', color: '#475569', backgroundColor: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <p style={{ margin: '0 0 6px' }}><strong>Category:</strong> {selectedDoc.category} ({selectedDoc.documentType})</p>
                <p style={{ margin: '0 0 6px' }}><strong>Document Number:</strong> {selectedDoc.documentNumber}</p>
                <p style={{ margin: '0 0 6px' }}><strong>Issued By:</strong> {selectedDoc.issuedBy}</p>
                <p style={{ margin: '0 0 6px' }}><strong>Uploaded:</strong> {selectedDoc.uploadedTime} by {selectedDoc.uploadedBy}</p>
                <p style={{ margin: 0 }}><strong>Description:</strong> {selectedDoc.description}</p>
              </div>
            </div>
            <div className="cdoc-modal-footer">
              <button
                type="button"
                className="cdoc-modal-btn-cancel"
                onClick={() => setIsPreviewModalOpen(false)}
              >
                Close
              </button>
              <button
                type="button"
                className="cdoc-modal-btn-submit"
                onClick={() => handleDownloadDoc(selectedDoc)}
              >
                Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyDocuments;
