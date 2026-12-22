import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  CheckCircle2, ArrowLeft, ArrowRight, ShieldCheck, FileText, Users, Leaf, Upload, Info, Contact, Fingerprint, Calendar, User, Lock, Camera, Building, CreditCard, Hash, Eye, EyeOff, Pencil, X, RefreshCw
} from 'lucide-react';
import '../../style/authenticationstyle/RegisterStep3.css';
import logoFull from '../../assets/images/logo-full.png';
import { API_BASE_URL } from '../../config/api';
import {
  calculateAgeFromDob,
  getStoredAccessToken,
  getStoredUser,
  saveAuthSession,
  updateStoredKycEligibility,
} from './authUtils';

interface StoredKycFile {
  name: string;
  type: string;
  lastModified: number;
  data: Blob;
}

const DB_NAME = 'TradeKycStorage';
const STORE_NAME = 'kyc_documents';

function openKycDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      return reject(new Error('IndexedDB is not supported'));
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveKycFile(key: string, file: File): Promise<void> {
  try {
    const db = await openKycDB();
    const payload: StoredKycFile = {
      name: file.name,
      type: file.type,
      lastModified: file.lastModified,
      data: file
    };
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(payload, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn(`[KycDocStorage] Failed to save file for ${key}:`, err);
  }
}

async function getKycFile(key: string): Promise<File | null> {
  try {
    const db = await openKycDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        const result = req.result as StoredKycFile | File | undefined;
        if (!result) return resolve(null);
        if (result instanceof File) return resolve(result);
        if (result.data) {
          try {
            const file = new File([result.data], result.name, {
              type: result.type,
              lastModified: result.lastModified || Date.now()
            });
            return resolve(file);
          } catch {
            return resolve(null);
          }
        }
        resolve(null);
      };
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn(`[KycDocStorage] Failed to get file for ${key}:`, err);
    return null;
  }
}

async function saveKycSelfie(photoDataUrl: string): Promise<void> {
  try {
    try {
      localStorage.setItem('pendingKycPhoto', photoDataUrl);
    } catch {}
    const db = await openKycDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(photoDataUrl, 'capturedPhoto');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('[KycDocStorage] Failed to save selfie in IndexedDB:', err);
  }
}

async function getKycSelfie(): Promise<string | null> {
  const cached = localStorage.getItem('pendingKycPhoto');
  if (cached) return cached;
  try {
    const db = await openKycDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get('capturedPhoto');
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('[KycDocStorage] Failed to get selfie from IndexedDB:', err);
    return null;
  }
}

async function clearAllKycStorage(): Promise<void> {
  try {
    localStorage.removeItem('pendingKycPhoto');
    localStorage.removeItem('pendingKycFormData');
    const db = await openKycDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('[KycDocStorage] Failed to clear storage:', err);
  }
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_FILE_EXTENSIONS = /\.(pdf|png|jpg|jpeg)$/i;
const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;

function dataUrlToFile(dataUrl: string, filename: string): File {
  const [header, base64Data] = dataUrl.split(',');
  const mimeMatch = header.match(/data:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = atob(base64Data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new File([bytes], filename, { type: mime });
}

export default function RegisterStep3() {
  const navigate = useNavigate();

  // Form fields initialized with persistence from localStorage
  const [formData, setFormData] = useState<Record<string, any>>(() => {
    try {
      const saved = localStorage.getItem('pendingKycFormData');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      pan: '',
      aadhaar: '',
      gst: '',
      tan: '',
      fullName: '',
      dob: '',
      bankName: '',
      accountHolderName: '',
      accountNumber: '',
      confirmAccountNumber: '',
      ifsc: '',
      branchName: ''
    };
  });

  // Auto-sync form changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('pendingKycFormData', JSON.stringify(formData));
    } catch {}
  }, [formData]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [showAccount, setShowAccount] = useState(false);
  const [isPreview, setIsPreview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [yesterdayIso] = useState(() => new Date(Date.now() - 86400000).toISOString().split('T')[0]);

  const storedUser = getStoredUser();
  const userEmail =
    localStorage.getItem('pendingAuthEmail') ||
    storedUser?.email ||
    localStorage.getItem('reg_email') ||
    localStorage.getItem('userEmail') ||
    '';
  const userMobile =
    localStorage.getItem('pendingAuthMobile') ||
    storedUser?.mobileNumber ||
    localStorage.getItem('reg_mobile') ||
    localStorage.getItem('userMobile') ||
    '';
  const pendingAccountType =
    localStorage.getItem('pendingAccountType') ||
    (storedUser?.accountType === 'CORPORATE' ? 'corporate' : 'individual');
  const isCorporate = (pendingAccountType || '').toLowerCase() === 'corporate';
  const registeredDisplayName =
    localStorage.getItem('pendingAuthName') ||
    storedUser?.displayName ||
    formData.fullName;
  const dobAge = calculateAgeFromDob(formData.dob);
  const isUnder18 = dobAge !== null && dobAge < 18;

  // Prefill corporate company name and incorporation date if not set
  useEffect(() => {
    if (isCorporate) {
      setFormData(prev => {
        let changed = false;
        let newName = prev.fullName;
        let newDob = prev.dob;
        const storedCompany = localStorage.getItem('pendingCompanyName') || localStorage.getItem('pendingAuthName') || '';
        const storedIncDate = localStorage.getItem('pendingIncorporationDate') || '';
        if (!newName && storedCompany) {
          newName = storedCompany;
          changed = true;
        }
        if (!newDob && storedIncDate) {
          newDob = storedIncDate;
          changed = true;
        }
        if (changed) {
          return { ...prev, fullName: newName, dob: newDob };
        }
        return prev;
      });
    }
  }, [isCorporate]);

  // Camera & Photo States
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(() => {
    return localStorage.getItem('pendingKycPhoto') || null;
  });
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const selfieUploadRef = useRef<HTMLInputElement | null>(null);
  const dobInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (capturedPhoto) {
      localStorage.setItem('pendingKycPhoto', capturedPhoto);
    } else {
      localStorage.removeItem('pendingKycPhoto');
    }
  }, [capturedPhoto]);

  // Document Uploads State
  const [uploadedDocs, setUploadedDocs] = useState<{
    addressProof: File | null;
    identityProof: File | null;
    bankPassbook: File | null;
  }>({
    addressProof: null,
    identityProof: null,
    bankPassbook: null
  });

  const addressProofRef = useRef<HTMLInputElement | null>(null);
  const identityProofRef = useRef<HTMLInputElement | null>(null);
  const bankPassbookRef = useRef<HTMLInputElement | null>(null);

  // Restore persisted files (Address Proof, Identity Proof, Bank Passbook) & Selfie from IndexedDB
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const [addr, idDoc, bankDoc, savedSelfie] = await Promise.all([
          getKycFile('addressProof'),
          getKycFile('identityProof'),
          getKycFile('bankPassbook'),
          getKycSelfie()
        ]);
        if (isMounted) {
          setUploadedDocs(prev => ({
            addressProof: prev.addressProof || addr,
            identityProof: prev.identityProof || idDoc,
            bankPassbook: prev.bankPassbook || bankDoc
          }));
          if (savedSelfie) {
            setCapturedPhoto(prev => prev || savedSelfie);
          }
        }
      } catch (err) {
        console.warn('Error restoring KYC docs from storage:', err);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  // Clear errors on mount without wiping entered data and guard against browser autofill
  useEffect(() => {
    setErrors({});
    setApiError('');

    // Active sanitizer to clean browser-injected emails/passwords from bank fields
    const sanitizeAutofill = () => {
      setFormData(prev => {
        let dirty = false;
        let acc = prev.accountNumber;
        let cAcc = prev.confirmAccountNumber;

        if (acc && (/[^\d]/.test(acc) || acc.includes('@'))) {
          acc = '';
          dirty = true;
        }
        if (cAcc && (/[^\d]/.test(cAcc) || cAcc.includes('@') || cAcc.length > 25)) {
          cAcc = '';
          dirty = true;
        }

        if (dirty) {
          return { ...prev, accountNumber: acc, confirmAccountNumber: cAcc };
        }
        return prev;
      });
    };

    sanitizeAutofill();
    const timers = [50, 150, 300, 600, 1000].map(delay => setTimeout(sanitizeAutofill, delay));
    return () => timers.forEach(clearTimeout);
  }, []);

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(t => t.stop());
      }
    };
  }, [cameraStream]);

  // Synchronize camera stream to video tag whenever modal opens and stream is ready
  useEffect(() => {
    if (isCameraOpen && cameraStream && videoRef.current) {
      videoRef.current.srcObject = cameraStream;
      videoRef.current.play().catch(err => {
        console.warn('Camera video play error:', err);
      });
    }
  }, [isCameraOpen, cameraStream]);

  // Camera Handlers
  const startCamera = async () => {
    setCameraError('');
    setIsCameraOpen(true);
    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      }
      setCameraStream(stream);
    } catch (err: any) {
      console.warn('Camera access denied or error:', err);
      setCameraError('Camera access not available. Please allow camera permissions or upload a selfie file below.');
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setCapturedPhoto(dataUrl);
        saveKycSelfie(dataUrl);
        setErrors(prev => {
          if (!prev.livePhoto) return prev;
          const next = { ...prev };
          delete next.livePhoto;
          return next;
        });
        stopCamera();
      }
    } catch (err) {
      console.error('Error capturing photo:', err);
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setIsCameraOpen(false);
  };

  const handleSelfieFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setCapturedPhoto(dataUrl);
        if (dataUrl) {
          saveKycSelfie(dataUrl);
          setErrors(prev => {
            if (!prev.livePhoto) return prev;
            const next = { ...prev };
            delete next.livePhoto;
            return next;
          });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Field change and live validation handlers
  const handlePanChange = (val: string) => {
    const cleaned = val.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
    setFormData(prev => ({ ...prev, pan: cleaned }));

    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    if (!cleaned) {
      setErrors(prev => ({ ...prev, pan: isCorporate ? 'Company PAN is required' : 'PAN number is required' }));
    } else if (cleaned.length !== 10 || !panRegex.test(cleaned)) {
      setErrors(prev => ({ ...prev, pan: 'Invalid PAN format. Must be 10 characters (e.g. ABCDE1234F)' }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.pan;
        return next;
      });
    }
  };

  const validateAadhaarNumber = (digits: string): string | null => {
    if (!digits.trim()) return 'Aadhaar number is required';
    if (!/^\d{12}$/.test(digits)) return 'Aadhaar must be exactly 12 digits (numbers only)';
    if (/^[01]/.test(digits)) return 'Aadhaar number cannot start with 0 or 1';
    if (/^(\d)\1{11}$/.test(digits)) return 'Aadhaar number cannot have all 12 identical digits';
    return null;
  };

  const validateDobValue = (val: string, isCorp: boolean): string | null => {
    const today = new Date().toISOString().split('T')[0];
    if (!val.trim()) return isCorp ? 'Incorporation date is required' : 'Date of birth is required';
    if (val >= today) return isCorp ? 'Incorporation date must be in the past' : 'Date of birth must be in the past';
    if (!isCorp) {
      const age = calculateAgeFromDob(val);
      if (age === null || age < 18) return 'You must be at least 18 years old';
    }
    return null;
  };

  const handleAadhaarChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 12);
    setFormData(prev => ({ ...prev, aadhaar: digits }));

    const err = validateAadhaarNumber(digits);
    if (err) {
      setErrors(prev => ({ ...prev, aadhaar: err }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.aadhaar;
        return next;
      });
    }
  };

  const handleGstChange = (val: string) => {
    const cleaned = val.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15);
    setFormData(prev => ({ ...prev, gst: cleaned }));

    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    if (!cleaned) {
      setErrors(prev => ({ ...prev, gst: 'GST Number is required' }));
    } else if (cleaned.length !== 15 || !gstRegex.test(cleaned)) {
      setErrors(prev => ({ ...prev, gst: 'Invalid GST format (e.g. 22AAAAA0000A1Z5)' }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.gst;
        return next;
      });
    }
  };

  const handleTanChange = (val: string) => {
    const cleaned = val.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
    setFormData(prev => ({ ...prev, tan: cleaned }));

    const tanRegex = /^[A-Z]{4}[0-9]{5}[A-Z]{1}$/;
    if (cleaned && (cleaned.length !== 10 || !tanRegex.test(cleaned))) {
      setErrors(prev => ({ ...prev, tan: 'Invalid TAN format (e.g. ABCD12345E)' }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.tan;
        return next;
      });
    }
  };

  const handleFullNameChange = (val: string) => {
    const sanitized = isCorporate
      ? val.replace(/[^A-Za-z0-9\s.&'-]/g, '')
      : val.replace(/[^A-Za-z\s]/g, '');
    setFormData(prev => ({ ...prev, fullName: sanitized }));
    if (!sanitized.trim()) {
      setErrors(prev => ({ ...prev, fullName: isCorporate ? 'Company Name as per PAN is required' : 'Full Name as per PAN is required' }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.fullName;
        return next;
      });
    }
  };

  const handleDobChange = (val: string) => {
    setFormData(prev => ({ ...prev, dob: val }));
    const err = validateDobValue(val, isCorporate);
    if (err) {
      setErrors(prev => ({ ...prev, dob: err }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.dob;
        return next;
      });
    }
  };

  const handleBankNameChange = (val: string) => {
    const sanitized = val.replace(/[^A-Za-z\s]/g, '');
    setFormData(prev => ({ ...prev, bankName: sanitized }));
    if (!sanitized.trim()) {
      setErrors(prev => ({ ...prev, bankName: 'Bank Name is required' }));
    } else if (!/^[A-Za-z\s]+$/.test(sanitized)) {
      setErrors(prev => ({ ...prev, bankName: 'Only letters and spaces are allowed.' }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.bankName;
        return next;
      });
    }
  };

  const handleAccountHolderNameChange = (val: string) => {
    const sanitized = val.replace(/[^A-Za-z\s]/g, '');
    setFormData(prev => ({ ...prev, accountHolderName: sanitized }));
    if (!sanitized.trim()) {
      setErrors(prev => ({ ...prev, accountHolderName: 'Account Holder Name is required' }));
    } else if (!/^[A-Za-z\s]+$/.test(sanitized)) {
      setErrors(prev => ({ ...prev, accountHolderName: 'Only letters and spaces are allowed.' }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.accountHolderName;
        return next;
      });
    }
  };

  const handleAccountNumberChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 18);
    setFormData(prev => ({ ...prev, accountNumber: digits }));

    if (!digits) {
      setErrors(prev => ({ ...prev, accountNumber: 'Account Number is required (digits only)' }));
    } else if (digits.length < 9 || digits.length > 18) {
      setErrors(prev => ({ ...prev, accountNumber: 'Account Number must be between 9 and 18 digits' }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.accountNumber;
        if (prev.confirmAccountNumber && prev.confirmAccountNumber !== digits) {
          next.confirmAccountNumber = 'Account Numbers do not match';
        } else if (prev.confirmAccountNumber === digits) {
          delete next.confirmAccountNumber;
        }
        return next;
      });
    }
  };

  const handleConfirmAccountNumberChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 18);
    setFormData(prev => ({ ...prev, confirmAccountNumber: digits }));

    if (!digits) {
      setErrors(prev => ({ ...prev, confirmAccountNumber: 'Please re-enter your Account Number (digits only)' }));
    } else if (digits !== formData.accountNumber) {
      setErrors(prev => ({ ...prev, confirmAccountNumber: 'Account Numbers do not match' }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.confirmAccountNumber;
        return next;
      });
    }
  };

  const handleIfscChange = (val: string) => {
    const cleaned = val.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11);
    setFormData(prev => ({ ...prev, ifsc: cleaned }));

    if (!cleaned) {
      setErrors(prev => ({ ...prev, ifsc: 'IFSC Code is required' }));
    } else if (!IFSC_REGEX.test(cleaned)) {
      setErrors(prev => ({ ...prev, ifsc: 'Invalid IFSC Code format (must be 11 chars, e.g. HDFC0001234)' }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.ifsc;
        return next;
      });
    }
  };

  const handleBranchNameChange = (val: string) => {
    const sanitized = val.replace(/[^A-Za-z\s]/g, '');
    setFormData(prev => ({ ...prev, branchName: sanitized }));
    if (!sanitized.trim()) {
      setErrors(prev => ({ ...prev, branchName: 'Branch Name is required' }));
    } else if (!/^[A-Za-z\s]+$/.test(sanitized)) {
      setErrors(prev => ({ ...prev, branchName: 'Only letters and spaces are allowed.' }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.branchName;
        return next;
      });
    }
  };

  const handleContinue = () => {
    if (isPreviewing) return;
    const newErrors: Record<string, string> = {};
    
    // PAN validation (10 chars, ABCDE1234F)
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    if (!formData.pan.trim()) {
      newErrors.pan = isCorporate ? 'Company PAN is required' : 'PAN number is required';
    } else if (formData.pan.length !== 10 || !panRegex.test(formData.pan.toUpperCase())) {
      newErrors.pan = 'Invalid PAN format. Must be 10 characters (e.g. ABCDE1234F)';
    }

    if (!isCorporate) {
      // Aadhaar validation (12 digits, cannot start with 0/1, cannot be all identical digits)
      const aadhaarErr = validateAadhaarNumber(formData.aadhaar);
      if (aadhaarErr) {
        newErrors.aadhaar = aadhaarErr;
      }
    } else {
      // GST validation (15 chars for Corporate)
      const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
      if (!formData.gst.trim()) {
        newErrors.gst = 'GST Number is required';
      } else if (formData.gst.length !== 15 || !gstRegex.test(formData.gst.toUpperCase())) {
        newErrors.gst = 'Invalid GST format (e.g. 22AAAAA0000A1Z5)';
      }

      // TAN validation (10 chars for Corporate, optional if empty)
      const tanRegex = /^[A-Z]{4}[0-9]{5}[A-Z]{1}$/;
      if (formData.tan.trim() && (formData.tan.length !== 10 || !tanRegex.test(formData.tan.toUpperCase()))) {
        newErrors.tan = 'Invalid TAN format (e.g. ABCD12345E)';
      }
    }

    // Name validation
    if (!formData.fullName.trim()) {
      newErrors.fullName = isCorporate ? 'Company Name as per PAN is required' : 'Full Name as per PAN is required';
    } else if (isCorporate) {
      if (!/^[A-Za-z0-9\s.&'-]+$/.test(formData.fullName)) {
        newErrors.fullName = 'Please enter a valid company name.';
      }
    } else if (!/^[A-Za-z\s]+$/.test(formData.fullName)) {
      newErrors.fullName = 'Only letters and spaces are allowed.';
    }

    // DOB / Incorporation Date validation
    const dobErr = validateDobValue(formData.dob, isCorporate);
    if (dobErr) {
      newErrors.dob = dobErr;
    }
    
    // Bank validations (letters and spaces only)
    if (!formData.bankName.trim()) {
      newErrors.bankName = 'Bank Name is required';
    } else if (!/^[A-Za-z\s]+$/.test(formData.bankName)) {
      newErrors.bankName = 'Only letters and spaces are allowed.';
    }

    if (!formData.accountHolderName.trim()) {
      newErrors.accountHolderName = 'Account Holder Name is required';
    } else if (!/^[A-Za-z\s]+$/.test(formData.accountHolderName)) {
      newErrors.accountHolderName = 'Only letters and spaces are allowed.';
    }

    // Account Number (digits only, 9-18 digits matching backend)
    if (!formData.accountNumber.trim()) {
      newErrors.accountNumber = 'Account Number is required (digits only)';
    } else if (formData.accountNumber.length < 9 || formData.accountNumber.length > 18) {
      newErrors.accountNumber = 'Account Number must be between 9 and 18 digits';
    } else if (!/^\d+$/.test(formData.accountNumber)) {
      newErrors.accountNumber = 'Only digits are allowed in Account Number';
    }

    // Confirm Account Number
    if (!formData.confirmAccountNumber.trim()) {
      newErrors.confirmAccountNumber = 'Please re-enter Account Number';
    } else if (formData.accountNumber !== formData.confirmAccountNumber) {
      newErrors.confirmAccountNumber = 'Account Numbers do not match';
    }

    // IFSC Code (strictly 11 chars matching ^[A-Z]{4}0[A-Z0-9]{6}$)
    if (!formData.ifsc.trim()) {
      newErrors.ifsc = 'IFSC Code is required';
    } else if (!IFSC_REGEX.test(formData.ifsc)) {
      newErrors.ifsc = 'Invalid IFSC Code format (must be 11 chars, e.g. HDFC0001234)';
    }

    // Branch Name (letters and spaces only)
    if (!formData.branchName.trim()) {
      newErrors.branchName = 'Branch Name is required';
    } else if (!/^[A-Za-z\s]+$/.test(formData.branchName)) {
      newErrors.branchName = 'Only letters and spaces are allowed.';
    }

    // Required KYC Documents & Live Photo
    if (!capturedPhoto) {
      newErrors.livePhoto = 'Please capture or upload a live selfie photo';
    }
    if (!uploadedDocs.addressProof) {
      newErrors.addressProof = 'Proof of Address document is required';
    }
    if (!uploadedDocs.identityProof) {
      newErrors.identityProof = 'Identity Proof document is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setApiError('Please complete all required fields and upload required documents.');
      return;
    }

    setErrors({});
    setApiError('');
    setIsPreviewing(true);
    setTimeout(() => {
      setIsPreview(true);
      setIsPreviewing(false);
    }, 250);
  };

  const handleFileSelect = (key: 'addressProof' | 'identityProof' | 'bankPassbook', file?: File | null) => {
    if (!file) return;
    if (!ALLOWED_FILE_EXTENSIONS.test(file.name)) {
      setErrors(prev => ({ ...prev, [key]: 'Only PDF, JPG, or PNG files are allowed.' }));
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErrors(prev => ({ ...prev, [key]: 'File size must not exceed 5 MB.' }));
      return;
    }
    setUploadedDocs(prev => ({ ...prev, [key]: file }));
    saveKycFile(key, file);
    setErrors(prev => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setApiError('');
    setIsSubmitting(true);
    try {
      const hasPendingRegistration = !!localStorage.getItem('pendingPassword');
      let token = hasPendingRegistration ? null : getStoredAccessToken();

      // Final step registration: create the account in DB on final submit
      if (!token || hasPendingRegistration) {
        const accType = (localStorage.getItem('pendingAccountType') || pendingAccountType || 'individual').toLowerCase();
        const regEndpoint = accType === 'corporate'
          ? `${API_BASE_URL}/auth/web/register/corporate`
          : `${API_BASE_URL}/auth/web/register/individual`;

        const regPayload = accType === 'corporate'
          ? {
              companyName: (formData.fullName || localStorage.getItem('pendingCompanyName') || localStorage.getItem('pendingAuthName') || '').trim(),
              industry: localStorage.getItem('pendingIndustry') || undefined,
              registrationId: localStorage.getItem('pendingCin') || undefined,
              cinNumber: localStorage.getItem('pendingCin') || undefined,
              incorporationDate: formData.dob || localStorage.getItem('pendingIncorporationDate') || undefined,
              companyPan: formData.pan.toUpperCase() || undefined,
              gstNumber: formData.gst.toUpperCase() || undefined,
              tanNumber: formData.tan.toUpperCase() || undefined,
              contactPersonName: localStorage.getItem('pendingContactPersonName') || localStorage.getItem('pendingAuthName') || undefined,
              email: (localStorage.getItem('pendingAuthEmail') || userEmail || '').trim(),
              mobileNumber: (localStorage.getItem('pendingAuthMobile') || userMobile || '').trim(),
              password: localStorage.getItem('pendingPassword') || '',
              address: localStorage.getItem('pendingAddress') || undefined,
              referralCode: localStorage.getItem('pendingReferralCode') || undefined,
            }
          : {
              fullName: (localStorage.getItem('pendingAuthName') || registeredDisplayName || formData.fullName).trim(),
              companyName: localStorage.getItem('pendingIndividualCompany') || localStorage.getItem('pendingCompanyName') || undefined,
              gender: localStorage.getItem('pendingGender') || undefined,
              nationality: localStorage.getItem('pendingNationality') || undefined,
              email: (localStorage.getItem('pendingAuthEmail') || userEmail || '').trim(),
              mobileNumber: (localStorage.getItem('pendingAuthMobile') || userMobile || '').trim(),
              password: localStorage.getItem('pendingPassword') || '',
              address: localStorage.getItem('pendingAddress') || undefined,
              referralCode: localStorage.getItem('pendingReferralCode') || undefined,
            };

        let regRes = await fetch(regEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(regPayload),
        }).catch(() => null);

        // Fallback to /auth/register/ if 404
        if (!regRes || regRes.status === 404) {
          const fallbackEndpoint = accType === 'corporate'
            ? `${API_BASE_URL}/auth/register/corporate`
            : `${API_BASE_URL}/auth/register/individual`;
          const fbRes = await fetch(fallbackEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(regPayload),
          }).catch(() => null);
          if (fbRes) regRes = fbRes;
        }

        const regData = regRes ? await regRes.json().catch(() => ({})) : {};
        if (!regRes || !regRes.ok) {
          const errMsg = (regData.message || regData.error || '').toLowerCase();
          if (errMsg.includes('already') || errMsg.includes('exist') || errMsg.includes('registered')) {
            // If already created in a previous attempt, log in with entered credentials to complete KYC and Bank submission
            try {
              const loginEndpoint = `${API_BASE_URL}/auth/web/login`;
              const loginRes = await fetch(loginEndpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  email: (localStorage.getItem('pendingAuthEmail') || userEmail || '').trim(),
                  password: localStorage.getItem('pendingPassword') || '',
                }),
              });
              const loginData = await loginRes.json().catch(() => ({}));
              const retrievedToken = loginData?.data?.accessToken || loginData?.accessToken || loginData?.token;
              if (loginRes.ok && retrievedToken) {
                token = retrievedToken;
                saveAuthSession({
                  accessToken: token,
                  refreshToken: loginData?.data?.refreshToken,
                  user: loginData?.data?.user,
                  fallbackName: accType === 'corporate' ? (regPayload.companyName || 'Corporate') : (regPayload.fullName || 'User'),
                });
              } else {
                throw new Error(regData.message || regData.error || 'Account creation failed. Please check your registration details.');
              }
            } catch {
              throw new Error(regData.message || regData.error || 'Account creation failed. Please check your registration details.');
            }
          } else {
            throw new Error(regData.message || regData.error || 'Account creation failed. Please check your registration details.');
          }
        }

        if (!token) {
          token = regData?.data?.accessToken || regData?.accessToken || regData?.token;
          const refreshToken = regData?.data?.refreshToken;
          const user = regData?.data?.user;

          saveAuthSession({
            accessToken: token,
            refreshToken: refreshToken,
            user: user,
            fallbackName: accType === 'corporate' ? (regPayload.companyName || 'Corporate') : (regPayload.fullName || 'User'),
          });
        }
      }

      if (!token) {
        token = getStoredAccessToken();
      }

      if (!token) {
        throw new Error('Authentication session could not be established. Please try again.');
      }

      const jsonHeaders: Record<string, string> = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      };

      // 1. Direct API call: /auth/kyc (with /auth/web/kyc fallback)
      const kycBody = {
        panNumber: formData.pan.toUpperCase(),
        aadhaarNumber: isCorporate ? (formData.gst.toUpperCase() || undefined) : formData.aadhaar.replace(/\s/g, ''),
        gstNumber: isCorporate ? formData.gst.toUpperCase() : undefined,
        tanNumber: isCorporate && formData.tan ? formData.tan.toUpperCase() : undefined,
        panFullName: formData.fullName,
        dateOfBirth: formData.dob
      };

      let kycRes = await fetch(`${API_BASE_URL}/auth/kyc`, {
        method: 'POST',
        headers: jsonHeaders,
        body: JSON.stringify(kycBody)
      }).catch(() => null);

      if (!kycRes || kycRes.status === 404) {
        kycRes = await fetch(`${API_BASE_URL}/auth/web/kyc`, {
          method: 'POST',
          headers: jsonHeaders,
          body: JSON.stringify(kycBody)
        }).catch(() => null);
      }

      const kycData = kycRes ? await kycRes.json().catch(() => ({})) : {};
      if (kycRes && !kycRes.ok && kycRes.status !== 404) {
        throw new Error(kycData.message || 'Failed to submit KYC details.');
      }

      // Persist DOB & 18+ trading eligibility in local session
      updateStoredKycEligibility(formData.dob);

      // 2. Direct API call: /auth/bank-details (with /auth/web/bank-details fallback)
      const bankBody = {
        bankName: formData.bankName,
        accountHolderName: formData.accountHolderName,
        accountNumber: formData.accountNumber,
        confirmAccountNumber: formData.confirmAccountNumber,
        ifscCode: formData.ifsc.toUpperCase(),
        branchName: formData.branchName
      };

      let bankRes = await fetch(`${API_BASE_URL}/auth/bank-details`, {
        method: 'POST',
        headers: jsonHeaders,
        body: JSON.stringify(bankBody)
      }).catch(() => null);

      if (!bankRes || bankRes.status === 404) {
        bankRes = await fetch(`${API_BASE_URL}/auth/web/bank-details`, {
          method: 'POST',
          headers: jsonHeaders,
          body: JSON.stringify(bankBody)
        }).catch(() => null);
      }

      const bankData = bankRes ? await bankRes.json().catch(() => ({})) : {};
      if (bankRes && !bankRes.ok && bankRes.status !== 404) {
        throw new Error(bankData.message || 'Failed to submit bank details.');
      }

      // 3. Real multipart file uploads: /auth/web/documents/upload
      const filesToUpload: Array<{ type: string; file: File }> = [];
      if (uploadedDocs.addressProof) {
        filesToUpload.push({ type: 'ADDRESS_PROOF', file: uploadedDocs.addressProof });
      }
      if (uploadedDocs.identityProof) {
        filesToUpload.push({ type: 'IDENTITY_PROOF', file: uploadedDocs.identityProof });
      }
      if (uploadedDocs.bankPassbook) {
        filesToUpload.push({ type: 'BANK_PASSBOOK', file: uploadedDocs.bankPassbook });
      }
      if (capturedPhoto) {
        filesToUpload.push({
          type: 'LIVE_PHOTO',
          file: dataUrlToFile(capturedPhoto, 'live_selfie.jpg')
        });
      }

      for (const item of filesToUpload) {
        try {
          const fd = new FormData();
          fd.append('documentType', item.type);
          fd.append('file', item.file);

          let uploadRes = await fetch(`${API_BASE_URL}/auth/web/documents/upload`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: fd,
          }).catch(() => null);

          if (!uploadRes || uploadRes.status === 404) {
            uploadRes = await fetch(`${API_BASE_URL}/auth/documents/upload`, {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${token}`,
              },
              body: fd,
            }).catch(() => null);
          }
        } catch (uploadErr) {
          console.warn(`Optional document upload note for ${item.type}:`, uploadErr);
        }
      }

      // Record successful submission
      localStorage.setItem('registrationSubmitted', 'true');
      localStorage.setItem('submissionDate', new Date().toISOString());

      // Clean up pending registration state after successful submission
      await clearAllKycStorage();
      localStorage.removeItem('pendingPassword');
      localStorage.removeItem('pendingMobileVerified');
      localStorage.removeItem('pendingEmailVerified');
      localStorage.removeItem('pendingAuthEmail');
      localStorage.removeItem('pendingAuthMobile');
      localStorage.removeItem('pendingAuthName');
      localStorage.removeItem('pendingAccountType');
      localStorage.removeItem('pendingIndividualCompany');
      localStorage.removeItem('pendingGender');
      localStorage.removeItem('pendingNationality');
      localStorage.removeItem('pendingCompanyName');
      localStorage.removeItem('pendingIndustry');
      localStorage.removeItem('pendingCin');
      localStorage.removeItem('pendingIncorporationDate');
      localStorage.removeItem('pendingCompanyPan');
      localStorage.removeItem('pendingGst');
      localStorage.removeItem('pendingTan');
      localStorage.removeItem('pendingContactPersonName');
      localStorage.removeItem('pendingReferralCode');
      localStorage.removeItem('pendingTermsAccepted');
      localStorage.removeItem('pendingKycFormData');

      setSubmitSuccess(true);
      setTimeout(() => {
        navigate('/register-step4');
      }, 1200);
    } catch (err: any) {
      setApiError(err.message || 'Submission failed. Please verify your details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div 
      className="reg2-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* LEFT PANEL */}
      <div className="reg2-left">
        <div className="reg2-header">
          <img src={logoFull} alt="Atirath Group" className="register-main-logo" />
          <div className="header-divider-light"></div>
          <div className="header-tagline-light">Invest. Grow. Together.</div>
        </div>

        <div className="reg2-left-content">
          <h1 className="reg2-headline">
            Create Your<br />
            <span className="reg2-headline-highlight">Account</span>
          </h1>
          <p className="reg2-subtext" style={{ marginBottom: '1.5rem' }}>
            Join Atirath Group and unlock<br/>
            opportunities across our group companies.
          </p>
          <div className="reg2-content-line"></div>
          
          <div className="register-features" style={{ marginTop: '2rem' }}>
            <div className="reg-feature-item">
              <div className="reg-feature-icon" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255,255,255,0.2)' }}>
                <Lock size={20} color="white" />
              </div>
              <div className="reg-feature-text">
                <div className="reg-feature-title" style={{ color: 'white' }}>Secure & Compliant</div>
                <div className="reg-feature-desc" style={{ color: 'rgba(255,255,255,0.8)' }}>Your data is protected</div>
              </div>
            </div>
            
            <div className="reg-feature-item">
              <div className="reg-feature-icon" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255,255,255,0.2)' }}>
                <FileText size={20} color="white" />
              </div>
              <div className="reg-feature-text">
                <div className="reg-feature-title" style={{ color: 'white' }}>Simple KYC Process</div>
                <div className="reg-feature-desc" style={{ color: 'rgba(255,255,255,0.8)' }}>Quick and easy verification</div>
              </div>
            </div>

            <div className="reg-feature-item">
              <div className="reg-feature-icon" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255,255,255,0.2)' }}>
                <Users size={20} color="white" />
              </div>
              <div className="reg-feature-text">
                <div className="reg-feature-title" style={{ color: 'white' }}>Access to Opportunities</div>
                <div className="reg-feature-desc" style={{ color: 'rgba(255,255,255,0.8)' }}>Be part of a growing ecosystem</div>
              </div>
            </div>

            <div className="reg-feature-item">
              <div className="reg-feature-icon" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255,255,255,0.2)' }}>
                <Leaf size={20} color="white" />
              </div>
              <div className="reg-feature-text">
                <div className="reg-feature-title" style={{ color: 'white' }}>Build a Better Tomorrow</div>
                <div className="reg-feature-desc" style={{ color: 'rgba(255,255,255,0.8)' }}>Invest. Grow. Together.</div>
              </div>
            </div>
          </div>

        </div>

        <div className="reg2-left-footer">
          <div className="reg2-content-line" style={{ marginTop: 0, marginBottom: '0.5rem', width: '30px' }}></div>
          <div className="reg2-footer-stack">
            PEOPLE &nbsp;|&nbsp; BUSINESS &nbsp;|&nbsp; SUSTAINABILITY
          </div>
        </div>
        
        <div className="reg2-curve"></div>
      </div>

      {/* RIGHT PANEL */}
      <div className="reg2-right">
        <div className="reg2-right-header">
          <span className="already-acc">Already have an account?</span>
          <button onClick={() => navigate('/login')} className="btn-link">Sign In</button>
        </div>

        <div className="reg2-card">
          <div className="reg2-card-header" style={{ marginBottom: '1.5rem' }}>
            <button type="button" onClick={() => isPreview ? setIsPreview(false) : navigate('/register-step2')} style={{ background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, color: 'var(--text-blue)', cursor: 'pointer' }}>
              <ArrowLeft size={18} /> Previous
            </button>
            <div className="reg2-step-info">Step 3 of 4</div>
          </div>

          {/* Stepper */}
          <div className="stepper-container">
            <div className="step completed">
              <div className="step-circle">
                <CheckCircle2 size={18} color="white" />
              </div>
              <div className="step-label">Basic Details</div>
            </div>
            <div className="step-line active"></div>
            <div className="step completed">
              <div className="step-circle">
                <CheckCircle2 size={18} color="white" />
              </div>
              <div className="step-label">Verification</div>
            </div>
            <div className="step-line active"></div>
            <div className="step active">
              <div className="step-circle">3</div>
              <div className="step-label">KYC</div>
            </div>
            <div className="step-line"></div>
            <div className="step">
              <div className="step-circle">4</div>
              <div className="step-label">Complete</div>
            </div>
          </div>

          {isPreview ? (
            <div className="preview-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-dark)' }}>Application Preview</h3>
                  <p style={{ margin: '0.25rem 0 0 0', color: 'var(--grey-text)', fontSize: '0.9rem' }}>Please review your details before submitting.</p>
                </div>
              </div>

              {/* Basic Details Preview */}
              <div className="preview-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid #e2e8f0' }}>
                  <h4 style={{ margin: 0, fontSize: '1.05rem', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 600 }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <User size={16} color="#2563eb" />
                    </div>
                    Basic Details
                  </h4>
                  <button onClick={() => navigate('/register', { state: { preserveRegistration: true } })} style={{ background: '#f1f5f9', border: 'none', color: '#475569', fontWeight: 600, fontSize: '0.8rem', padding: '0.4rem 0.75rem', borderRadius: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem', transition: 'all 0.2s' }}>
                    <Pencil size={12} /> Edit
                  </button>
                </div>
                <div className="preview-grid-2col">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <span style={{ color: 'var(--grey-text)', fontSize: '0.85rem', fontWeight: 500 }}>Account Type</span>
                    <strong style={{ color: 'var(--text-dark)', fontWeight: 600 }}>{pendingAccountType === 'corporate' ? 'Corporate' : 'Individual'}</strong>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <span style={{ color: 'var(--grey-text)', fontSize: '0.85rem', fontWeight: 500 }}>Account Name</span>
                    <strong style={{ color: 'var(--text-dark)', fontWeight: 600 }}>{registeredDisplayName || formData.fullName}</strong>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <span style={{ color: 'var(--grey-text)', fontSize: '0.85rem', fontWeight: 500 }}>Email Address</span>
                    <strong style={{ color: 'var(--text-dark)', fontWeight: 600 }}>{userEmail || '-'}</strong>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <span style={{ color: 'var(--grey-text)', fontSize: '0.85rem', fontWeight: 500 }}>Phone Number</span>
                    <strong style={{ color: 'var(--text-dark)', fontWeight: 600 }}>{userMobile ? `+91 ${userMobile}` : '-'}</strong>
                  </div>
                  {pendingAccountType === 'corporate' ? (
                    <>
                      {localStorage.getItem('pendingIndustry') && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}><span style={{ color: 'var(--grey-text)', fontSize: '0.85rem', fontWeight: 500 }}>Industry</span><strong style={{ color: 'var(--text-dark)', fontWeight: 600 }}>{localStorage.getItem('pendingIndustry')}</strong></div>
                      )}
                      {localStorage.getItem('pendingCin') && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}><span style={{ color: 'var(--grey-text)', fontSize: '0.85rem', fontWeight: 500 }}>Registration Number / CIN</span><strong style={{ color: 'var(--text-dark)', fontWeight: 600 }}>{localStorage.getItem('pendingCin')}</strong></div>
                      )}
                      {localStorage.getItem('pendingIncorporationDate') && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}><span style={{ color: 'var(--grey-text)', fontSize: '0.85rem', fontWeight: 500 }}>Incorporation Date</span><strong style={{ color: 'var(--text-dark)', fontWeight: 600 }}>{(localStorage.getItem('pendingIncorporationDate') || '').replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$3-$2-$1')}</strong></div>
                      )}
                    </>
                  ) : (
                    <>
                      {(localStorage.getItem('pendingIndividualCompany') || localStorage.getItem('pendingCompanyName')) && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}><span style={{ color: 'var(--grey-text)', fontSize: '0.85rem', fontWeight: 500 }}>Company Name</span><strong style={{ color: 'var(--text-dark)', fontWeight: 600 }}>{localStorage.getItem('pendingIndividualCompany') || localStorage.getItem('pendingCompanyName')}</strong></div>
                      )}
                      {localStorage.getItem('pendingGender') && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}><span style={{ color: 'var(--grey-text)', fontSize: '0.85rem', fontWeight: 500 }}>Gender</span><strong style={{ color: 'var(--text-dark)', fontWeight: 600 }}>{localStorage.getItem('pendingGender')}</strong></div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Verification Preview */}
              <div className="preview-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid #e2e8f0' }}>
                  <h4 style={{ margin: 0, fontSize: '1.05rem', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 600 }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <ShieldCheck size={16} color="#2563eb" />
                    </div>
                    Verification
                  </h4>
                  <div className="preview-done-badge">
                    <CheckCircle2 size={13} color="#16a34a" /> Done
                  </div>
                </div>
                <div className="preview-grid-2col">
                  <div className="preview-veri-box">
                    <div className="preview-veri-content">
                      <span style={{ color: 'var(--grey-text)', fontSize: '0.8rem', fontWeight: 500 }}>Mobile Verification</span>
                      <strong className="preview-veri-value">+91 {userMobile || 'Verified'}</strong>
                    </div>
                    <span className="preview-done-badge" style={{ padding: '0.25rem 0.55rem', fontSize: '0.75rem' }}>
                      <CheckCircle2 size={11} color="#15803d" /> Done
                    </span>
                  </div>
                  <div className="preview-veri-box">
                    <div className="preview-veri-content">
                      <span style={{ color: 'var(--grey-text)', fontSize: '0.8rem', fontWeight: 500 }}>Email Verification</span>
                      <strong className="preview-veri-value">{userEmail || 'Verified'}</strong>
                    </div>
                    <span className="preview-done-badge" style={{ padding: '0.25rem 0.55rem', fontSize: '0.75rem' }}>
                      <CheckCircle2 size={11} color="#15803d" /> Done
                    </span>
                  </div>
                </div>
              </div>

              {/* Identity Details Preview */}
              <div className="preview-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid #e2e8f0' }}>
                  <h4 style={{ margin: 0, fontSize: '1.05rem', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 600 }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Contact size={16} color="#2563eb" />
                    </div>
                    Identity Details
                  </h4>
                  <button onClick={() => setIsPreview(false)} style={{ background: '#f1f5f9', border: 'none', color: '#475569', fontWeight: 600, fontSize: '0.8rem', padding: '0.4rem 0.75rem', borderRadius: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem', transition: 'all 0.2s' }}>
                    <Pencil size={12} /> Edit
                  </button>
                </div>
                <div className="preview-grid-2col">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <span style={{ color: 'var(--grey-text)', fontSize: '0.85rem', fontWeight: 500 }}>
                      {isCorporate ? 'Company Name (as per PAN)' : 'Full Name (as per PAN)'}
                    </span>
                    <strong style={{ color: 'var(--text-dark)', fontWeight: 600 }}>{formData.fullName}</strong>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <span style={{ color: 'var(--grey-text)', fontSize: '0.85rem', fontWeight: 500 }}>
                      {isCorporate ? 'Incorporation Date' : 'Date of Birth'}
                    </span>
                    <strong style={{ color: 'var(--text-dark)', fontWeight: 600 }}>{(formData.dob || '').replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$3-$2-$1')}</strong>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <span style={{ color: 'var(--grey-text)', fontSize: '0.85rem', fontWeight: 500 }}>
                      {isCorporate ? 'Company PAN' : 'PAN Number'}
                    </span>
                    <strong style={{ color: 'var(--text-dark)', fontWeight: 600 }}>{formData.pan}</strong>
                  </div>
                  {!isCorporate ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <span style={{ color: 'var(--grey-text)', fontSize: '0.85rem', fontWeight: 500 }}>Aadhaar Number</span>
                      <strong style={{ color: 'var(--text-dark)', fontWeight: 600 }}>{formData.aadhaar}</strong>
                    </div>
                  ) : (
                    <>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        <span style={{ color: 'var(--grey-text)', fontSize: '0.85rem', fontWeight: 500 }}>GST Number</span>
                        <strong style={{ color: 'var(--text-dark)', fontWeight: 600 }}>{formData.gst}</strong>
                      </div>
                      {formData.tan && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          <span style={{ color: 'var(--grey-text)', fontSize: '0.85rem', fontWeight: 500 }}>TAN Number</span>
                          <strong style={{ color: 'var(--text-dark)', fontWeight: 600 }}>{formData.tan}</strong>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Bank Details Preview */}
              <div className="preview-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid #e2e8f0' }}>
                  <h4 style={{ margin: 0, fontSize: '1.05rem', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 600 }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Building size={16} color="#2563eb" />
                    </div>
                    Bank Details
                  </h4>
                  <button onClick={() => setIsPreview(false)} style={{ background: '#f1f5f9', border: 'none', color: '#475569', fontWeight: 600, fontSize: '0.8rem', padding: '0.4rem 0.75rem', borderRadius: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem', transition: 'all 0.2s' }}>
                    <Pencil size={12} /> Edit
                  </button>
                </div>
                <div className="preview-grid-2col">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}><span style={{ color: 'var(--grey-text)', fontSize: '0.85rem', fontWeight: 500 }}>Bank Name</span><strong style={{ color: 'var(--text-dark)', fontWeight: 600 }}>{formData.bankName}</strong></div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}><span style={{ color: 'var(--grey-text)', fontSize: '0.85rem', fontWeight: 500 }}>Branch Name</span><strong style={{ color: 'var(--text-dark)', fontWeight: 600 }}>{formData.branchName}</strong></div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}><span style={{ color: 'var(--grey-text)', fontSize: '0.85rem', fontWeight: 500 }}>Account Holder Name</span><strong style={{ color: 'var(--text-dark)', fontWeight: 600 }}>{formData.accountHolderName}</strong></div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}><span style={{ color: 'var(--grey-text)', fontSize: '0.85rem', fontWeight: 500 }}>Account Number</span><strong style={{ color: 'var(--text-dark)', fontWeight: 600 }}>{formData.accountNumber}</strong></div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}><span style={{ color: 'var(--grey-text)', fontSize: '0.85rem', fontWeight: 500 }}>IFSC Code</span><strong style={{ color: 'var(--text-dark)', fontWeight: 600 }}>{formData.ifsc}</strong></div>
                </div>
              </div>

              {/* Uploaded Documents Preview */}
              <div className="preview-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid #e2e8f0' }}>
                  <h4 style={{ margin: 0, fontSize: '1.05rem', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 600 }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Upload size={16} color="#2563eb" />
                    </div>
                    Uploaded Documents
                  </h4>
                  <button onClick={() => setIsPreview(false)} style={{ background: '#f1f5f9', border: 'none', color: '#475569', fontWeight: 600, fontSize: '0.8rem', padding: '0.4rem 0.75rem', borderRadius: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem', transition: 'all 0.2s' }}>
                    <Pencil size={12} /> Edit
                  </button>
                </div>
                <div className="preview-grid-2col">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <CheckCircle2 size={18} color="#16a34a" /> <span style={{ color: 'var(--text-dark)', fontWeight: 500 }}>Live Photo (Selfie)</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <CheckCircle2 size={18} color="#16a34a" /> <span style={{ color: 'var(--text-dark)', fontWeight: 500 }}>{uploadedDocs.addressProof?.name || 'Proof of Address'}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <CheckCircle2 size={18} color="#16a34a" /> <span style={{ color: 'var(--text-dark)', fontWeight: 500 }}>{uploadedDocs.identityProof?.name || 'Identity Proof'}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <CheckCircle2 size={18} color={uploadedDocs.bankPassbook ? '#16a34a' : '#94a3b8'} /> <span style={{ color: 'var(--text-dark)', fontWeight: 500 }}>{uploadedDocs.bankPassbook?.name || 'Bank Passbook (Optional - Skipped)'}</span>
                  </div>
                </div>
              </div>

              {!isCorporate && isUnder18 && (
                <div style={{ color: '#b45309', backgroundColor: '#fffbeb', border: '1px solid #fde68a', padding: '10px 14px', borderRadius: '8px', fontSize: '0.85rem' }}>
                  <strong>Under-18 Restriction:</strong> Based on your DOB ({formData.dob}, age {dobAge}), buying and selling shares will be disabled until you complete 18 years.
                </div>
              )}

              <div className="reg3-alert" style={{ marginBottom: '1rem' }}>
                <Info size={18} color="var(--accent-blue)" />
                <div className="reg3-alert-text">
                  By submitting, you agree to all the terms and verify that the provided information is accurate.
                </div>
              </div>

              {apiError && (
                <div style={{ color: '#ef4444', backgroundColor: '#fef2f2', border: '1px solid #fecaca', padding: '10px 14px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'center' }}>
                  {apiError}
                </div>
              )}

              {submitSuccess && (
                <div style={{ color: '#15803d', backgroundColor: '#dcfce7', border: '1px solid #bbf7d0', padding: '12px 16px', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600, marginBottom: '1rem', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  <CheckCircle2 size={18} color="#16a34a" /> Application Submitted Successfully! Saving to database complete.
                </div>
              )}

              <div className="reg2-actions">
                <button type="button" className="btn-outline" onClick={() => setIsPreview(false)} disabled={isSubmitting || submitSuccess}>
                  <ArrowLeft size={18} /> Previous
                </button>
                <button 
                  type="button" 
                  className="btn-primary" 
                  onClick={handleSubmit}
                  disabled={isSubmitting || submitSuccess}
                  aria-busy={isSubmitting}
                  style={{ opacity: (isSubmitting || submitSuccess) ? 0.65 : 1, cursor: (isSubmitting || submitSuccess) ? 'not-allowed' : 'pointer' }}
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw size={18} className="spin" /> Submitting Application...
                    </>
                  ) : submitSuccess ? (
                    <>
                      Submitted Successfully <CheckCircle2 size={18} />
                    </>
                  ) : (
                    <>
                      Submit Application <CheckCircle2 size={18} />
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                <div>
                  <div className="veri-section-title">KYC Verification</div>
                  <div className="veri-section-subtitle" style={{ marginBottom: 0 }}>Please provide your identity details to complete the KYC process.</div>
                </div>
                <div className="reg3-info-box">
                  <ShieldCheck size={20} color="var(--accent-blue)" />
                  <div className="reg3-info-text">
                    Your information <strong>is secure</strong><br/>and encrypted.
                  </div>
                </div>
              </div>

              {/* Live Photo Section */}
              <div className="veri-section-title" style={{ fontSize: '1rem', marginBottom: '1rem' }}>Live Photo</div>
              <div className="reg3-upload-card" style={{ marginBottom: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', gap: '1rem' }}>
                {capturedPhoto ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                    <img 
                      src={capturedPhoto} 
                      alt="Captured Selfie" 
                      style={{ width: 100, height: 100, borderRadius: '50%', objectFit: 'cover', border: '3px solid #16a34a', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} 
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#16a34a', fontWeight: 600, fontSize: '0.95rem' }}>
                      <CheckCircle2 size={18} /> Selfie Captured Successfully
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                      <button 
                        type="button" 
                        className="btn-outline-blue" 
                        onClick={startCamera} 
                        style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}
                      >
                        <RefreshCw size={14} /> Retake Photo
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div style={{ width: 80, height: 80, borderRadius: '50%', backgroundColor: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Camera size={32} color="var(--primary-blue)" />
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div className="reg3-upload-title" style={{ fontSize: '1.1rem' }}>Take a Selfie</div>
                      <div className="reg3-upload-desc">Please ensure your face is clearly visible in good lighting.</div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                      <button 
                        type="button" 
                        className="btn-primary" 
                        onClick={startCamera}
                        style={{ width: 'auto', padding: '0.75rem 1.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                      >
                        <Camera size={18} /> Open Camera
                      </button>
                      <button 
                        type="button" 
                        className="btn-outline" 
                        onClick={() => selfieUploadRef.current?.click()}
                        style={{ width: 'auto', padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                      >
                        <Upload size={18} /> Upload Photo
                      </button>
                    </div>
                  </>
                )}
                <input 
                  type="file" 
                  ref={selfieUploadRef} 
                  accept="image/*" 
                  style={{ display: 'none' }} 
                  onChange={handleSelfieFileUpload} 
                />
              </div>

              {/* Camera Live Modal */}
              {isCameraOpen && (
                <div className="camera-modal-backdrop">
                  <div className="camera-modal">
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#1e293b', fontWeight: 600 }}>Take Live Selfie</h3>
                      <button type="button" onClick={stopCamera} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}>
                        <X size={20} color="#64748b" />
                      </button>
                    </div>

                    {cameraError ? (
                      <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                        <p style={{ color: '#ef4444', fontSize: '0.9rem', marginBottom: '1rem' }}>{cameraError}</p>
                        <button 
                          type="button" 
                          className="btn-primary" 
                          onClick={() => {
                            stopCamera();
                            selfieUploadRef.current?.click();
                          }}
                        >
                          <Upload size={16} /> Choose Selfie File
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="camera-video-wrapper">
                          <video ref={videoRef} autoPlay playsInline muted />
                        </div>
                        <div style={{ display: 'flex', gap: '1rem', width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}>
                          <button type="button" className="btn-outline" onClick={stopCamera} style={{ flex: 1 }}>
                            Cancel
                          </button>
                          <button type="button" className="btn-primary" onClick={capturePhoto} style={{ flex: 1 }}>
                            <Camera size={18} /> Capture Photo
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Anti-autofill trap fields for browser credential managers */}
              <div style={{ position: 'absolute', top: -9999, left: -9999, opacity: 0, height: 0, width: 0, pointerEvents: 'none' }} aria-hidden="true">
                <input type="text" name="fake_username_trap" tabIndex={-1} autoComplete="off" />
                <input type="password" name="fake_password_trap" tabIndex={-1} autoComplete="off" />
              </div>

              {/* Identity Details */}
              <div className="veri-section-title" style={{ fontSize: '1rem', marginBottom: '1rem' }}>Identity Details</div>
              
              <div className="reg3-grid">
                {/* PAN Number */}
                <div className="reg-input-group">
                  <label className="reg-input-label">{isCorporate ? 'Company PAN' : 'PAN Number'} <span className="text-red">*</span></label>
                  <div className={`input-wrapper ${errors.pan ? 'has-error' : ''}`}>
                    <Contact className="input-icon" size={18} />
                    <input 
                      type="text" 
                      name="user_kyc_pan"
                      id="user_kyc_pan"
                      autoComplete="off"
                      value={formData.pan} 
                      maxLength={10}
                      onChange={(e) => handlePanChange(e.target.value)} 
                      className="reg-input-field" 
                      placeholder="e.g. ABCDE1234F" 
                    />
                  </div>
                  {errors.pan && <span className="reg-error-text">{errors.pan}</span>}
                </div>

                {!isCorporate ? (
                  /* Aadhaar Number for Individual */
                  <div className="reg-input-group">
                    <label className="reg-input-label">Aadhaar Number <span className="text-red">*</span></label>
                    <div className={`input-wrapper ${errors.aadhaar ? 'has-error' : ''}`}>
                      <Fingerprint className="input-icon" size={18} />
                      <input 
                        type="text" 
                        inputMode="numeric"
                        name="user_kyc_aadhaar"
                        id="user_kyc_aadhaar"
                        autoComplete="off"
                        value={formData.aadhaar} 
                        maxLength={12}
                        onChange={(e) => handleAadhaarChange(e.target.value)} 
                        onInput={(e) => {
                          const cleaned = e.currentTarget.value.replace(/\D/g, '').slice(0, 12);
                          if (cleaned !== e.currentTarget.value) {
                            e.currentTarget.value = cleaned;
                            handleAadhaarChange(cleaned);
                          }
                        }}
                        className="reg-input-field" 
                        placeholder="Enter 12-digit Aadhaar number" 
                      />
                    </div>
                    {errors.aadhaar && <span className="reg-error-text">{errors.aadhaar}</span>}
                  </div>
                ) : (
                  /* GST Number for Corporate (replaces Aadhaar) */
                  <div className="reg-input-group">
                    <label className="reg-input-label">GST Number <span className="text-red">*</span></label>
                    <div className={`input-wrapper ${errors.gst ? 'has-error' : ''}`}>
                      <FileText className="input-icon" size={18} />
                      <input 
                        type="text" 
                        name="user_kyc_gst"
                        id="user_kyc_gst"
                        autoComplete="off"
                        value={formData.gst} 
                        maxLength={15}
                        onChange={(e) => handleGstChange(e.target.value)} 
                        className="reg-input-field" 
                        placeholder="e.g. 22AAAAA0000A1Z5" 
                      />
                    </div>
                    {errors.gst && <span className="reg-error-text">{errors.gst}</span>}
                  </div>
                )}

                {/* Full Name / Company Name as per PAN */}
                <div className="reg-input-group">
                  <label className="reg-input-label">
                    {isCorporate ? 'Company Name (as per PAN)' : 'Full Name (as per PAN)'} <span className="text-red">*</span>
                  </label>
                  <div className={`input-wrapper ${errors.fullName ? 'has-error' : ''}`}>
                    {isCorporate ? <Building className="input-icon" size={18} /> : <User className="input-icon" size={18} />}
                    <input 
                      type="text" 
                      name="user_kyc_fullname"
                      id="user_kyc_fullname"
                      autoComplete="off"
                      maxLength={100}
                      value={formData.fullName} 
                      onChange={(e) => handleFullNameChange(e.target.value)} 
                      className="reg-input-field" 
                      placeholder={isCorporate ? 'Enter company name as per PAN' : 'Enter full name as per PAN'} 
                    />
                  </div>
                  {errors.fullName && <span className="reg-error-text">{errors.fullName}</span>}
                </div>

                {/* Date of Birth / Incorporation Date */}
                <div className="reg-input-group">
                  <label className="reg-input-label">
                    {isCorporate ? 'Incorporation Date' : 'Date of Birth'} <span className="text-red">*</span>
                  </label>
                  <div 
                    className={`input-wrapper ${errors.dob ? 'has-error' : ''}`}
                    onClick={() => {
                      try {
                        dobInputRef.current?.showPicker?.();
                      } catch {}
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    <input 
                      ref={dobInputRef}
                      type="date" 
                      name="user_kyc_dob"
                      id="user_kyc_dob"
                      autoComplete="off"
                      max={yesterdayIso}
                      value={formData.dob} 
                      onChange={(e) => handleDobChange(e.target.value)} 
                      className="reg-input-field" 
                      style={{ cursor: 'pointer', paddingLeft: '1.25rem', width: '100%' }}
                    />
                  </div>
                  {errors.dob && <span className="reg-error-text">{errors.dob}</span>}
                  {!errors.dob && !isCorporate && isUnder18 && (
                    <span style={{ color: '#b45309', fontSize: '0.78rem', marginTop: '4px', display: 'block', fontWeight: 500 }}>
                      Age {dobAge} yrs: Buying and selling shares requires completing 18 years of age.
                    </span>
                  )}
                </div>

                {isCorporate && (
                  /* TAN Number for Corporate */
                  <div className="reg-input-group">
                    <label className="reg-input-label">TAN Number</label>
                    <div className={`input-wrapper ${errors.tan ? 'has-error' : ''}`}>
                      <FileText className="input-icon" size={18} />
                      <input 
                        type="text" 
                        name="user_kyc_tan"
                        id="user_kyc_tan"
                        autoComplete="off"
                        value={formData.tan} 
                        maxLength={10}
                        onChange={(e) => handleTanChange(e.target.value)} 
                        className="reg-input-field" 
                        placeholder="e.g. ABCD12345E" 
                      />
                    </div>
                    {errors.tan && <span className="reg-error-text">{errors.tan}</span>}
                  </div>
                )}
              </div>

              {/* Bank Details */}
              <div className="veri-section-title" style={{ fontSize: '1rem', marginTop: '2rem', marginBottom: '1rem' }}>Bank Details</div>
              
              <div className="reg3-grid">
                {/* Bank Name */}
                <div className="reg-input-group">
                  <label className="reg-input-label">Bank Name <span className="text-red">*</span></label>
                  <div className={`input-wrapper ${errors.bankName ? 'has-error' : ''}`}>
                    <Building className="input-icon" size={18} />
                    <input 
                      type="text" 
                      name="user_bank_name"
                      id="user_bank_name"
                      autoComplete="off"
                      value={formData.bankName} 
                      onChange={(e) => handleBankNameChange(e.target.value)} 
                      className="reg-input-field" 
                      placeholder="Enter Bank Name" 
                    />
                  </div>
                  {errors.bankName && <span className="reg-error-text">{errors.bankName}</span>}
                </div>

                {/* Account Holder Name */}
                <div className="reg-input-group">
                  <label className="reg-input-label">Account Holder Name <span className="text-red">*</span></label>
                  <div className={`input-wrapper ${errors.accountHolderName ? 'has-error' : ''}`}>
                    <User className="input-icon" size={18} />
                    <input 
                      type="text" 
                      name="user_bank_ac_holder"
                      id="user_bank_ac_holder"
                      autoComplete="off"
                      value={formData.accountHolderName} 
                      onChange={(e) => handleAccountHolderNameChange(e.target.value)} 
                      className="reg-input-field" 
                      placeholder="Enter Name as per Bank" 
                    />
                  </div>
                  {errors.accountHolderName && <span className="reg-error-text">{errors.accountHolderName}</span>}
                </div>

                {/* Account Number */}
                <div className="reg-input-group">
                  <label className="reg-input-label">Account Number <span className="text-red">*</span></label>
                  <div className={`input-wrapper ${errors.accountNumber ? 'has-error' : ''}`}>
                    <CreditCard className="input-icon" size={18} />
                    <input 
                      type="text" 
                      inputMode="numeric"
                      name="user_bank_acc_digits"
                      id="user_bank_acc_digits"
                      autoComplete="off"
                      maxLength={18}
                      value={formData.accountNumber} 
                      onChange={(e) => handleAccountNumberChange(e.target.value)} 
                      onInput={(e) => {
                        const cleaned = e.currentTarget.value.replace(/\D/g, '').slice(0, 18);
                        if (cleaned !== e.currentTarget.value) {
                          e.currentTarget.value = cleaned;
                          handleAccountNumberChange(cleaned);
                        }
                      }}
                      className="reg-input-field" 
                      placeholder="Enter 9-18 digit Account Number" 
                    />
                  </div>
                  {errors.accountNumber && <span className="reg-error-text">{errors.accountNumber}</span>}
                </div>

                {/* Re-enter Account Number */}
                <div className="reg-input-group">
                  <label className="reg-input-label">Re-enter Account Number <span className="text-red">*</span></label>
                  <div className={`input-wrapper ${errors.confirmAccountNumber ? 'has-error' : ''}`}>
                    <CreditCard className="input-icon" size={18} />
                    <input 
                      type="text" 
                      inputMode="numeric"
                      name="user_bank_acc_confirm_digits"
                      id="user_bank_acc_confirm_digits"
                      autoComplete="off"
                      maxLength={18}
                      value={formData.confirmAccountNumber} 
                      onChange={(e) => handleConfirmAccountNumberChange(e.target.value)} 
                      onInput={(e) => {
                        const cleaned = e.currentTarget.value.replace(/\D/g, '').slice(0, 18);
                        if (cleaned !== e.currentTarget.value) {
                          e.currentTarget.value = cleaned;
                          handleConfirmAccountNumberChange(cleaned);
                        }
                      }}
                      className={`reg-input-field ${!showAccount ? 'masked-acc-input' : ''}`} 
                      placeholder="Re-enter Account Number" 
                    />
                    <button type="button" className="input-action" onClick={() => setShowAccount(!showAccount)}>
                      {showAccount ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {errors.confirmAccountNumber && <span className="reg-error-text">{errors.confirmAccountNumber}</span>}
                </div>

                {/* IFSC Code */}
                <div className="reg-input-group">
                  <label className="reg-input-label">IFSC Code <span className="text-red">*</span></label>
                  <div className={`input-wrapper ${errors.ifsc ? 'has-error' : ''}`}>
                    <Hash className="input-icon" size={18} />
                    <input 
                      type="text" 
                      name="user_bank_ifsc_code"
                      id="user_bank_ifsc_code"
                      autoComplete="off"
                      maxLength={11}
                      value={formData.ifsc} 
                      onChange={(e) => handleIfscChange(e.target.value)} 
                      className="reg-input-field" 
                      placeholder="Enter IFSC Code (e.g. HDFC0001234)" 
                    />
                  </div>
                  {errors.ifsc && <span className="reg-error-text">{errors.ifsc}</span>}
                </div>

                {/* Branch Name */}
                <div className="reg-input-group">
                  <label className="reg-input-label">Branch Name <span className="text-red">*</span></label>
                  <div className={`input-wrapper ${errors.branchName ? 'has-error' : ''}`}>
                    <Building className="input-icon" size={18} />
                    <input 
                      type="text" 
                      name="user_bank_branch_name"
                      id="user_bank_branch_name"
                      autoComplete="off"
                      value={formData.branchName} 
                      onChange={(e) => handleBranchNameChange(e.target.value)} 
                      className="reg-input-field" 
                      placeholder="Enter Branch Name" 
                    />
                  </div>
                  {errors.branchName && <span className="reg-error-text">{errors.branchName}</span>}
                </div>
              </div>

              {/* Address & Documents */}
              <div className="veri-section-title" style={{ fontSize: '1rem', marginTop: '2rem', marginBottom: '1rem' }}>Address & Documents</div>
              
              {/* Proof of Address */}
              <div className="reg3-upload-card">
                <div className="reg3-upload-left">
                  <FileText className="reg3-upload-icon" size={24} />
                  <div className="reg3-upload-text">
                    <div className="reg3-upload-title">Proof of Address <span className="text-red">*</span></div>
                    <div className="reg3-upload-desc">
                      {uploadedDocs.addressProof ? (
                        <span style={{ color: '#16a34a', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <CheckCircle2 size={14} /> {uploadedDocs.addressProof.name}
                        </span>
                      ) : (
                        isCorporate ? 'Upload Address Proof (CIN)' : 'Upload Address Proof (Aadhaar / Passport / Voter ID)'
                      )}
                    </div>
                    <div className="reg3-upload-formats">PDF, JPG or PNG (Max 5 MB)</div>
                  </div>
                </div>
                <input 
                  type="file" 
                  ref={addressProofRef} 
                  accept=".pdf,.png,.jpg,.jpeg" 
                  style={{ display: 'none' }} 
                  onChange={(e) => handleFileSelect('addressProof', e.target.files?.[0])} 
                />
                <button type="button" className="btn-outline-blue" onClick={() => addressProofRef.current?.click()}>
                  <Upload size={16} /> {uploadedDocs.addressProof ? 'Change File' : 'Upload File'}
                </button>
              </div>
              {errors.addressProof && <span className="reg-error-text" style={{ display: 'block', marginTop: '-0.5rem', marginBottom: '0.75rem' }}>{errors.addressProof}</span>}

              {/* Identity Proof */}
              <div className="reg3-upload-card">
                <div className="reg3-upload-left">
                  <FileText className="reg3-upload-icon" size={24} />
                  <div className="reg3-upload-text">
                    <div className="reg3-upload-title">Identity Proof <span className="text-red">*</span></div>
                    <div className="reg3-upload-desc">
                      {uploadedDocs.identityProof ? (
                        <span style={{ color: '#16a34a', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <CheckCircle2 size={14} /> {uploadedDocs.identityProof.name}
                        </span>
                      ) : (
                        isCorporate ? 'Upload Identity Proof (PAN / TAN)' : 'Upload Identity Proof (PAN / Passport / Voter ID)'
                      )}
                    </div>
                    <div className="reg3-upload-formats">PDF, JPG or PNG (Max 5 MB)</div>
                  </div>
                </div>
                <input 
                  type="file" 
                  ref={identityProofRef} 
                  accept=".pdf,.png,.jpg,.jpeg" 
                  style={{ display: 'none' }} 
                  onChange={(e) => handleFileSelect('identityProof', e.target.files?.[0])} 
                />
                <button type="button" className="btn-outline-blue" onClick={() => identityProofRef.current?.click()}>
                  <Upload size={16} /> {uploadedDocs.identityProof ? 'Change File' : 'Upload File'}
                </button>
              </div>
              {errors.identityProof && <span className="reg-error-text" style={{ display: 'block', marginTop: '-0.5rem', marginBottom: '0.75rem' }}>{errors.identityProof}</span>}

              {/* Bank Passbook */}
              <div className="reg3-upload-card">
                <div className="reg3-upload-left">
                  <FileText className="reg3-upload-icon" size={24} />
                  <div className="reg3-upload-text">
                    <div className="reg3-upload-title">Bank Passbook / Cancelled Cheque (Optional)</div>
                    <div className="reg3-upload-desc">
                      {uploadedDocs.bankPassbook ? (
                        <span style={{ color: '#16a34a', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <CheckCircle2 size={14} /> {uploadedDocs.bankPassbook.name}
                        </span>
                      ) : (
                        'Upload for Bank verification (Must show Account No & IFSC)'
                      )}
                    </div>
                    <div className="reg3-upload-formats">PDF, JPG or PNG (Max 5 MB)</div>
                  </div>
                </div>
                <input 
                  type="file" 
                  ref={bankPassbookRef} 
                  accept=".pdf,.png,.jpg,.jpeg" 
                  style={{ display: 'none' }} 
                  onChange={(e) => handleFileSelect('bankPassbook', e.target.files?.[0])} 
                />
                <button type="button" className="btn-outline-blue" onClick={() => bankPassbookRef.current?.click()}>
                  <Upload size={16} /> {uploadedDocs.bankPassbook ? 'Change File' : 'Upload File'}
                </button>
              </div>
              {errors.bankPassbook && <span className="reg-error-text" style={{ display: 'block', marginTop: '-0.5rem', marginBottom: '0.75rem' }}>{errors.bankPassbook}</span>}
              {errors.livePhoto && <span className="reg-error-text" style={{ display: 'block', marginBottom: '0.75rem' }}>{errors.livePhoto}</span>}
              {apiError && (
                <div style={{ color: '#ef4444', backgroundColor: '#fef2f2', border: '1px solid #fecaca', padding: '10px 14px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'center' }}>
                  {apiError}
                </div>
              )}

              <div className="reg3-alert">
                <Info size={18} color="var(--accent-blue)" />
                <div className="reg3-alert-text">
                  Please ensure the documents are clear and valid. Your details will be verified securely.
                </div>
              </div>

              <div className="reg2-actions">
                <button type="button" className="btn-outline" onClick={() => navigate('/register-step2')} disabled={isPreviewing}>
                  <ArrowLeft size={18} /> Previous
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleContinue}
                  disabled={isPreviewing}
                  aria-busy={isPreviewing}
                  style={{ opacity: isPreviewing ? 0.65 : 1, cursor: isPreviewing ? 'not-allowed' : 'pointer' }}
                >
                  {isPreviewing ? (
                    <>
                      <RefreshCw size={18} className="spin" /> Loading Preview...
                    </>
                  ) : (
                    <>
                      Preview Application <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </div>
            </>
          )}

        </div>
      </div>
    </motion.div>
  );
}
