'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { PageBody } from '@/components/storefront/playful/playful-shell';
import {
  PfButton,
  PfLinkButton,
  PfStepper,
  pluralUnit,
} from '@/components/storefront/playful/ui';
import {
  AccountBackLink,
  AccountBand,
  AccountEmpty,
  AccountLoading,
} from '@/components/storefront/playful/account-kit';
import { useCart } from '@/lib/cart-context';
import type { SavedList } from '@/lib/types';

interface Props {
  listId: string;
}

export function SavedListDetailClient({ listId }: Props) {
  const router = useRouter();
  const { addItem } = useCart();
  const [list, setList] = useState<SavedList | null>(null);
  const [loading, setLoading] = useState(true);
  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState('');
  const [savingQty, setSavingQty] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/saved-lists/${listId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setList(data as SavedList);
        setNewName(data.name);
      })
      .catch(() => toast.error('We could not load this list. Please try again.'))
      .finally(() => setLoading(false));
  }, [listId]);

  async function rename() {
    if (!list) return;
    const name = newName.trim();
    if (!name || name === list.name) {
      setRenaming(false);
      setNewName(list.name);
      return;
    }
    try {
      const res = await fetch(`/api/saved-lists/${list.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) throw new Error();
      const updated = (await res.json()) as SavedList;
      setList(updated);
      setRenaming(false);
      toast.success('List renamed');
    } catch {
      toast.error('We could not rename the list. Please try again.');
    }
  }

  async function updateQty(productId: string, qty: number) {
    if (!list) return;
    setSavingQty(productId);
    try {
      const res = await fetch(
        `/api/saved-lists/${list.id}/items/${productId}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ qty }),
        }
      );
      if (!res.ok) throw new Error();
      const updated = (await res.json()) as SavedList;
      setList(updated);
    } catch {
      toast.error('We could not change the number. Please try again.');
    } finally {
      setSavingQty(null);
    }
  }

  async function removeItem(productId: string) {
    if (!list) return;
    try {
      const res = await fetch(
        `/api/saved-lists/${list.id}/items/${productId}`,
        { method: 'DELETE' }
      );
      if (!res.ok) throw new Error();
      const updated = (await res.json()) as SavedList;
      setList(updated);
      toast.success('Removed');
    } catch {
      toast.error('We could not remove it. Please try again.');
    }
  }

  function addAllToCart() {
    if (!list || list.items.length === 0) {
      toast.error('Nothing to add');
      return;
    }
    let added = 0;
    for (const item of list.items) {
      addItem({
        productId: item.productId,
        productName: item.productName,
        slug: item.slug,
        price: item.price,
        originalPrice: item.price,
        image: item.image,
        quantity: item.qty,
        unit: item.unit,
        moq: 1,
      });
      added += 1;
    }
    toast.success(`Added ${added} item${added === 1 ? '' : 's'} to your bag`);
    router.push('/cart');
  }

  const backLink = <AccountBackLink href="/account/saved-lists">All lists</AccountBackLink>;

  if (loading) {
    return (
      <>
        <AccountBand kicker="Saved list" title="Your list." crumb={backLink} />
        <PageBody>
          <div className="mx-auto max-w-[880px]">
            <AccountLoading rows={3} label="Loading your list" />
          </div>
        </PageBody>
      </>
    );
  }

  if (!list) {
    return (
      <>
        <AccountBand kicker="Saved list" title="List not found." crumb={backLink} />
        <PageBody>
          <div className="mx-auto max-w-[880px]">
            <AccountEmpty title="We could not find this list">
              <PfLinkButton href="/account/saved-lists" arrow>
                Back to lists
              </PfLinkButton>
            </AccountEmpty>
          </div>
        </PageBody>
      </>
    );
  }

  return (
    <>
      <AccountBand
        kicker="Saved list"
        title={list.name}
        sub={`${list.items.length} product${list.items.length === 1 ? '' : 's'} in this list.`}
        crumb={backLink}
      />
      <PageBody>
        <div className="mx-auto flex max-w-[880px] flex-col gap-8">
          {renaming ? (
            <div className="pf-card flex flex-col gap-4 p-5 md:p-7">
              <label className="pf-label" htmlFor="rename-list">
                List name
                <input
                  id="rename-list"
                  className="pf-in"
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  maxLength={60}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      rename();
                    } else if (e.key === 'Escape') {
                      setRenaming(false);
                      setNewName(list.name);
                    }
                  }}
                />
              </label>
              <div className="flex flex-wrap gap-3">
                <PfButton size="sm" onClick={rename}>
                  Save name
                </PfButton>
                <PfButton
                  tone="white"
                  size="sm"
                  onClick={() => {
                    setRenaming(false);
                    setNewName(list.name);
                  }}
                >
                  Cancel
                </PfButton>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              {list.items.length > 0 && (
                <PfButton onClick={addAllToCart} arrow className="max-sm:w-full">
                  Add all to bag
                </PfButton>
              )}
              <button
                type="button"
                className="pf-link min-h-[44px] text-[18px]"
                onClick={() => setRenaming(true)}
              >
                Rename list
              </button>
            </div>
          )}

          {list.items.length === 0 ? (
            <AccountEmpty title="This list is empty">
              <p className="m-0 text-[18px] font-semibold">
                Tap the save button on any product to put it here.
              </p>
              <PfLinkButton href="/products" tone="yellow" arrow>
                See products
              </PfLinkButton>
            </AccountEmpty>
          ) : (
            <ul className="pf-card m-0 flex list-none flex-col px-5 py-2 md:px-7">
              {list.items.map((item) => (
                <li
                  key={item.productId}
                  className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t-2 border-[#D8D2C2] py-5 first:border-t-0"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    className="flex min-w-0 flex-[1_1_240px] items-center gap-4 text-[#14110F] no-underline"
                  >
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.image} alt="" width={72} height={72} className="pf-thumb h-[72px] w-[72px]" />
                    ) : (
                      <span aria-hidden="true" className="pf-thumb block h-[72px] w-[72px]" />
                    )}
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className="break-words text-[20px] font-bold leading-6">{item.productName}</span>
                      <span className="text-[17px] font-semibold tabular-nums text-[#3D382F]">
                        ₹{item.price.toLocaleString('en-IN')} a {item.unit}
                      </span>
                    </span>
                  </Link>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <PfStepper
                      value={item.qty}
                      unit={item.unit}
                      onDecrease={() => updateQty(item.productId, Math.max(1, item.qty - 1))}
                      onIncrease={() => updateQty(item.productId, item.qty + 1)}
                      canDecrease={savingQty !== item.productId && item.qty > 1}
                      canIncrease={savingQty !== item.productId}
                    />
                    <span className="text-[17px] font-semibold">{pluralUnit(item.unit, item.qty)}</span>
                    <button
                      type="button"
                      className="pf-link min-h-[44px] text-[18px]"
                      onClick={() => removeItem(item.productId)}
                      aria-label={`Remove ${item.productName}`}
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </PageBody>
    </>
  );
}
