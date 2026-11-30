import { API_BASE_URL } from '../../config/api';
import { getStoredAccessToken, refreshAccessToken } from '../Authentication/authUtils';

export const getBackendOrigin = (): string =>
  API_BASE_URL.replace(/\/api\/v1\/?$/, '');

export const resolveApiAssetUrl = (url?: string | null): string | null => {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith('/')) return `${getBackendOrigin()}${url}`;
  return `${API_BASE_URL}/${url}`;
};

export const getMarketAuthHeaders = (tokenOverride?: string | null): Record<string, string> => {
  const token = tokenOverride ?? getStoredAccessToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Client-App': 'ATIRATH_WEB',
    'X-Client-Key': 'atirath-sec-app-key-2026',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

/**
 * Performs a fetch against Trading-Backend with optional JWT Bearer auth.
 * Automatically attempts one token refresh on 401 when a refresh token is stored.
 */
export async function marketFetch(
  pathOrUrl: string,
  init: RequestInit = {}
): Promise<Response> {
  const url = /^https?:\/\//i.test(pathOrUrl)
    ? pathOrUrl
    : `${API_BASE_URL}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;

  const buildHeaders = (token?: string | null): HeadersInit => ({
    ...getMarketAuthHeaders(token),
    ...(init.headers as Record<string, string> | undefined),
  });

  let res: Response | null = null;
  let token = getStoredAccessToken();

  // Auto-retry up to 3 attempts with 1.5s delay for backend cold-starts (502, 503, 504, or network startup delays)
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      res = await fetch(url, {
        ...init,
        headers: buildHeaders(token),
        credentials: 'omit',
      });

      if (res.status === 401 && attempt === 0 && token) {
        const newToken = await refreshAccessToken();
        if (newToken) {
          token = newToken;
          res = await fetch(url, {
            ...init,
            headers: buildHeaders(token),
            credentials: 'omit',
          });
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
}

export const unwrapApiData = <T = any>(payload: any, fallback: T): T => {
  if (payload === null || payload === undefined) return fallback;
  if (Array.isArray(payload)) return payload as unknown as T;
  if (payload.data !== undefined) return payload.data as T;
  if (payload.content !== undefined) return payload.content as T;
  return payload as T;
};

export const mapPeriodToIntervalType = (period: string): string => {
  switch ((period || '').toUpperCase()) {
    case '1D':
      return 'INTRADAY';
    case '1W':
      return 'DAY';
    case '1M':
    case '3M':
      return 'WEEK';
    case '6M':
    case '1Y':
    case 'ALL':
      return 'MONTH';
    default:
      return 'DAY';
  }
};

export const formatInrCurrency = (val?: number | null): string => {
  if (val === undefined || val === null || isNaN(val)) return '₹ 0.00';
  if (Math.abs(val) >= 10000000) {
    return `₹ ${(val / 10000000).toFixed(2)} Cr`;
  }
  if (Math.abs(val) >= 100000) {
    return `₹ ${(val / 100000).toFixed(2)} L`;
  }
  return `₹ ${val.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const formatIndianNumber = (val?: number | null): string => {
  if (val === undefined || val === null || isNaN(val)) return '0';
  return val.toLocaleString('en-IN');
};

export interface OhlcCandlePoint {
  priceHistoryId?: number;
  intervalType?: string;
  priceTime: string;
  openPrice: number;
  highPrice: number;
  lowPrice: number;
  closePrice: number;
  volumeShares?: number;
  turnoverValue?: number;
}

export interface ChartSeriesBundle {
  candles: { x: number; y: number[] }[];
  volume: { x: number; y: number; fillColor: string }[];
  closeSeries: { x: number; y: number }[];
  ma20: { x: number; y: number }[];
  ma50: { x: number; y: number }[];
  ma200: { x: number; y: number }[];
}

export const calculateSmoothMA = (data: { x: number; y: number }[], period: number) => {
  if (!data || data.length === 0) return [];
  const k = 2 / (period + 1);
  const ma: { x: number; y: number }[] = [];
  let prev = data[0].y;
  for (let i = 0; i < data.length; i++) {
    prev = data[i].y * k + prev * (1 - k);
    ma.push({ x: data[i].x, y: Number(prev.toFixed(2)) });
  }
  return ma;
};

export const buildOhlcChartSeries = (
  priceHistory: OhlcCandlePoint[],
  volumeBarUpColor = '#00875A',
  volumeBarDownColor = '#7A1C25',
  fallbackVolume = 0
): ChartSeriesBundle => {
  if (!priceHistory || priceHistory.length === 0) {
    return { candles: [], volume: [], closeSeries: [], ma20: [], ma50: [], ma200: [] };
  }

  const sorted = [...priceHistory].sort(
    (a, b) => new Date(a.priceTime).getTime() - new Date(b.priceTime).getTime()
  );

  const candles = sorted.map((h) => ({
    x: new Date(h.priceTime).getTime(),
    y: [
      Number((h.openPrice ?? h.closePrice ?? 0).toFixed(2)),
      Number((h.highPrice ?? h.closePrice ?? 0).toFixed(2)),
      Number((h.lowPrice ?? h.closePrice ?? 0).toFixed(2)),
      Number((h.closePrice ?? 0).toFixed(2)),
    ],
  }));

  const volume = sorted.map((h) => ({
    x: new Date(h.priceTime).getTime(),
    y: h.volumeShares ?? fallbackVolume,
    fillColor: (h.closePrice ?? 0) >= (h.openPrice ?? 0) ? volumeBarUpColor : volumeBarDownColor,
  }));

  const closeSeries = candles.map((c) => ({ x: c.x, y: c.y[3] }));
  return {
    candles,
    volume,
    closeSeries,
    ma20: calculateSmoothMA(closeSeries, 7),
    ma50: calculateSmoothMA(closeSeries, 18),
    ma200: calculateSmoothMA(closeSeries, 45),
  };
};

export interface PeriodCompanyMetric {
  changeAmount: number;
  changePercent: number;
  high: number;
  low: number;
  volume: number;
}

const PERIOD_WINDOW_MS: Record<string, number | null> = {
  '1W': 7 * 24 * 60 * 60 * 1000,
  '1M': 30 * 24 * 60 * 60 * 1000,
  '3M': 90 * 24 * 60 * 60 * 1000,
  '1Y': 365 * 24 * 60 * 60 * 1000,
  ALL: null,
};

/**
 * Fetches period price-history candles for each company and derives change, high, low, and volume.
 * Returns an empty map for '1D' so callers use live intraday quotes directly.
 */
export async function fetchPeriodCompanyMetrics(
  companies: { companyId: number; currentPrice?: number }[],
  period: string
): Promise<Record<number, PeriodCompanyMetric>> {
  const key = (period || '1D').toUpperCase();
  if (key === '1D' || companies.length === 0) return {};

  const intervalType = mapPeriodToIntervalType(period);
  const windowMs = PERIOD_WINDOW_MS[key] !== undefined ? PERIOD_WINDOW_MS[key] : null;

  const responses = await Promise.allSettled(
    companies.map((c) =>
      marketFetch(`/market/companies/${c.companyId}/price-history?intervalType=${intervalType}`).then(
        (r) => (r.ok ? r.json() : null)
      )
    )
  );

  const metrics: Record<number, PeriodCompanyMetric> = {};
  responses.forEach((res, idx) => {
    const company = companies[idx];
    if (res.status !== 'fulfilled' || !res.value) return;

    const raw = unwrapApiData<OhlcCandlePoint[]>(res.value, []);
    if (!Array.isArray(raw) || raw.length === 0) return;

    const sorted = [...raw].sort(
      (a, b) => new Date(a.priceTime).getTime() - new Date(b.priceTime).getTime()
    );
    const latestTs = new Date(sorted[sorted.length - 1].priceTime).getTime();
    const filtered =
      windowMs !== null
        ? sorted.filter((pt) => new Date(pt.priceTime).getTime() >= latestTs - windowMs)
        : sorted;
    const slice = filtered.length > 0 ? filtered : sorted;

    const curPrice = Number(company.currentPrice) || 0;
    const startPrice = Number(slice[0].openPrice || slice[0].closePrice || curPrice);
    const endPrice = curPrice > 0 ? curPrice : Number(slice[slice.length - 1].closePrice || startPrice);
    const changeAmount = Number((endPrice - startPrice).toFixed(2));
    const changePercent =
      startPrice > 0 ? Number(((changeAmount / startPrice) * 100).toFixed(2)) : 0;

    const highs = slice
      .map((pt) => Number(pt.highPrice || pt.closePrice || 0))
      .filter((v) => v > 0);
    if (curPrice > 0) highs.push(curPrice);
    const high = highs.length > 0 ? Math.max(...highs) : curPrice;

    const lows = slice
      .map((pt) => Number(pt.lowPrice || pt.closePrice || 0))
      .filter((v) => v > 0);
    if (curPrice > 0) lows.push(curPrice);
    const low = lows.length > 0 ? Math.min(...lows) : curPrice;

    const volume = slice.reduce((sum, pt) => sum + (Number(pt.volumeShares) || 0), 0);
    metrics[company.companyId] = { changeAmount, changePercent, high, low, volume };
  });

  return metrics;
}

