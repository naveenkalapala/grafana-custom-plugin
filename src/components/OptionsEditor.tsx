import React from 'react';
import { FieldConfigEditorProps, GrafanaTheme2 } from '@grafana/data';
import { useTheme2 } from '@grafana/ui';
import { css } from '@emotion/css';

export const OptionsEditor: React.FC<FieldConfigEditorProps<any[], any>> = ({
  value = [],
  onChange,
}) => {
  const theme = useTheme2();

  const handleAddThreshold = () => {
    onChange([...value, { value: 0, color: '#10b981' }]);
  };

  const handleRemoveThreshold = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const handleThresholdChange = (index: number, field: string, newValue: any) => {
    const updated = [...value];
    updated[index] = { ...updated[index], [field]: newValue };
    onChange(updated);
  };

  const styles = css`
    padding: 10px;
    background: ${theme.colors.background.secondary};
    border-radius: 4px;
    gap: 10px;
    display: flex;
    flex-direction: column;
  `;

  const thresholdItemStyles = css`
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 10px;
    background: ${theme.colors.background.primary};
    border-radius: 4px;
    border: 1px solid ${theme.colors.border.medium};
  `;

  return (
    <div className={styles}>
      <div>
        <h4 style={{ margin: '0 0 10px 0' }}>Color Thresholds</h4>
        <p style={{ fontSize: '12px', color: theme.colors.text.secondary, margin: 0 }}>
          Define value thresholds for color changes
        </p>
      </div>

      {value && value.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {value.map((threshold: any, index: number) => (
            <div key={index} className={thresholdItemStyles}>
              <input
                type="number"
                value={threshold.value || 0}
                onChange={(e) => handleThresholdChange(index, 'value', parseFloat(e.target.value))}
                style={{
                  flex: 1,
                  padding: '8px',
                  background: theme.colors.background.secondary,
                  border: `1px solid ${theme.colors.border.medium}`,
                  borderRadius: '4px',
                  color: theme.colors.text.primary,
                }}
                placeholder="Threshold value"
              />
              <input
                type="color"
                value={threshold.color || '#10b981'}
                onChange={(e) => handleThresholdChange(index, 'color', e.target.value)}
                style={{ width: '60px', height: '40px', cursor: 'pointer' }}
              />
              <button
                onClick={() => handleRemoveThreshold(index)}
                style={{
                  padding: '8px 12px',
                  background: theme.colors.error.main,
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      <button
        onClick={handleAddThreshold}
        style={{
          padding: '8px 12px',
          background: theme.colors.primary.main,
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontSize: '14px',
        }}
      >
        + Add Threshold
      </button>
    </div>
  );
};
