import { Suspense } from 'react';
import { PickYourBox } from '@/components/storefront/pick-your-box';
import { PlayfulShell } from '@/components/storefront/playful/playful-shell';
import { PlayfulHomeTop } from '@/components/storefront/playful/playful-home-sections';
import { AudienceStage } from '@/components/storefront/playful/audience-stage';
import { ScrollFx } from '@/components/storefront/playful/scroll-fx';

export const revalidate = 60;

export default function HomePage() {
  return (
    <PlayfulShell>
      {/* Turns the scroll motion on before first paint. Without scripts the
          page stays fully visible. */}
      <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('fx-on')" }} />
      <ScrollFx />
      <PlayfulHomeTop />
      <AudienceStage />
      <Suspense fallback={null}>
        <PickYourBox />
      </Suspense>
    </PlayfulShell>
  );
}
