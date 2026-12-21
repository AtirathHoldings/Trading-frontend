import { API_BASE_URL } from '../../config/api';

const PENDING_KEYS = [
  'pendingToken',
  'pendingRefreshToken',
  'pendingUser',
  'pendingAuthTarget',
  'pendingAuthEmail',
  'pendingAuthMobile',
  'pendingAuthName',
  'pendingAccountType',
  'pendingChannel',
];

const REGISTRATION_KEYS = [
  'pendingAccountType',
  'pendingAuthEmail',
  'pendingAuthMobile',
  'pendingAuthName',
  'pendingIndividualCompany',
  'pendingGender',
  'pendingNationality',
  'pendingAddress',
  'pendingCompanyName',
  'pendingIndustry',
  'pendingCin',
  'pendingIncorporationDate',
  'pendingCompanyPan',
  'pendingGst',
  'pendingTan',
  'pendingContactPersonName',
  'pendingPassword',
  'pendingReferralCode',
  'pendingTermsAccepted',
  'pendingMobileVerified',
  'pendingEmailVerified',
  'pendingRegMobileOtpExpiresIn',
  'pendingRegEmailOtpExpiresIn',
  'pendingKycFormData',
  'pendingKycPhoto',
];

const RESET_KEYS = [
  'pendingResetIdentifier',
  'pendingResetMethod',
  'pendingResetToken',
];

export function clearPendingRegistration() {
  REGISTRATION_KEYS.forEach((k) => localStorage.removeItem(k));
  if (typeof indexedDB !== 'undefined') {
    try {
      const request = indexedDB.open('TradeKycStorage', 1);
      request.onsuccess = () => {
        const db = request.result;
        if (db.objectStoreNames.contains('kyc_documents')) {
          const tx = db.transaction('kyc_documents', 'readwrite');
          tx.objectStore('kyc_documents').clear();
        }
        db.close();
      };
    } catch {
      // Ignore IndexedDB cleanup errors
    }
  }
}

export function getOrCreateDeviceId(): string {
  let id = localStorage.getItem('app_device_id');
  if (!id) {
    id = 'dev-web-' + Math.random().toString(36).substring(2, 10) + '-' + Date.now().toString(36);
    localStorage.setItem('app_device_id', id);
  }
  return id;
}

export function getDeviceName(): string {
  const ua = navigator.userAgent;
  let browser = 'Chrome';
  if (ua.includes('Firefox')) browser = 'Firefox';
  else if (ua.includes('Edg')) browser = 'Edge';
  else if (ua.includes('Safari') && !ua.includes('Chrome')) browser = 'Safari';

  let os = 'Windows';
  if (ua.includes('Macintosh') || ua.includes('Mac OS')) os = 'macOS';
  else if (ua.includes('Linux')) os = 'Linux';
  else if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';

  return `${browser} on ${os}`;
}

export function calculateAgeFromDob(dobString?: string | null): number | null {
  if (!dobString) return null;
  const parts = dobString.trim().split('-');
  if (parts.length !== 3) return null;

  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!year || !month || !day) return null;

  const today = new Date();
  let age = today.getFullYear() - year;
  const currentMonth = today.getMonth() + 1;
  const currentDay = today.getDate();

  if (currentMonth < month || (currentMonth === month && currentDay < day)) {
    age -= 1;
  }
  return age;
}

export function getStoredAccessToken(): string | null {
  return localStorage.getItem('accessToken') || localStorage.getItem('token');
}

export function getStoredRefreshToken(): string | null {
  return localStorage.getItem('refreshToken');
}

export function getStoredUser(): any | null {
  const raw = localStorage.getItem('user');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function getTradingEligibility(userOverride?: any): {
  eligible: boolean;
  age: number | null;
  dob: string | null;
} {
  const user = userOverride ?? getStoredUser();
  const dob: string | null =
    user?.dateOfBirth ||
    user?.kycDetails?.dateOfBirth ||
    localStorage.getItem('userDob') ||
    null;

  const age = calculateAgeFromDob(dob);
  if (age !== null) {
    return { eligible: age >= 18, age, dob };
  }

  if (user?.tradingEligible === false || localStorage.getItem('tradingEligible') === 'false') {
    return { eligible: false, age: user?.age ?? null, dob };
  }

  return { eligible: true, age: null, dob };
}

export function saveAuthSession(params: {
  accessToken?: string | null;
  refreshToken?: string | null;
  user?: any;
  fallbackName?: string;
}) {
  const { accessToken, refreshToken, user, fallbackName } = params;

  if (accessToken) {
    localStorage.setItem('token', accessToken);
    localStorage.setItem('accessToken', accessToken);
  }
  if (refreshToken) {
    localStorage.setItem('refreshToken', refreshToken);
  }

  if (user) {
    localStorage.setItem('user', JSON.stringify(user));
    const displayName =
      user.displayName || user.fullName || user.companyName || user.name || fallbackName || 'User';
    localStorage.setItem('userName', displayName);
    if (user.userId) {
      localStorage.setItem('userId', `Member ID: ATG${user.userId}`);
    }

    const isAdmin =
      user.role === 'ADMIN' ||
      user.role === 'admin' ||
      user.role === 'ROLE_ADMIN' ||
      Boolean(user.isAdmin);
    localStorage.setItem('isAdmin', isAdmin ? 'true' : 'false');

    const dob = user.dateOfBirth || user.kycDetails?.dateOfBirth || null;
    if (dob) {
      localStorage.setItem('userDob', dob);
    }
    const eligibility = getTradingEligibility(user);
    localStorage.setItem('tradingEligible', eligibility.eligible ? 'true' : 'false');
  }

  PENDING_KEYS.forEach((k) => localStorage.removeItem(k));
}

export function updateStoredKycEligibility(dob: string) {
  const age = calculateAgeFromDob(dob);
  const eligible = age === null ? true : age >= 18;
  localStorage.setItem('userDob', dob);
  localStorage.setItem('tradingEligible', eligible ? 'true' : 'false');

  const existingUser = getStoredUser();
  if (existingUser) {
    const updatedUser = {
      ...existingUser,
      dateOfBirth: dob,
      age,
      kycCompleted: true,
      tradingEligible: eligible,
    };
    localStorage.setItem('user', JSON.stringify(updatedUser));
  }
  return { eligible, age, dob };
}

export function clearAuthSession() {
  [
    'token',
    'accessToken',
    'refreshToken',
    'user',
    'userName',
    'userId',
    'userDob',
    'tradingEligible',
    'isAdmin',
    ...PENDING_KEYS,
    ...REGISTRATION_KEYS,
    ...RESET_KEYS,
  ].forEach((k) => localStorage.removeItem(k));
  clearPendingRegistration();
}

export async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getStoredRefreshToken();
  if (!refreshToken) {
    return null;
  }

  try {
    const res = await fetch(`${API_BASE_URL}/auth/web/refresh-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      clearAuthSession();
      return null;
    }

    const newAccessToken = data?.data?.accessToken || data?.accessToken;
    const newRefreshToken = data?.data?.refreshToken || data?.refreshToken || refreshToken;
    const user = data?.data?.user || data?.user;

    if (!newAccessToken) {
      clearAuthSession();
      return null;
    }

    saveAuthSession({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      user,
    });
    return newAccessToken;
  } catch {
    return null;
  }
}

export async function syncUserProfile(): Promise<{ profile: any | null; unauthorized: boolean }> {
  let token = getStoredAccessToken();
  if (!token) {
    return { profile: null, unauthorized: true };
  }

  const fetchProfile = (bearer: string) =>
    fetch(`${API_BASE_URL}/auth/web/profile`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${bearer}`,
      },
    });

  try {
    let res = await fetchProfile(token);
    if (res.status === 401) {
      const refreshed = await refreshAccessToken();
      if (!refreshed) {
        clearAuthSession();
        return { profile: null, unauthorized: true };
      }
      token = refreshed;
      res = await fetchProfile(token);
    }

    if (!res.ok) {
      if (res.status === 401) {
        clearAuthSession();
        return { profile: null, unauthorized: true };
      }
      return { profile: null, unauthorized: false };
    }

    const body = await res.json().catch(() => ({}));
    const profile = body?.data;
    if (profile) {
      const dob = profile.kycDetails?.dateOfBirth || null;
      const age = calculateAgeFromDob(dob);
      const eligible =
        profile.tradingEligible !== undefined
          ? Boolean(profile.tradingEligible)
          : age === null
            ? true
            : age >= 18;

      if (dob) localStorage.setItem('userDob', dob);
      localStorage.setItem('tradingEligible', eligible ? 'true' : 'false');

      const existing = getStoredUser() || {};
      const mergedUser = {
        ...existing,
        userId: profile.userId ?? existing.userId,
        email: profile.email ?? existing.email,
        mobileNumber: profile.mobileNumber ?? existing.mobileNumber,
        accountType: profile.accountType ?? existing.accountType,
        role: profile.role ?? existing.role,
        dateOfBirth: dob ?? existing.dateOfBirth,
        age: age ?? profile.age ?? existing.age,
        kycCompleted: Boolean(profile.kycDetails?.kycCompleted ?? existing.kycCompleted),
        tradingEligible: eligible,
        displayName:
          profile.individualProfile?.fullName ||
          profile.corporateProfile?.companyName ||
          existing.displayName,
      };
      localStorage.setItem('user', JSON.stringify(mergedUser));
      if (mergedUser.displayName) {
        localStorage.setItem('userName', mergedUser.displayName);
      }
    }

    return { profile, unauthorized: false };
  } catch {
    return { profile: null, unauthorized: false };
  }
}

export async function logoutFromBackend(): Promise<void> {
  const token = getStoredAccessToken();
  const refreshToken = getStoredRefreshToken();

  clearAuthSession();

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    await fetch(`${API_BASE_URL}/auth/web/logout`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ refreshToken: refreshToken || undefined }),
      keepalive: true,
    });
  } catch {
    // Local session is already cleared
  }
}

