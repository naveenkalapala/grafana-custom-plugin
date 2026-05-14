import React, { useState, useEffect, useRef, useCallback } from 'react';
import { css, keyframes } from '@emotion/css';

// Spring-easing helper: critically-damped spring interpolation
function springInterpolate(t: number): number {
  const damping = 0.7;
  const omega = 8;
  return 1 - Math.exp(-damping * omega * t) * (Math.cos(omega * Math.sqrt(1 - damping * damping) * t));
}

// Animated Counter Component
export const AnimatedCounter: React.FC<{
  value: number;
  title?: string;
  unit?: string;
  prefix?: string;
  color?: string;
  fontSize?: 'small' | 'medium' | 'large';
  thresholds?: { value: number; color: string }[];
  sparklineData?: { time: number; value: number }[];
  previousValue?: number;
}> = ({
  value,
  title = '',
  unit = '',
  prefix = '',
  color = '#1f77d2',
  fontSize = 'medium',
  thresholds = [],
  sparklineData = [],
  previousValue,
}) => {
  const [displayValue, setDisplayValue] = useState(0);
  const startValueRef = useRef(0);
  const rafRef = useRef<number>();

  // Threshold-based color
  const activeColor = (() => {
    if (!thresholds.length) return color;
    let matched = color;
    for (const t of thresholds) {
      if (value >= t.value) matched = t.color;
    }
    return matched;
  })();

  // Spring-eased animation
  useEffect(() => {
    const from = startValueRef.current;
    const to = value;
    const duration = 1200;
    let startTime: number | null = null;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = springInterpolate(progress);
      const current = from + (to - from) * easedProgress;
      setDisplayValue(current);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        startValueRef.current = to;
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [value]);

  // Trend calculation
  const trend = previousValue !== undefined ? value - previousValue : null;
  const trendPercent = previousValue && previousValue !== 0
    ? ((value - previousValue) / Math.abs(previousValue)) * 100
    : null;

  // Font size mapping
  const fontSizes = { small: 32, medium: 48, large: 64 };
  const mainFontSize = fontSizes[fontSize];
  const unitFontSize = Math.round(mainFontSize * 0.5);
  const titleFontSize = Math.round(mainFontSize * 0.3);

  // Sparkline SVG
  const renderSparkline = useCallback(() => {
    if (!sparklineData.length || sparklineData.length < 2) return null;
    const values = sparklineData.map(d => d.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    const w = 120;
    const h = 32;
    const pad = 2;

    const points = sparklineData.map((d, i) => {
      const x = pad + (i / (sparklineData.length - 1)) * (w - pad * 2);
      const y = pad + (1 - (d.value - min) / range) * (h - pad * 2);
      return `${x},${y}`;
    }).join(' ');

    const firstX = pad;
    const lastX = pad + ((sparklineData.length - 1) / (sparklineData.length - 1)) * (w - pad * 2);

    const drawAnim = keyframes`
      from { stroke-dashoffset: 500; }
      to { stroke-dashoffset: 0; }
    `;

    return (
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className={css`opacity: 0.7;`}>
        <defs>
          <linearGradient id="sparkFill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={activeColor} stopOpacity="0.3" />
            <stop offset="100%" stopColor={activeColor} stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <polygon
          points={`${firstX},${h - pad} ${points} ${lastX},${h - pad}`}
          fill="url(#sparkFill)"
        />
        <polyline
          points={points}
          fill="none"
          stroke={activeColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={css`
            stroke-dasharray: 500;
            animation: ${drawAnim} 1s ease forwards;
          `}
        />
      </svg>
    );
  }, [sparklineData, activeColor]);

  const pulseGlow = keyframes`
    0%, 100% { box-shadow: 0 0 15px ${activeColor}22, inset 0 0 15px ${activeColor}08; }
    50% { box-shadow: 0 0 30px ${activeColor}44, inset 0 0 25px ${activeColor}12; }
  `;

  const containerStyles = css`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 30px 40px;
    background: linear-gradient(135deg, ${activeColor}18, ${activeColor}08);
    border-radius: 12px;
    border: 1px solid ${activeColor}44;
    gap: 12px;
    animation: ${pulseGlow} 3s ease-in-out infinite;
    transition: border-color 0.6s ease, background 0.6s ease;
  `;

  const valueStyles = css`
    font-size: ${mainFontSize}px;
    font-weight: 700;
    color: ${activeColor};
    text-shadow: 0 0 24px ${activeColor}55;
    font-variant-numeric: tabular-nums;
    letter-spacing: -1px;
    transition: color 0.6s ease, text-shadow 0.6s ease;
    line-height: 1;
  `;

  const trendStyles = css`
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 13px;
    font-weight: 600;
    color: ${trend !== null && trend >= 0 ? '#10b981' : '#ef4444'};
  `;

  return (
    <div className={containerStyles}>
      {title && (
        <h3 style={{ margin: 0, color: '#aaa', fontSize: `${titleFontSize}px`, fontWeight: 500, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
          {title}
        </h3>
      )}
      <div className={valueStyles}>
        {prefix && <span style={{ fontSize: `${unitFontSize}px`, marginRight: '6px', opacity: 0.7 }}>{prefix}</span>}
        {displayValue.toFixed(0)}
        {unit && <span style={{ fontSize: `${unitFontSize}px`, marginLeft: '6px', opacity: 0.7 }}>{unit}</span>}
      </div>
      {trend !== null && (
        <div className={trendStyles}>
          <span>{trend >= 0 ? '▲' : '▼'}</span>
          <span>{Math.abs(trend).toFixed(1)}</span>
          {trendPercent !== null && (
            <span style={{ opacity: 0.7 }}>({trendPercent >= 0 ? '+' : ''}{trendPercent.toFixed(1)}%)</span>
          )}
        </div>
      )}
      {renderSparkline()}
    </div>
  );
};

// Metric Card Component - Rich card with value, trend arrow, and % change
export const MetricCard: React.FC<{
  value: number;
  title?: string;
  unit?: string;
  prefix?: string;
  color?: string;
  thresholds?: { value: number; color: string }[];
  sparklineData?: { time: number; value: number }[];
  previousValue?: number;
}> = ({
  value,
  title = '',
  unit = '',
  prefix = '',
  color = '#1f77d2',
  thresholds = [],
  sparklineData = [],
  previousValue,
}) => {
  const [displayValue, setDisplayValue] = useState(0);
  const startRef = useRef(0);
  const rafRef = useRef<number>();

  const activeColor = (() => {
    if (!thresholds.length) return color;
    let matched = color;
    for (const t of thresholds) {
      if (value >= t.value) matched = t.color;
    }
    return matched;
  })();

  useEffect(() => {
    const from = startRef.current;
    const to = value;
    const duration = 800;
    let startTime: number | null = null;
    const animate = (ts: number) => {
      if (!startTime) startTime = ts;
      const p = Math.min((ts - startTime) / duration, 1);
      const eased = springInterpolate(p);
      setDisplayValue(from + (to - from) * eased);
      if (p < 1) rafRef.current = requestAnimationFrame(animate);
      else startRef.current = to;
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [value]);

  const trend = previousValue !== undefined ? value - previousValue : null;
  const trendPercent = previousValue && previousValue !== 0
    ? ((value - previousValue) / Math.abs(previousValue)) * 100
    : null;
  const trendUp = trend !== null && trend >= 0;

  // Mini area chart
  const renderMiniChart = useCallback(() => {
    if (!sparklineData.length || sparklineData.length < 2) return null;
    const values = sparklineData.map(d => d.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    const w = 200;
    const h = 60;

    const points = sparklineData.map((d, i) => {
      const x = (i / (sparklineData.length - 1)) * w;
      const y = h - ((d.value - min) / range) * (h - 4);
      return `${x},${y}`;
    }).join(' ');

    const areaPoints = `0,${h} ${points} ${w},${h}`;

    const drawAnim = keyframes`
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    `;

    return (
      <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none"
        className={css`animation: ${drawAnim} 0.8s ease forwards; margin-top: 8px;`}>
        <defs>
          <linearGradient id="cardAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={activeColor} stopOpacity="0.4" />
            <stop offset="100%" stopColor={activeColor} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <polygon points={areaPoints} fill="url(#cardAreaGrad)" />
        <polyline points={points} fill="none" stroke={activeColor} strokeWidth="2.5"
          strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }, [sparklineData, activeColor]);

  const slideIn = keyframes`
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  `;

  const cardStyles = css`
    display: flex;
    flex-direction: column;
    width: 100%;
    max-width: 360px;
    padding: 24px;
    background: linear-gradient(145deg, #141619, #1a1d22);
    border-radius: 16px;
    border: 1px solid ${activeColor}33;
    box-shadow: 0 8px 32px rgba(0,0,0,0.4), 0 0 20px ${activeColor}11;
    animation: ${slideIn} 0.6s ease forwards;
    transition: border-color 0.4s ease, box-shadow 0.4s ease;
    &:hover {
      border-color: ${activeColor}66;
      box-shadow: 0 8px 32px rgba(0,0,0,0.5), 0 0 30px ${activeColor}22;
    }
  `;

  return (
    <div className={cardStyles}>
      {/* Header */}
      <div className={css`display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;`}>
        <span className={css`font-size: 13px; font-weight: 500; color: #888; text-transform: uppercase; letter-spacing: 0.8px;`}>
          {title}
        </span>
        {trend !== null && (
          <span className={css`
            display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px;
            border-radius: 20px; font-size: 12px; font-weight: 600;
            background: ${trendUp ? '#10b98118' : '#ef444418'};
            color: ${trendUp ? '#10b981' : '#ef4444'};
          `}>
            {trendUp ? '↑' : '↓'}
            {trendPercent !== null ? `${Math.abs(trendPercent).toFixed(1)}%` : Math.abs(trend).toFixed(1)}
          </span>
        )}
      </div>

      {/* Value */}
      <div className={css`display: flex; align-items: baseline; gap: 8px;`}>
        {prefix && <span className={css`font-size: 18px; color: #666;`}>{prefix}</span>}
        <span className={css`
          font-size: 42px; font-weight: 700; color: ${activeColor};
          font-variant-numeric: tabular-nums; letter-spacing: -1px;
          text-shadow: 0 0 20px ${activeColor}44;
          transition: color 0.4s ease;
        `}>
          {displayValue.toFixed(0)}
        </span>
        {unit && <span className={css`font-size: 16px; color: #666; font-weight: 500;`}>{unit}</span>}
      </div>

      {/* Sparkline Area */}
      {renderMiniChart()}

      {/* Footer stats */}
      {sparklineData.length > 0 && (
        <div className={css`display: flex; justify-content: space-between; margin-top: 12px; padding-top: 12px; border-top: 1px solid #ffffff0d;`}>
          <div className={css`text-align: center;`}>
            <div className={css`font-size: 11px; color: #666; margin-bottom: 2px;`}>MIN</div>
            <div className={css`font-size: 14px; font-weight: 600; color: #aaa;`}>
              {Math.min(...sparklineData.map(d => d.value)).toFixed(0)}
            </div>
          </div>
          <div className={css`text-align: center;`}>
            <div className={css`font-size: 11px; color: #666; margin-bottom: 2px;`}>AVG</div>
            <div className={css`font-size: 14px; font-weight: 600; color: #aaa;`}>
              {(sparklineData.reduce((s, d) => s + d.value, 0) / sparklineData.length).toFixed(0)}
            </div>
          </div>
          <div className={css`text-align: center;`}>
            <div className={css`font-size: 11px; color: #666; margin-bottom: 2px;`}>MAX</div>
            <div className={css`font-size: 14px; font-weight: 600; color: #aaa;`}>
              {Math.max(...sparklineData.map(d => d.value)).toFixed(0)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Flip Counter Component - Airport departure board style
export const FlipCounter: React.FC<{
  value: number;
  title?: string;
  unit?: string;
  prefix?: string;
  color?: string;
  thresholds?: { value: number; color: string }[];
}> = ({
  value,
  title = '',
  unit = '',
  prefix = '',
  color = '#1f77d2',
  thresholds = [],
}) => {
  const [digits, setDigits] = useState<string[]>([]);
  const [prevDigits, setPrevDigits] = useState<string[]>([]);
  const [flipping, setFlipping] = useState<boolean[]>([]);

  const activeColor = (() => {
    if (!thresholds.length) return color;
    let matched = color;
    for (const t of thresholds) {
      if (value >= t.value) matched = t.color;
    }
    return matched;
  })();

  useEffect(() => {
    const newDigits = Math.round(value).toString().split('');
    const oldDigits = digits.length ? digits : newDigits.map(() => '0');

    // Pad to same length
    const maxLen = Math.max(newDigits.length, oldDigits.length);
    const paddedNew = newDigits.join('').padStart(maxLen, '0').split('');
    const paddedOld = oldDigits.join('').padStart(maxLen, '0').split('');

    setPrevDigits(paddedOld);
    setDigits(paddedNew);

    // Determine which digits changed
    const flipStates = paddedNew.map((d, i) => d !== paddedOld[i]);
    setFlipping(flipStates);

    // Reset flip after animation
    const timer = setTimeout(() => {
      setFlipping(paddedNew.map(() => false));
    }, 600);

    return () => clearTimeout(timer);
  }, [value]);

  const flipDown = keyframes`
    0% { transform: perspective(300px) rotateX(0deg); }
    50% { transform: perspective(300px) rotateX(-90deg); }
    100% { transform: perspective(300px) rotateX(0deg); }
  `;

  const cardStyles = css`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 30px 40px;
    gap: 16px;
  `;

  const digitContainerStyles = css`
    display: flex;
    align-items: center;
    gap: 4px;
  `;

  const digitStyles = (isFlipping: boolean) => css`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 68px;
    background: linear-gradient(180deg, #1e2127 0%, #16181c 49.5%, #16181c 50.5%, #1a1d22 100%);
    border-radius: 8px;
    font-size: 40px;
    font-weight: 700;
    color: ${activeColor};
    text-shadow: 0 0 10px ${activeColor}44;
    font-variant-numeric: tabular-nums;
    position: relative;
    box-shadow: 0 4px 12px rgba(0,0,0,0.5), inset 0 1px 0 #ffffff0d;
    ${isFlipping ? `animation: ${flipDown} 0.6s ease;` : ''}

    &::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      top: 50%;
      height: 1px;
      background: #0008;
    }
  `;

  const separatorStyles = css`
    font-size: 32px;
    font-weight: 700;
    color: ${activeColor}88;
    padding: 0 2px;
  `;

  // Format with commas for large numbers
  const formattedDigits = Math.round(value).toLocaleString().split('');

  return (
    <div className={cardStyles}>
      {title && (
        <span className={css`font-size: 13px; font-weight: 500; color: #888; text-transform: uppercase; letter-spacing: 1px;`}>
          {title}
        </span>
      )}
      <div className={digitContainerStyles}>
        {prefix && <span className={css`font-size: 24px; color: #666; margin-right: 8px;`}>{prefix}</span>}
        {formattedDigits.map((char, i) => {
          if (char === ',') {
            return <span key={`sep-${i}`} className={separatorStyles}>,</span>;
          }
          const digitIndex = digits.length - formattedDigits.filter((c, j) => j >= i && c !== ',').length;
          const isFlip = flipping[digitIndex] || false;
          return (
            <div key={`digit-${i}`} className={digitStyles(isFlip)}>
              {char}
            </div>
          );
        })}
        {unit && <span className={css`font-size: 20px; color: #666; margin-left: 8px; font-weight: 500;`}>{unit}</span>}
      </div>
    </div>
  );
};
