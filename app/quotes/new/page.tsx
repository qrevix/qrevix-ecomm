import type { Metadata } from 'next';
import { PlayfulShell } from '@/components/storefront/playful/playful-shell';
import { QuoteRequestClient } from './quote-request-client';

export const metadata: Metadata = {
  title: 'Ask for a bulk price',
  description:
    'Tell us what you need and how much. We reply with our best bulk price within one working day.',
};

export default function RequestQuotePage() {
  return (
    <PlayfulShell>
      <QuoteRequestClient />
    </PlayfulShell>
  );
}
