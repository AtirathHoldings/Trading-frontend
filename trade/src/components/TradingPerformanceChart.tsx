import React, { useEffect, useMemo, useState } from 'react';
import ReactApexChart from 'react-apexcharts';
import { Maximize, TrendingDown, TrendingUp, X } from 'lucide-react';
import ErrorBoundary from './ErrorBoundary';
import {
  calculateSmoothMA,
  type ChartSeriesBundle,
} from '../user/InternalMarket/marketApi';

export type TradingChartType = 'All' | 'Candlestick' | 'Line' | 'Bar';

export interface SimpleChartPoint {
  label: string;
  value: number;
  volume?: number;
  timestamp?: number;
}

export interface TradingPerformanceChartProps {
  title?: string;
  subtitle?: string;
  price?: number | null;
  formattedPrice?: string;
  changePercent?: number | null;
  isPositive?: boolean;
  seriesBundle?: ChartSeriesBundle | null;
  simplePoints?: SimpleChartPoint[];
  chartType?: TradingChartType;
  onChartTypeChange?: (type: TradingChartType) => void;
  timeframe?: string;
  onTimeframeChange?: (tf: string) => void;
  timeframes?: string[];
  height?: number;
  loading?: boolean;
  emptyMessage?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  valuePrefix?: string;
  footer?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const DEFAULT_TIMEFRAMES = ['1D', '1W', '1M', '3M', '1Y', 'All'];

function buildSeriesFromSimplePoints(
  points: SimpleChartPoint[],
  timeframe: string
): ChartSeriesBundle {
  if (!points || points.length === 0) {
    return { candles: [], volume: [], closeSeries: [], ma20: [], ma50: [], ma200: [] };
  }

  let sliced = points;
  if (points.length > 4) {
    const tf = timeframe.toUpperCase();
    if (tf === '1D') sliced = points.slice(-Math.max(4, Math.ceil(points.length * 0.35)));
    else if (tf === '1W') sliced = points.slice(-Math.max(5, Math.ceil(points.length * 0.5)));
    else if (tf === '1M') sliced = points.slice(-Math.max(6, Math.ceil(points.length * 0.65)));
    else if (tf === '3M') sliced = points.slice(-Math.max(7, Math.ceil(points.length * 0.8)));
  }

  const now = Date.now();
  const stepMs = 3600 * 1000;
  const startTs = now - (sliced.length - 1) * stepMs;

  const candles: { x: number; y: number[] }[] = [];
  const volume: { x: number; y: number; fillColor: string }[] = [];

  sliced.forEach((pt, idx) => {
    const ts = pt.timestamp ?? startTs + idx * stepMs;
    const rawClose = Number(pt.value ?? 0);
    const close = Number.isFinite(rawClose) ? rawClose : 0;
    const rawPrev = idx > 0 ? Number(sliced[idx - 1].value ?? close) : close;
    const open = Number.isFinite(rawPrev) ? rawPrev : close;
    const spread = Math.max(Math.abs(close - open) * 0.35, Math.abs(close) * 0.008, 0.5);
    const high = Number((Math.max(open, close) + spread).toFixed(2));
    const low = Number(Math.max(0, Math.min(open, close) - spread).toFixed(2));

    candles.push({
      x: ts,
      y: [Number(open.toFixed(2)), high, low, Number(close.toFixed(2))],
    });

    const rawVol = pt.volume !== undefined ? Number(pt.volume) : Math.max(10, Math.round(Math.abs(close) * 0.15));
    volume.push({
      x: ts,
      y: Number.isFinite(rawVol) ? rawVol : 10,
      fillColor: close >= open ? '#00875A' : '#7A1C25',
    });
  });

  const closeSeries = candles.map((c) => ({ x: c.x, y: c.y[3] }));
  return {
    candles,
    volume,
    closeSeries,
    ma20: calculateSmoothMA(closeSeries, 7),
    ma50: calculateSmoothMA(closeSeries, 18),
    ma200: calculateSmoothMA(closeSeries, 45),
  };
}

function formatAxisNumber(val: number, prefix: string): string {
  if (!Number.isFinite(val)) return `${prefix}0`;
  const abs = Math.abs(val);
  if (prefix) {
    if (abs >= 10000000) return `${prefix}${(val / 10000000).toFixed(1)}Cr`;
    if (abs >= 100000) return `${prefix}${(val / 100000).toFixed(1)}L`;
    return `${prefix}${val.toFixed(0)}`;
  }
  return val.toFixed(0);
}

export const TradingPerformanceChart: React.FC<TradingPerformanceChartProps> = ({
  title = 'Market Performance',
  subtitle,
  price,
  formattedPrice,
  changePercent,
  isPositive,
  seriesBundle,
  simplePoints,
  chartType: controlledChartType,
  onChartTypeChange,
  timeframe: controlledTimeframe,
  onTimeframeChange,
  timeframes = DEFAULT_TIMEFRAMES,
  height = 340,
  loading = false,
  emptyMessage = 'No chart data available.',
  emptyActionLabel,
  onEmptyAction,
  valuePrefix = '₹ ',
  footer,
  className,
  style,
}) => {
  const [internalChartType, setInternalChartType] = useState<TradingChartType>('All');
  const [internalTimeframe, setInternalTimeframe] = useState<string>(timeframes[0] || '1D');
  const [isExpanded, setIsExpanded] = useState(false);
  const [hiddenSeries, setHiddenSeries] = useState<Record<string, boolean>>({});

  const chartType = controlledChartType ?? internalChartType;
  const timeframe = controlledTimeframe ?? internalTimeframe;

  const handleChartTypeChange = (next: TradingChartType) => {
    setInternalChartType(next);
    onChartTypeChange?.(next);
  };

  const handleTimeframeChange = (next: string) => {
    setInternalTimeframe(next);
    onTimeframeChange?.(next);
  };

  useEffect(() => {
    if (!isExpanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsExpanded(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isExpanded]);

  const effectiveBundle = useMemo<ChartSeriesBundle>(() => {
    if (seriesBundle) return seriesBundle;
    if (simplePoints) return buildSeriesFromSimplePoints(simplePoints, timeframe);
    return { candles: [], volume: [], closeSeries: [], ma20: [], ma50: [], ma200: [] };
  }, [seriesBundle, simplePoints, timeframe]);

  const { minPrice, maxPrice, maxVolume } = useMemo(() => {
    const prices: number[] = [];
    effectiveBundle.candles.forEach((c) => {
      if (Array.isArray(c.y)) {
        const hi = Number(c.y[1]);
        const lo = Number(c.y[2]);
        if (Number.isFinite(hi)) prices.push(hi);
        if (Number.isFinite(lo)) prices.push(lo);
      }
    });
    const rawMin = prices.length > 0 ? Math.min(...prices) : 0;
    const rawMax = prices.length > 0 ? Math.max(...prices) : 100;
    const range = rawMax - rawMin || Math.max(Math.abs(rawMax) * 0.05, 10);
    const maxVol =
      effectiveBundle.volume.length > 0
        ? Math.max(...effectiveBundle.volume.map((v) => (Number.isFinite(Number(v.y)) ? Number(v.y) : 0)), 1)
        : 1000;

    const computedMin = rawMin >= 0 ? Math.max(0, rawMin - range * 0.35) : rawMin - range * 0.35;
    const computedMax = rawMax + range * 0.15;

    return {
      minPrice: computedMin,
      maxPrice: computedMax > computedMin ? computedMax : computedMin + 10,
      maxVolume: maxVol,
    };
  }, [effectiveBundle]);

  const baseConfig = useMemo(() => {
    const lineData = effectiveBundle.closeSeries;

    if (chartType === 'Candlestick') {
      return {
        apexType: 'candlestick' as const,
        items: [
          {
            key: 'Candles',
            label: 'Candlestick',
            color: '#00E599',
            series: { name: 'Candles', type: 'candlestick', data: effectiveBundle.candles },
            strokeWidth: 1,
            strokeColor: 'transparent',
            seriesColor: '#00E599',
            yaxis: {
              seriesName: 'Candles',
              min: minPrice,
              max: maxPrice,
              tickAmount: 6,
              labels: {
                style: { colors: '#94A3B8', fontSize: '11px' },
                formatter: (val: number) => formatAxisNumber(val, valuePrefix),
              },
            },
          },
          {
            key: 'Volume',
            label: 'Volume',
            color: '#64748B',
            series: { name: 'Volume', type: 'bar', data: effectiveBundle.volume },
            strokeWidth: 0,
            strokeColor: 'transparent',
            seriesColor: '#00E59980',
            yaxis: { seriesName: 'Volume', show: false, min: 0, max: maxVolume * 4.5 },
          },
        ],
      };
    }

    if (chartType === 'Line') {
      return {
        apexType: 'line' as const,
        items: [
          {
            key: 'Price',
            label: 'Price (Line)',
            color: '#00E599',
            series: { name: 'Price', type: 'line', data: lineData },
            strokeWidth: 2.5,
            strokeColor: '#00E599',
            seriesColor: '#00E599',
            yaxis: {
              seriesName: 'Price',
              min: minPrice,
              max: maxPrice,
              tickAmount: 6,
              labels: {
                style: { colors: '#94A3B8', fontSize: '11px' },
                formatter: (val: number) => formatAxisNumber(val, valuePrefix),
              },
            },
          },
          {
            key: 'Volume',
            label: 'Volume',
            color: '#64748B',
            series: { name: 'Volume', type: 'bar', data: effectiveBundle.volume },
            strokeWidth: 0,
            strokeColor: 'transparent',
            seriesColor: '#00E59980',
            yaxis: { seriesName: 'Volume', show: false, min: 0, max: maxVolume * 4.5 },
          },
        ],
      };
    }

    if (chartType === 'Bar') {
      return {
        apexType: 'bar' as const,
        items: [
          {
            key: 'Price',
            label: 'Price (Bar)',
            color: '#00E599',
            series: { name: 'Price', type: 'bar', data: lineData },
            strokeWidth: 0,
            strokeColor: 'transparent',
            seriesColor: '#00E599',
            yaxis: {
              seriesName: 'Price',
              min: minPrice,
              max: maxPrice,
              tickAmount: 6,
              labels: {
                style: { colors: '#94A3B8', fontSize: '11px' },
                formatter: (val: number) => formatAxisNumber(val, valuePrefix),
              },
            },
          },
        ],
      };
    }

    // Default 'All'
    return {
      apexType: 'line' as const,
      items: [
        {
          key: 'Candles',
          label: 'Candlestick',
          color: '#00E599',
          series: { name: 'Candles', type: 'candlestick', data: effectiveBundle.candles },
          strokeWidth: 1,
          strokeColor: 'transparent',
          seriesColor: '#00E599',
          yaxis: {
            seriesName: 'Candles',
            min: minPrice,
            max: maxPrice,
            tickAmount: 6,
            labels: {
              style: { colors: '#94A3B8', fontSize: '11px' },
              formatter: (val: number) => formatAxisNumber(val, valuePrefix),
            },
          },
        },
        {
          key: 'MA 20',
          label: 'MA 20 (Fast)',
          color: '#3B82F6',
          series: { name: 'MA 20', type: 'line', data: effectiveBundle.ma20 },
          strokeWidth: 2,
          strokeColor: '#3B82F6',
          seriesColor: '#3B82F6',
          yaxis: { seriesName: 'MA 20', show: false, min: minPrice, max: maxPrice },
        },
        {
          key: 'MA 50',
          label: 'MA 50 (Trend)',
          color: '#F59E0B',
          series: { name: 'MA 50', type: 'line', data: effectiveBundle.ma50 },
          strokeWidth: 2,
          strokeColor: '#F59E0B',
          seriesColor: '#F59E0B',
          yaxis: { seriesName: 'MA 50', show: false, min: minPrice, max: maxPrice },
        },
        {
          key: 'MA 200',
          label: 'MA 200 (Base)',
          color: '#8B5CF6',
          series: { name: 'MA 200', type: 'line', data: effectiveBundle.ma200 },
          strokeWidth: 2,
          strokeColor: '#8B5CF6',
          seriesColor: '#8B5CF6',
          yaxis: { seriesName: 'MA 200', show: false, min: minPrice, max: maxPrice },
        },
        {
          key: 'Volume',
          label: 'Volume',
          color: '#64748B',
          series: { name: 'Volume', type: 'bar', data: effectiveBundle.volume },
          strokeWidth: 0,
          strokeColor: 'transparent',
          seriesColor: '#00E59980',
          yaxis: { seriesName: 'Volume', show: false, min: 0, max: maxVolume * 4.5 },
        },
      ],
    };
  }, [chartType, effectiveBundle, minPrice, maxPrice, maxVolume, valuePrefix]);

  const visibleItems = useMemo(() => {
    const filtered = baseConfig.items.filter((item) => !hiddenSeries[item.key]);
    return filtered.length > 0 ? filtered : [baseConfig.items[0]];
  }, [baseConfig, hiddenSeries]);

  const toggleSeries = (key: string) => {
    setHiddenSeries((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      const remaining = baseConfig.items.filter((item) => !next[item.key]);
      if (remaining.length === 0) {
        return prev;
      }
      return next;
    });
  };

  const hasData = effectiveBundle.candles.length > 0 || effectiveBundle.closeSeries.length > 0;

  const numericPrice = price !== undefined && price !== null ? Number(price) : NaN;
  const displayPrice =
    formattedPrice ??
    (Number.isFinite(numericPrice) ? `${valuePrefix}${numericPrice.toFixed(2)}` : null);
  const numericChange = changePercent !== undefined && changePercent !== null ? Number(changePercent) : NaN;
  const showChange = Number.isFinite(numericChange);
  const positive = isPositive ?? (showChange ? numericChange >= 0 : true);

  const visibleKey = visibleItems.map((i) => i.key).join('-');

  const renderChartBody = (chartHeight: number, keyPrefix: string) => {
    if (loading) {
      return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: chartHeight, color: '#94A3B8', fontSize: '0.85rem' }}>
          Loading chart data...
        </div>
      );
    }

    if (!hasData) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: chartHeight, gap: '12px' }}>
          <span style={{ color: '#94A3B8', fontSize: '0.85rem' }}>{emptyMessage}</span>
          {emptyActionLabel && onEmptyAction && (
            <button
              type="button"
              onClick={onEmptyAction}
              style={{
                background: '#1E293B',
                color: '#F8FAFC',
                border: '1px solid #334155',
                borderRadius: '8px',
                padding: '6px 14px',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {emptyActionLabel}
            </button>
          )}
        </div>
      );
    }

    const yaxisList = visibleItems.map((item, idx) =>
      idx === 0 && item.key !== 'Volume'
        ? {
            ...item.yaxis,
            show: true,
            labels: {
              style: { colors: '#94A3B8', fontSize: '11px' },
              formatter: (val: number) => formatAxisNumber(val, valuePrefix),
            },
          }
        : item.yaxis
    );

    return (
      <div style={{ height: chartHeight, width: '100%', position: 'relative' }}>
        <ErrorBoundary fallbackTitle="Unable to render chart">
          <ReactApexChart
          key={`${keyPrefix}-${chartType}-${timeframe}-${visibleKey}`}
          options={{
            chart: {
              type: baseConfig.apexType,
              toolbar: { show: false },
              animations: { enabled: false },
              fontFamily: 'inherit',
              parentHeightOffset: 0,
              background: 'transparent',
            },
            theme: { mode: 'dark' },
            dataLabels: { enabled: false },
            stroke: {
              width: visibleItems.map((i) => i.strokeWidth),
              curve: 'smooth',
              colors: visibleItems.map((i) => i.strokeColor),
            } as any,
            plotOptions: {
              candlestick: {
                colors: { upward: '#00E599', downward: '#FF3B30' },
                wick: { useFillColor: true },
              },
              bar: {
                columnWidth: '55%',
              },
            },
            xaxis: {
              type: 'datetime',
              labels: {
                style: { colors: '#94A3B8', fontSize: '11px' },
                datetimeUTC: false,
                format: timeframe === '1D' ? 'HH:mm' : 'dd MMM',
                hideOverlappingLabels: true,
              },
              axisBorder: { show: false },
              axisTicks: { show: false },
              tooltip: { enabled: false },
            },
            yaxis: yaxisList as any,
            grid: {
              borderColor: '#121E3E',
              strokeDashArray: 2,
              xaxis: { lines: { show: true } },
              yaxis: { lines: { show: true } },
              padding: { bottom: 0, left: 10, right: 10, top: 10 },
            },
            colors: visibleItems.map((i) => i.seriesColor),
            tooltip: {
              theme: 'dark',
              shared: baseConfig.apexType !== 'bar',
              intersect: false,
            },
            legend: { show: false },
          }}
          series={visibleItems.map((i) => i.series) as any}
          type={baseConfig.apexType}
          height="100%"
          width="100%"
        />
        </ErrorBoundary>
      </div>
    );
  };

  const renderControls = (expandedModal: boolean) => (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
          <div>
            <h3 style={{ margin: 0, color: '#F8FAFC', fontSize: expandedModal ? '1.35rem' : '1.2rem', fontWeight: 700 }}>{title}</h3>
            {subtitle && (
              <span style={{ fontSize: '0.78rem', color: '#94A3B8' }}>{subtitle}</span>
            )}
          </div>

          {(displayPrice || showChange) && (
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', background: '#0F172A', padding: '0.35rem 0.75rem', borderRadius: '8px', border: '1px solid #1E293B' }}>
              {displayPrice && (
                <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#F8FAFC' }}>
                  {displayPrice}
                </span>
              )}
              {showChange && (
                <span
                  style={{
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    color: positive ? '#00E599' : '#FF3B30',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '2px',
                  }}
                >
                  {positive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                  {positive ? '+' : ''}
                  {numericChange.toFixed(2)}%
                </span>
              )}
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.8rem', color: '#94A3B8', fontWeight: 500 }}>Type:</label>
            <select
              value={chartType}
              onChange={(e) => handleChartTypeChange(e.target.value as TradingChartType)}
              style={{
                padding: '0.35rem 0.75rem',
                borderRadius: '6px',
                border: '1px solid #334155',
                background: '#0F172A',
                color: '#F8FAFC',
                fontWeight: 600,
                outline: 'none',
                cursor: 'pointer',
                fontSize: '0.85rem',
              }}
            >
              <option value="All">All</option>
              <option value="Candlestick">Candlestick</option>
              <option value="Line">Line</option>
              <option value="Bar">Bar</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ background: '#0F172A', padding: '3px', borderRadius: '8px', border: '1px solid #1E293B', display: 'flex', gap: '3px', flexWrap: 'wrap' }}>
            {timeframes.map((pill) => (
              <button
                key={pill}
                type="button"
                onClick={() => handleTimeframeChange(pill)}
                style={{
                  padding: '4px 11px',
                  borderRadius: '6px',
                  border: 'none',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  background: timeframe === pill ? '#2563EB' : 'transparent',
                  color: timeframe === pill ? '#FFFFFF' : '#94A3B8',
                }}
              >
                {pill}
              </button>
            ))}
          </div>

          {!expandedModal ? (
            <button
              type="button"
              className="expand-btn"
              onClick={() => setIsExpanded(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#0F172A',
                border: '1px solid #1E293B',
                borderRadius: '8px',
                cursor: 'pointer',
                padding: '0.45rem',
                color: '#94A3B8',
                transition: 'all 0.2s',
                flexShrink: 0,
              }}
              title="Expand Chart"
            >
              <Maximize size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsExpanded(false)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#0F172A',
                border: '1px solid #334155',
                borderRadius: '8px',
                cursor: 'pointer',
                padding: '0.45rem',
                color: '#F8FAFC',
                flexShrink: 0,
              }}
              title="Close Expanded Chart"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Interactive Indicator Legend Pills */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem', flexWrap: 'wrap', padding: '0.4rem 0', borderTop: '1px solid #1E293B', borderBottom: '1px solid #1E293B', marginBottom: '0.75rem', fontSize: '0.8rem' }}>
        {baseConfig.items.map((item) => {
          const isHidden = Boolean(hiddenSeries[item.key]);
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => toggleSeries(item.key)}
              title={isHidden ? `Show ${item.label}` : `Hide ${item.label}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: 'transparent',
                border: 'none',
                padding: '2px 4px',
                cursor: 'pointer',
                opacity: isHidden ? 0.45 : 1,
                transition: 'opacity 0.15s ease',
              }}
            >
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: isHidden ? '#64748B' : item.color,
                }}
              />
              <span
                style={{
                  color: isHidden ? '#64748B' : item.color,
                  fontWeight: 600,
                  textDecoration: isHidden ? 'line-through' : 'none',
                }}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );

  return (
    <>
      <div
        className={className}
        style={{
          backgroundColor: '#0B132B',
          borderRadius: '16px',
          border: '1px solid #1E293B',
          padding: '1.25rem 1.5rem',
          boxShadow: '0 10px 25px -5px rgba(11, 19, 43, 0.5)',
          color: '#F8FAFC',
          ...style,
        }}
      >
        {renderControls(false)}
        {renderChartBody(height, 'inline')}
        {footer}
      </div>

      {isExpanded && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(2, 6, 23, 0.82)',
            backdropFilter: 'blur(4px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
          }}
          onClick={() => setIsExpanded(false)}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '1280px',
              backgroundColor: '#0B132B',
              borderRadius: '16px',
              border: '1px solid #334155',
              padding: '1.5rem',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.65)',
              color: '#F8FAFC',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {renderControls(true)}
            {renderChartBody(520, 'expanded')}
            {footer}
          </div>
        </div>
      )}
    </>
  );
};

export default TradingPerformanceChart;
