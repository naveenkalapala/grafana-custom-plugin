import React, { useMemo, useRef } from 'react';
import { PanelProps, FieldType } from '@grafana/data';
import { useStyles2 } from '@grafana/ui';
import { css } from '@emotion/css';
import { AnimatedCounter, MetricCard, FlipCounter } from './Visualizations';

interface Props extends PanelProps<any> {}

export const MetricsPanel: React.FC<Props> = ({ options, data, width, height }) => {
  const styles = useStyles2(getStyles);
  const prevValueRef = useRef<number | undefined>(undefined);

  // Process data from Prometheus query
  const processedData = useMemo(() => {
    if (!data.series || data.series.length === 0) {
      return null;
    }

    const series = data.series[0];
    if (!series.fields || series.fields.length === 0) {
      return null;
    }

    // Get the last value from the series
    const valueField = series.fields.find(f => f.type === FieldType.number);
    if (!valueField || !valueField.values || valueField.values.length === 0) {
      return null;
    }

    const lastValue = valueField.values.get(valueField.values.length - 1);
    
    // Get time-series data if available
    const timeField = series.fields.find(f => f.type === FieldType.time);
    let timeSeries: { time: number; value: number }[] = [];
    
    if (timeField && valueField) {
      const len = timeField.values.length;
      const start = Math.max(0, len - 30);
      for (let i = start; i < len; i++) {
        timeSeries.push({
          time: timeField.values.get(i),
          value: valueField.values.get(i),
        });
      }
    }

    return {
      value: lastValue,
      timeSeries,
      fieldName: valueField.name || 'Value',
      unit: valueField.config?.unit || '',
    };
  }, [data]);

  // Track previous value for trend indicator
  const previousValue = prevValueRef.current;
  useMemo(() => {
    if (processedData) {
      prevValueRef.current = processedData.value;
    }
  }, [processedData?.value]);

  if (!processedData) {
    return (
      <div className={styles.container}>
        <p style={{ textAlign: 'center', color: '#999' }}>No data available</p>
      </div>
    );
  }

  return (
    <div className={styles.container} style={{ width, height }}>
      {(options.visualizationType === 'metricCard') ? (
        <MetricCard
          value={processedData.value}
          title={processedData.fieldName}
          unit={processedData.unit}
          prefix={options.prefix || ''}
          color={options.color || '#1f77d2'}
          thresholds={options.thresholds}
          sparklineData={processedData.timeSeries}
          previousValue={previousValue}
        />
      ) : (options.visualizationType === 'flipCounter') ? (
        <FlipCounter
          value={processedData.value}
          title={processedData.fieldName}
          unit={processedData.unit}
          prefix={options.prefix || ''}
          color={options.color || '#1f77d2'}
          thresholds={options.thresholds}
        />
      ) : (
        <AnimatedCounter
          value={processedData.value}
          title={processedData.fieldName}
          unit={processedData.unit}
          prefix={options.prefix || ''}
          color={options.color || '#1f77d2'}
          fontSize={options.fontSize || 'medium'}
          thresholds={options.thresholds}
          sparklineData={processedData.timeSeries}
          previousValue={previousValue}
        />
      )}
    </div>
  );
};

const getStyles = () =>
  css`
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #0b0c0e;
    color: #d1d5da;
  `;

export default MetricsPanel;
