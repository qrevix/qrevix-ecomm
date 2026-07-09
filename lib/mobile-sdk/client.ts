'use client';

import type {
  BeforeInstallPromptEvent,
  InstallPromptOutcome,
  MobileAppInfo,
  MobilePlatform,
} from './types';

const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? '1.1.4';

let deferredInstallPrompt: BeforeInstallPromptEvent | null = null;

/** Capture Chrome/Edge "Add to Home Screen" prompt for later use. */
export function registerInstallPromptListener(): void {
  if (typeof window === 'undefined') return;

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event as BeforeInstallPromptEvent;
    window.dispatchEvent(new CustomEvent('qrevix:install-available'));
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    window.dispatchEvent(new CustomEvent('qrevix:installed'));
  });
}

export function isStandaloneDisplay(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export async function getCapacitorPlatform(): Promise<MobilePlatform> {
  try {
    const { Capacitor } = await import('@capacitor/core');
    const native = Capacitor.getPlatform();
    if (native === 'android') return 'android';
    if (native === 'ios') return 'ios';
  } catch {
    // Web build without Capacitor shell.
  }

  if (isStandaloneDisplay()) return 'pwa';
  return 'web';
}

export async function getMobileAppInfo(): Promise<MobileAppInfo> {
  const platform = await getCapacitorPlatform();
  let isOnline = true;

  try {
    const { Capacitor } = await import('@capacitor/core');
    if (Capacitor.isNativePlatform()) {
      const { Network } = await import('@capacitor/network');
      const status = await Network.getStatus();
      isOnline = status.connected;
    } else {
      isOnline = navigator.onLine;
    }
  } catch {
    isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  }

  return {
    platform,
    isStandalone: isStandaloneDisplay(),
    isNative: platform === 'android' || platform === 'ios',
    isOnline,
    appVersion: APP_VERSION,
  };
}

export function canPromptInstall(): boolean {
  return deferredInstallPrompt !== null;
}

export async function promptAppInstall(): Promise<InstallPromptOutcome> {
  if (!deferredInstallPrompt) return 'unavailable';

  await deferredInstallPrompt.prompt();
  const { outcome } = await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  return outcome;
}

/** Configure status bar, splash, and Android back button in Capacitor shell. */
export async function initNativeShell(): Promise<void> {
  try {
    const { Capacitor } = await import('@capacitor/core');
    if (!Capacitor.isNativePlatform()) return;

    const { StatusBar, Style } = await import('@capacitor/status-bar');
    const { SplashScreen } = await import('@capacitor/splash-screen');
    const { App } = await import('@capacitor/app');

    await StatusBar.setStyle({ style: Style.Light });
    await StatusBar.setBackgroundColor({ color: '#16A34A' });
    await SplashScreen.hide();

    await App.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack) {
        window.history.back();
      } else {
        void App.exitApp();
      }
    });
  } catch {
    // Browser-only session.
  }
}

export async function hapticLight(): Promise<void> {
  try {
    const { Capacitor } = await import('@capacitor/core');
    if (!Capacitor.isNativePlatform()) return;

    const { Haptics, ImpactStyle } = await import('@capacitor/haptics');
    await Haptics.impact({ style: ImpactStyle.Light });
  } catch {
    // Optional feedback on native only.
  }
}
