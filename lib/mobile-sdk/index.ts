/**
 * Qrevix Mobile SDK — unified API for PWA install + Capacitor native shell.
 *
 * @example
 * import { QrevixMobileSDK } from '@/lib/mobile-sdk';
 * const info = await QrevixMobileSDK.getInfo();
 * if (QrevixMobileSDK.canInstall()) await QrevixMobileSDK.install();
 */
export type {
  BeforeInstallPromptEvent,
  InstallPromptOutcome,
  MobileAppInfo,
  MobilePlatform,
} from './types';

export {
  canPromptInstall,
  getCapacitorPlatform,
  getMobileAppInfo,
  hapticLight,
  initNativeShell,
  isStandaloneDisplay,
  promptAppInstall,
  registerInstallPromptListener,
} from './client';

import {
  canPromptInstall,
  getMobileAppInfo,
  hapticLight,
  initNativeShell,
  promptAppInstall,
} from './client';

export const QrevixMobileSDK = {
  getInfo: getMobileAppInfo,
  canInstall: canPromptInstall,
  install: promptAppInstall,
  haptic: hapticLight,
  initNative: initNativeShell,
} as const;
