import type { Metadata } from 'next';
import { Navbar } from '@/components/storefront/navbar';
import { Footer } from '@/components/storefront/footer';
import { QuoteRequestClient } from './quote-request-client';

export const metadata: Metadata = {
  title: 'Ask for a bulk price',
  description:
    'Tell us what you need and how much. We reply with our best bulk price within one working day.',
};

export default function RequestQuotePage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <QuoteRequestClient />
      <div className="hidden md:block">
        <Footer />
      </div>
    </div>
  );
}
