import type { Configuration } from 'webpack';
import { merge } from 'webpack-merge';
import baseConfig from './.config/webpack/webpack.config';

const config = async (env: Record<string, string | boolean>): Promise<Configuration> => {
  const base = await baseConfig(env as any);
  const merged = merge(base, {});
  // Context is already set to SOURCE_DIR ('src'), so entry is relative to src/
  merged.entry = { module: './module.ts' };
  return merged;
};

export default config;
