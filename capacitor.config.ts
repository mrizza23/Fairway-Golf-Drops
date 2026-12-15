import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.fairwaydrops.app',
  appName: 'Fairway Drops',
  webDir: 'dist',
  backgroundColor: '#0A0F0C',
  ios: {
    contentInset: 'always',
  },
};

export default config;
