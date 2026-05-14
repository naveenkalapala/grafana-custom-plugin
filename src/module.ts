import { PanelPlugin } from '@grafana/data';
import { MetricsPanel } from './components/MetricsPanel';
import { OptionsEditor } from './components/OptionsEditor';

export const plugin = new PanelPlugin(MetricsPanel)
  .setPanelOptions((builder) => {
    return builder
      .addRadio({
        path: 'visualizationType',
        name: 'Visualization Type',
        defaultValue: 'counter',
        settings: {
          options: [
            { value: 'counter', label: 'Animated Counter' },
            { value: 'metricCard', label: 'Metric Card' },
            { value: 'flipCounter', label: 'Flip Counter' },
          ],
        },
      })
      .addTextInput({
        path: 'prefix',
        name: 'Value Prefix',
        defaultValue: '',
        description: 'Text to display before the value',
      })
      .addColorPicker({
        path: 'color',
        name: 'Color',
        defaultValue: '#1f77d2',
        description: 'Primary color for the visualization',
      })
      .addRadio({
        path: 'fontSize',
        name: 'Font Size',
        defaultValue: 'medium',
        settings: {
          options: [
            { value: 'small', label: 'Small' },
            { value: 'medium', label: 'Medium' },
            { value: 'large', label: 'Large' },
          ],
        },
        showIf: (opts) => opts.visualizationType === 'counter',
      })
      .addCustomEditor({
        id: 'thresholds',
        path: 'thresholds',
        name: 'Color Thresholds',
        description: 'Color changes when value crosses thresholds',
        editor: OptionsEditor,
      });
  });
