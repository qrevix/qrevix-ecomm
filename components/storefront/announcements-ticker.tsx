'use client';

import { Megaphone } from 'lucide-react';

export function AnnouncementsTicker({ messages }: { messages: string[] }) {
  if (messages.length === 0) return null;

  const repeated = [...messages, ...messages];

  return (
    <div className="hidden w-full overflow-hidden border-b border-border/60 bg-primary/5 lg:block">
      <div className="relative flex h-7 items-center lg:h-8">
        <div className="absolute left-0 top-0 bottom-0 z-10 w-8 bg-gradient-to-r from-background to-transparent" />
        <div className="absolute right-0 top-0 bottom-0 z-10 w-8 bg-gradient-to-l from-background to-transparent" />
        <div className="flex animate-marquee whitespace-nowrap">
          {repeated.map((msg, i) => (
            <span
              key={i}
              className="mx-8 inline-flex items-center gap-1.5 text-xs font-medium"
            >
              <Megaphone className="h-3 w-3 shrink-0 text-primary" />
              {msg}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
