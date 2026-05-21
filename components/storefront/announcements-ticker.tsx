'use client';

import { useEffect, useState } from 'react';
import { Megaphone } from 'lucide-react';

export function AnnouncementsTicker({ messages }: { messages: string[] }) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (messages.length <= 1) return;
    const t = setInterval(() => {
      setIdx((i) => (i + 1) % messages.length);
    }, 5000);
    return () => clearInterval(t);
  }, [messages.length]);

  if (messages.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="flex items-center gap-2 text-xs text-foreground/80"
    >
      <Megaphone className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
      <span className="animate-in fade-in slide-in-from-top-1 duration-500">
        {messages[idx]}
      </span>
    </div>
  );
}
