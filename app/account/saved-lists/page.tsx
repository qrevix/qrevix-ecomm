import { PlayfulShell } from '@/components/storefront/playful/playful-shell';
import { SavedListsClient } from './saved-lists-client';

export const dynamic = 'force-dynamic';

export default function SavedListsPage() {
  return (
    <PlayfulShell>
      <SavedListsClient />
    </PlayfulShell>
  );
}
