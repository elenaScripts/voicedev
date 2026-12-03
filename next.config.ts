import type { NextConfig } from 'next';
import path from 'node:path';
const config: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  distDir: process.env.VOICEDEV_MOCK_SDK === '1' ? '.next-test' : '.next',
  webpack: (webpackConfig, {dev}) => {
    if (dev && process.env.VOICEDEV_MOCK_SDK === '1') {
      webpackConfig.resolve.alias['@elevenlabs/react'] = path.resolve(process.cwd(), 'tests/mocks/elevenlabs.tsx');
    }
    return webpackConfig;
  },
};
export default config;
