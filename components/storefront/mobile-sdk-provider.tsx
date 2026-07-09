'use client';

import { useEffect } from 'react';
import { registerInstallPromptListener, initNativeShell } from '@/lib/mobile-sdk';
import { PwaInstallBanner } from '@/components/storefront/pwa-install-banner';

export function MobileSdkProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    registerInstallPromptListener();
    void initNativeShell();
  }, []);

  return (
    <>
      {children}
      <PwaInstallBanner />
    </>
  );
}
