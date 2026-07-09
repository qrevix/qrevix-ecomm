import Link from 'next/link';
import { WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'You are offline',
};

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center">
      <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
        <WifiOff className="h-8 w-8" />
      </span>
      <h1 className="font-display text-2xl font-bold">You&apos;re offline</h1>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        Check your internet connection. Cached pages may still work when you reconnect.
      </p>
      <Button asChild className="mt-6 rounded-xl">
        <Link href="/">Try again</Link>
      </Button>
    </div>
  );
}
