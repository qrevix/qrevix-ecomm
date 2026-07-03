'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { MobileBootSplash } from './mobile-splash-loader';

export type StoreCategory = {
  slug: string;
  name: string;
  imageUrl: string;
};

type StoreBootState = {
  ready: boolean;
  categories: StoreCategory[];
  announcements: string[];
};

const StoreBootContext = createContext<StoreBootState>({
  ready: true,
  categories: [],
  announcements: [],
});

export function useStoreBoot() {
  return useContext(StoreBootContext);
}

export function StoreBootProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoreBootState>({
    ready: false,
    categories: [],
    announcements: [],
  });

  useEffect(() => {
    const isDesktop = window.matchMedia('(min-width: 768px)').matches;
    if (isDesktop) {
      setState({ ready: true, categories: [], announcements: [] });
      return;
    }

    let cancelled = false;

    async function boot() {
      try {
        const [categoriesRes, announcementsRes] = await Promise.all([
          fetch('/api/categories', { cache: 'no-store' }),
          fetch('/api/announcements', { cache: 'no-store' }),
        ]);

        if (!categoriesRes.ok || !announcementsRes.ok) {
          throw new Error('Boot API failed');
        }

        const [categoriesData, announcementsData] = await Promise.all([
          categoriesRes.json(),
          announcementsRes.json(),
        ]);

        if (cancelled) return;

        const categories = Array.isArray(categoriesData)
          ? categoriesData.map(
              (c: { slug: string; name: string; imageUrl?: string }) => ({
                slug: c.slug,
                name: c.name,
                imageUrl: c.imageUrl || '',
              })
            )
          : [];

        const announcements = Array.isArray(announcementsData)
          ? announcementsData.filter((m): m is string => typeof m === 'string')
          : [];

        setState({ ready: true, categories, announcements });
      } catch {
        if (!cancelled) {
          setState({ ready: true, categories: [], announcements: [] });
        }
      }
    }

    boot();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(() => state, [state]);

  return (
    <StoreBootContext.Provider value={value}>
      {!state.ready && <MobileBootSplash />}
      <div className={state.ready ? '' : 'max-md:hidden'}>{children}</div>
    </StoreBootContext.Provider>
  );
}
