import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.aethernia.rpg',
  appName: 'Aethernia v1.2',
  webDir: 'dist',
  plugins: {
    StatusBar: {
      overlaysWebView: false,
      style: 'DARK',
      backgroundColor: '#090D16',
    },
    SplashScreen: {
      backgroundColor: '#0B0F1A',
      androidScaleType: 'CENTER_CROP',
      launchShowDuration: 1200,
      launchAutoHide: true,
      showSpinner: false,
    },
  },
};

export default config;
