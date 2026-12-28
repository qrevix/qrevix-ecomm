'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { PageBody } from '@/components/storefront/playful/playful-shell';
import { PfButton, PfLinkButton } from '@/components/storefront/playful/ui';
import {
  ACCOUNT_DIALOG_CLASS,
  AccountBackLink,
  AccountBand,
  AccountEmpty,
  AccountLoading,
} from '@/components/storefront/playful/account-kit';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { SavedList } from '@/lib/types';

export function SavedListsClient() {
  const [lists, setLists] = useState<SavedList[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SavedList | null>(null);

  useEffect(() => {
    fetchLists();
  }, []);

  async function fetchLists() {
    setLoading(true);
    try {
      const res = await fetch('/api/saved-lists');
      if (!res.ok) throw new Error();
      const data = (await res.json()) as SavedList[];
      setLists(Array.isArray(data) ? data : []);
    } catch {
      toast.error('We could not load your lists. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function createList() {
    const name = newName.trim();
    if (!name) {
      toast.error('Give the list a name');
      return;
    }
    setCreating(true);
    try {
      const res = await fetch('/api/saved-lists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) throw new Error();
      const created = (await res.json()) as SavedList;
      setLists((prev) => [created, ...prev]);
      toast.success(`Made "${created.name}"`);
      setNewName('');
      setCreateOpen(false);
    } catch {
      toast.error('We could not make the list. Please try again.');
    } finally {
      setCreating(false);
    }
  }

  async function deleteList() {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/saved-lists/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error();
      setLists((prev) => prev.filter((l) => l.id !== deleteTarget.id));
      toast.success(`Deleted "${deleteTarget.name}"`);
      setDeleteTarget(null);
    } catch {
      toast.error('We could not delete the list. Please try again.');
    }
  }

  return (
    <>
      <AccountBand
        title="Saved lists."
        sub="Save what you buy often. Add it all to your bag in one tap."
        crumb={<AccountBackLink href="/profile">Back to your account</AccountBackLink>}
      />
      <PageBody>
        <div className="flex flex-col gap-8">
          <div>
            <PfButton tone="yellow" onClick={() => setCreateOpen(true)}>
              New list
            </PfButton>
          </div>

          {loading ? (
            <AccountLoading rows={2} label="Loading your lists" />
          ) : lists.length === 0 ? (
            <AccountEmpty title="No lists yet">
              <p className="m-0 text-[18px] font-semibold">
                Make your first list, like &ldquo;Monthly stock&rdquo;.
              </p>
              <PfButton onClick={() => setCreateOpen(true)}>Make a list</PfButton>
            </AccountEmpty>
          ) : (
            <ul className="m-0 grid list-none gap-7 p-0 pr-2 sm:grid-cols-2 xl:grid-cols-3">
              {lists.map((list) => {
                const items = list.items ?? [];
                const boxes = items.reduce((sum, it) => sum + (it.qty || 0), 0);
                const thumb = items.find((it) => it.image)?.image;
                return (
                  <li key={list.id} className="pf-card flex min-w-0 flex-col gap-4 p-5">
                    <Link
                      href={`/account/saved-lists/${list.id}`}
                      className="flex min-h-[72px] min-w-0 items-center gap-4 text-[#14110F] no-underline"
                    >
                      {thumb ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={thumb} alt="" width={72} height={72} className="pf-thumb h-[72px] w-[72px]" />
                      ) : (
                        <span aria-hidden="true" className="pf-thumb block h-[72px] w-[72px]" />
                      )}
                      <span className="flex min-w-0 flex-col gap-1">
                        <span className="pf-h break-words text-[22px]">{list.name}</span>
                        <span className="text-[17px] font-semibold tabular-nums">
                          {items.length} product{items.length === 1 ? '' : 's'}
                          {boxes > 0 ? `, ${boxes} in all` : ''}
                        </span>
                        <span className="text-[15px] font-semibold text-[#3D382F]">
                          Changed on {new Date(list.updatedAt).toLocaleDateString('en-IN')}
                        </span>
                      </span>
                    </Link>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                      <PfLinkButton href={`/account/saved-lists/${list.id}`} size="sm" arrow>
                        Open list
                      </PfLinkButton>
                      <button
                        type="button"
                        className="pf-link min-h-[44px] text-[18px]"
                        onClick={() => setDeleteTarget(list)}
                        aria-label={`Delete list ${list.name}`}
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </PageBody>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className={ACCOUNT_DIALOG_CLASS}>
          <DialogHeader>
            <DialogTitle className="pf-h text-left text-[26px]">Make a list</DialogTitle>
            <DialogDescription className="text-left text-[17px] font-semibold text-[#3D382F]">
              Give it a name you will remember, like &ldquo;Monthly stock&rdquo; or
              &ldquo;Festival order&rdquo;.
            </DialogDescription>
          </DialogHeader>
          <label className="pf-label" htmlFor="new-list-name">
            List name
            <input
              id="new-list-name"
              className="pf-in"
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Monthly stock"
              maxLength={60}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  createList();
                }
              }}
            />
          </label>
          <DialogFooter className="gap-3 sm:space-x-0">
            <PfButton tone="white" size="sm" onClick={() => setCreateOpen(false)} disabled={creating}>
              Cancel
            </PfButton>
            <PfButton size="sm" onClick={createList} disabled={creating || !newName.trim()}>
              {creating ? 'Making…' : 'Make list'}
            </PfButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className={ACCOUNT_DIALOG_CLASS}>
          <DialogHeader>
            <DialogTitle className="pf-h text-left text-[26px]">Delete list?</DialogTitle>
            <DialogDescription className="text-left text-[17px] font-semibold text-[#3D382F]">
              Delete &ldquo;{deleteTarget?.name}&rdquo;? You cannot get it back.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-3 sm:space-x-0">
            <PfButton tone="white" size="sm" onClick={() => setDeleteTarget(null)}>
              Cancel
            </PfButton>
            <PfButton
              size="sm"
              onClick={deleteList}
              style={{ background: '#B3261E', borderColor: '#14110F' }}
            >
              Delete
            </PfButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
