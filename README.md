# Grafana Custom Metrics Panel Plugin

A custom Grafana panel plugin with **3 interactive visualization types** for Prometheus metrics. Built with React + TypeScript, deployed via Kubernetes ConfigMap.

## Visualizations

### Animated Counter
Spring-eased number animation with inline sparkline, trend arrows (▲/▼), and percentage change indicator. Glowing container with pulse animation.

### Metric Card
Rich dashboard card with:
- Large animated value display
- Area chart showing recent trend
- Trend badge (↑/↓ with % change)
- MIN / AVG / MAX footer stats
- Hover effects and smooth transitions

### Flip Counter
Airport departure board style — each digit flips independently when the value changes. Supports comma separators for large numbers.

## Features

- **Color thresholds** — define value-based color changes
- **Custom prefix/unit** — display currency symbols, units, etc.
- **Auto-refresh** — animates smoothly on each data update
- **Dark theme** — designed for Grafana's dark mode
- **Prometheus native** — works with any PromQL query

## Prerequisites

- Node.js >= 18
- npm >= 9
- Grafana >= 8.0 (tested on v12.4.3)
- Kubernetes cluster with kube-prometheus-stack (for K8s deployment)

## Build

```bash
git clone https://github.com/naveenkalapala/grafana-custom-plugin.git
cd grafana-custom-plugin
npm install --legacy-peer-deps
npm run build
```

Build output goes to `dist/` — the key files are:
- `dist/module.js` — compiled plugin bundle
- `dist/plugin.json` — plugin metadata

## Deploy to Kubernetes (kube-prometheus-stack)

### 1. Create the plugin ConfigMap

```bash
kubectl create configmap custom-plugin -n monitoring \
  --from-file=module.js=dist/module.js \
  --from-file=plugin.json=dist/plugin.json \
  --from-file=logo.svg=dist/img/logo.svg \
  --dry-run=client -o yaml | kubectl apply -f -
```

### 2. Add Helm values

Add to your `custom-values.yaml`:

```yaml
grafana:
  grafana.ini:
    plugins:
      allow_loading_unsigned_plugins: custom-metrics-panel

  extraInitContainers:
    - name: install-custom-metrics-plugin
      image: busybox:1.36
      command: [sh, -c]
      args:
        - |
          mkdir -p /grafana-storage/plugins/custom-metrics-panel/img
          cp /plugin-src/module.js   /grafana-storage/plugins/custom-metrics-panel/
          cp /plugin-src/plugin.json /grafana-storage/plugins/custom-metrics-panel/
          cp /plugin-src/logo.svg    /grafana-storage/plugins/custom-metrics-panel/img/
          chown -R 472:472 /grafana-storage/plugins/custom-metrics-panel
      volumeMounts:
        - name: custom-metrics-plugin-src
          mountPath: /plugin-src
          readOnly: true
        - name: storage
          mountPath: /grafana-storage

  extraVolumes:
    - name: custom-metrics-plugin-src
      configMap:
        name: custom-plugin
```

### 3. Upgrade Helm release

```bash
helm upgrade kube-prometheus-stack prometheus-community/kube-prometheus-stack \
  -n monitoring -f custom-values.yaml --reset-values
```

### 4. Restart Grafana

```bash
kubectl rollout restart deployment/kube-prometheus-stack-grafana -n monitoring
```

## Deploy locally (Docker)

Mount the `dist/` folder as a plugin volume:

```bash
docker run -d -p 3000:3000 \
  -e GF_PLUGINS_ALLOW_LOADING_UNSIGNED_PLUGINS=custom-metrics-panel \
  -v $(pwd)/dist:/var/lib/grafana/plugins/custom-metrics-panel \
  grafana/grafana:latest
```

## Usage

1. Open Grafana → Create/Edit a dashboard panel
2. Select **Custom Metrics Visualization** as the panel type
3. Configure a Prometheus query (e.g., `http_requests_total`)
4. In the panel options sidebar, choose:
   - **Visualization Type**: Animated Counter / Metric Card / Flip Counter
   - **Color**: Primary color for the visualization
   - **Prefix**: Text before the value (e.g., `$`, `req:`)
   - **Font Size**: Small / Medium / Large (Counter only)
   - **Thresholds**: Value-based color changes

## Project Structure

```
├── src/
│   ├── module.ts               # Plugin entry point
│   ├── plugin.json             # Plugin metadata
│   ├── img/logo.svg            # Plugin icon
│   └── components/
│       ├── MetricsPanel.tsx    # Main panel (data processing + routing)
│       ├── Visualizations.tsx  # 3 visualization components
│       └── OptionsEditor.tsx   # Threshold editor UI
├── .config/                    # Grafana build toolchain
│   ├── webpack/                # Base webpack config
│   ├── bundler/                # Build helpers
│   └── types/                  # TypeScript declarations
├── webpack.config.ts           # Custom webpack override
├── tsconfig.json               # TypeScript config
└── package.json                # Dependencies
```

## Update workflow

```bash
# Edit source files in src/
npm run build
kubectl create configmap custom-plugin -n monitoring \
  --from-file=module.js=dist/module.js \
  --from-file=plugin.json=dist/plugin.json \
  --from-file=logo.svg=dist/img/logo.svg \
  --dry-run=client -o yaml | kubectl apply -f -
kubectl rollout restart deployment/kube-prometheus-stack-grafana -n monitoring
```

## License

Apache 2.0
