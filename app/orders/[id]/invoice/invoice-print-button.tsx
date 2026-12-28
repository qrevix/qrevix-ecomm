'use client';

import { PfButton } from '@/components/storefront/playful/ui';

export function InvoicePrintButton() {
  return (
    <PfButton size="sm" onClick={() => window.print()}>
      Print or save
    </PfButton>
  );
}
