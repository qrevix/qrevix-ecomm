'use client';

import { Megaphone } from 'lucide-react';

export function AnnouncementsTicker({ messages }: { messages: string[] }) {
  if (messages.length === 0) return null;

  const repeated = [...messages, ...messages];

  return (
    <div className="w-full overflow-hidden bg-primary/5 border-b border-border/60">
      <div className="relative flex items-center h-8">
        <div className="animate-marquee whitespace-nowrap flex">
          {repeated.map((msg, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1.5 mx-8 text-xs font-medium text-foreground/80"
            >
              <Megaphone className="h-3 w-3 text-primary shrink-0" />
              {msg}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
