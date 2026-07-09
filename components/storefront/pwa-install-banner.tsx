'use client';

import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMobileSDK } from '@/hooks/use-mobile-sdk';

const DISMISS_KEY = 'qrevix-pwa-install-dismissed';

export function PwaInstallBanner() {
  const { installAvailable, install, isNative, isPWA } = useMobileSDK();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isNative || isPWA) return;
    if (localStorage.getItem(DISMISS_KEY) === '1') return;
    setVisible(installAvailable);
  }, [installAvailable, isNative, isPWA]);

  if (!visible) return null;

  const handleInstall = async () => {
    const outcome = await install();
    if (outcome !== 'unavailable') setVisible(false);
  };

  const handleDismiss = () => {
    localStorage.setItem(DISMISS_KEY, '1');
    setVisible(false);
  };

  return (
    <div className="fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-[90] px-3 md:hidden">
      <div className="mx-auto flex max-w-lg items-center gap-3 rounded-2xl border border-primary/20 bg-white p-3 shadow-lg ring-1 ring-black/5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Download className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">Install Qrevix app</p>
          <p className="text-xs text-muted-foreground">Faster checkout &amp; home-screen access</p>
        </div>
        <Button size="sm" className="h-8 shrink-0 rounded-lg px-3 text-xs" onClick={handleInstall}>
          Install
        </Button>
        <button
          type="button"
          onClick={handleDismiss}
          className="shrink-0 rounded-full p-1 text-muted-foreground hover:bg-muted"
          aria-label="Dismiss install prompt"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
