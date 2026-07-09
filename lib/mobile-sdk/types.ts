export type MobilePlatform = 'web' | 'pwa' | 'android' | 'ios';

export type InstallPromptOutcome = 'accepted' | 'dismissed' | 'unavailable';

export interface MobileAppInfo {
  platform: MobilePlatform;
  isStandalone: boolean;
  isNative: boolean;
  isOnline: boolean;
  appVersion: string;
}

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
