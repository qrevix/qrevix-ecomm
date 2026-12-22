import { PlayfulShell } from '@/components/storefront/playful/playful-shell';
import { SavedListDetailClient } from './saved-list-detail-client';

export const dynamic = 'force-dynamic';

export default function SavedListDetailPage({
  params,
}: {
  params: { id: string };
}) {
  return (
    <PlayfulShell>
      <SavedListDetailClient listId={params.id} />
    </PlayfulShell>
  );
}
