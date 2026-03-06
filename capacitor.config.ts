import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.tyreservice.app',
  appName: 'TyreService',
  webDir: 'dist/tyre-service-ui/browser',
  server: {
    // Allow cleartext HTTP for local development (disable in production)
    cleartext: true,
    // Allow local network access for API calls
    hostname: 'localhost'
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: '#ffffff',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: 'light',
      backgroundColor: '#1976d2'
    }
  }
};

export default config;
