'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  canPromptInstall,
  getMobileAppInfo,
  promptAppInstall,
  type InstallPromptOutcome,
  type MobileAppInfo,
} from '@/lib/mobile-sdk';

export function useMobileSDK() {
  const [info, setInfo] = useState<MobileAppInfo | null>(null);
  const [installAvailable, setInstallAvailable] = useState(false);

  const refresh = useCallback(async () => {
    const next = await getMobileAppInfo();
    setInfo(next);
    setInstallAvailable(canPromptInstall());
    return next;
  }, []);

  useEffect(() => {
    void refresh();

    const onInstallAvailable = () => setInstallAvailable(true);
    const onInstalled = () => setInstallAvailable(false);

    window.addEventListener('qrevix:install-available', onInstallAvailable);
    window.addEventListener('qrevix:installed', onInstalled);
    return () => {
      window.removeEventListener('qrevix:install-available', onInstallAvailable);
      window.removeEventListener('qrevix:installed', onInstalled);
    };
  }, [refresh]);

  const install = useCallback(async (): Promise<InstallPromptOutcome> => {
    const outcome = await promptAppInstall();
    if (outcome === 'accepted') setInstallAvailable(false);
    return outcome;
  }, []);

  return {
    info,
    installAvailable,
    install,
    refresh,
    isPWA: info?.platform === 'pwa' || info?.isStandalone === true,
    isNative: info?.isNative === true,
  };
}
