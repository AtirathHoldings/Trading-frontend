import { API_BASE_URL } from '../../config/api';
import {
  getStoredAccessToken,
  refreshAccessToken,
  clearAuthSession,
} from '../Authentication/authUtils';

const parseErrorMessage = async (res: Response, fallback: string): Promise<string> => {
  if (res.status === 401) {
    return 'Your session has expired. Please sign in again.';
  }
  try {
    const body = await res.json();
    if (body?.message && typeof body.message === 'string') {
      return body.message;
    }
  } catch {
    // ignore JSON parse failure
  }
  return fallback;
};

const fetchWithAuthRetry = async (
  path: string, 
  method: string = 'GET', 
  bodyPayload?: any
): Promise<Response> => {
  const execute = (token: string | null) =>
    fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        'X-Client-App': 'ATIRATH_WEB',
        'X-Client-Key': 'atirath-sec-app-key-2026',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(bodyPayload ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(bodyPayload ? { body: JSON.stringify(bodyPayload) } : {})
    });

  let token = getStoredAccessToken();
  let res: Response | null = null;

  // Auto-retry up to 3 attempts with 1.5s delay for backend cold-starts (502, 503, 504, or network startup delays)
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      res = await execute(token);

      if (res.status === 401 && attempt === 0) {
        const refreshed = await refreshAccessToken();
        if (refreshed) {
          token = refreshed;
          res = await execute(token);
        } else {
          clearAuthSession();
          if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
            window.location.href = '/login?revoked=true';
          }
          return res;
        }
      }

      if ((res.status === 502 || res.status === 503 || res.status === 504) && attempt < 2) {
        await new Promise((r) => setTimeout(r, 1500));
        continue;
      }

      break;
    } catch (err) {
      if (attempt < 2) {
        await new Promise((r) => setTimeout(r, 1500));
        continue;
      }
      throw err;
    }
  }

  return res!;
};

export const fetchPortfolioJson = async <T>(
  path: string,
  fallbackError: string,
  method: string = 'GET',
  bodyPayload?: any
): Promise<T> => {
  const res = await fetchWithAuthRetry(path, method, bodyPayload);
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, fallbackError));
  }
  const body = await res.json();
  return (body?.data !== undefined ? body.data : body) as T;
};

export const downloadPortfolioCsv = async (
  path: string,
  fallbackFilename: string
): Promise<void> => {
  const res = await fetchWithAuthRetry(path);
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Failed to download portfolio file.'));
  }

  let filename = fallbackFilename;
  const disposition = res.headers.get('Content-Disposition');
  if (disposition) {
    const match = disposition.match(/filename="?([^"]+)"?/i);
    if (match?.[1]) {
      filename = match[1];
    }
  }

  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.URL.revokeObjectURL(url);
};

export const formatPortfolioAxisInr = (val: number): string => {
  if (val >= 10000000) return `₹ ${(val / 10000000).toFixed(1)}Cr`;
  if (val >= 100000) return `₹ ${(val / 100000).toFixed(1)}L`;
  if (val >= 1000) return `₹ ${(val / 1000).toFixed(0)}K`;
  return `₹ ${Math.round(val)}`;
};

