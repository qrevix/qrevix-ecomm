'use client';

import { useEffect, useState, useTransition } from 'react';
import { toast } from 'sonner';
import { PageBody } from '@/components/storefront/playful/playful-shell';
import { PfButton, PfChip, PfStepCard } from '@/components/storefront/playful/ui';
import {
  AccountBackLink,
  AccountBand,
  AccountEmpty,
  AccountLoading,
} from '@/components/storefront/playful/account-kit';
import { isValidGstin, stateNameFromCode, gstinStateCode } from '@/lib/gst';
import type { BusinessProfile } from '@/lib/types';

type GstinDraft = { gstin: string; label: string; isDefault: boolean };

export function BusinessDetailsClient() {
  const [businessName, setBusinessName] = useState('');
  const [gstins, setGstins] = useState<GstinDraft[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pending, startTransition] = useTransition();
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/business-profile')
      .then((r) => r.json())
      .then((data: BusinessProfile | { error?: string }) => {
        if (!active) return;
        if ('error' in data && data.error) {
          toast.error(data.error);
          return;
        }
        const profile = data as BusinessProfile;
        setBusinessName(profile.businessName ?? '');
        setGstins(profile.gstins ?? []);
      })
      .catch(() => toast.error('We could not load your details. Please try again.'))
      .finally(() => active && setIsLoading(false));
    return () => {
      active = false;
    };
  }, []);

  function patchGstin(idx: number, patch: Partial<GstinDraft>) {
    setGstins((prev) =>
      prev.map((g, i) => (i === idx ? { ...g, ...patch } : g))
    );
    setDirty(true);
  }

  function addEmptyGstin() {
    setGstins((prev) => [
      ...prev,
      { gstin: '', label: '', isDefault: prev.length === 0 },
    ]);
    setDirty(true);
  }

  function removeGstin(idx: number) {
    setGstins((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      // Ensure exactly one default remains if any rows left.
      if (next.length > 0 && !next.some((g) => g.isDefault)) {
        next[0] = { ...next[0], isDefault: true };
      }
      return next;
    });
    setDirty(true);
  }

  function setDefault(idx: number) {
    setGstins((prev) =>
      prev.map((g, i) => ({ ...g, isDefault: i === idx }))
    );
    setDirty(true);
  }

  async function save() {
    // Inline validation
    const cleaned = gstins.map((g) => ({
      ...g,
      gstin: g.gstin.trim().toUpperCase(),
      label: g.label.trim(),
    }));
    const invalid = cleaned.find((g) => g.gstin && !isValidGstin(g.gstin));
    if (invalid) {
      toast.error(`"${invalid.gstin}" is not a valid GST number`);
      return;
    }
    const seen = new Set<string>();
    for (const g of cleaned) {
      if (!g.gstin) continue;
      if (seen.has(g.gstin)) {
        toast.error(`You added ${g.gstin} twice`);
        return;
      }
      seen.add(g.gstin);
    }
    const stripped = cleaned.filter((g) => g.gstin);
    startTransition(async () => {
      try {
        const res = await fetch('/api/business-profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            businessName: businessName.trim(),
            gstins: stripped,
          }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error ?? 'Save failed');
        }
        const data = (await res.json()) as BusinessProfile;
        setBusinessName(data.businessName ?? '');
        setGstins(data.gstins ?? []);
        setDirty(false);
        toast.success('Saved');
      } catch (err: any) {
        toast.error(err.message ?? 'Save failed');
      }
    });
  }

  return (
    <>
      <AccountBand
        title="GST numbers."
        sub="Save your business name and GST numbers. We put them on your GST bills."
        crumb={<AccountBackLink href="/profile">Back to your account</AccountBackLink>}
      />
      <PageBody>
        <div className="mx-auto flex max-w-[880px] flex-col gap-8">
          {isLoading ? (
            <AccountLoading rows={2} label="Loading your details" />
          ) : (
            <>
              <PfStepCard step={1} title="Business name">
                <label className="pf-label" htmlFor="businessName">
                  Business name
                  <input
                    id="businessName"
                    className="pf-in"
                    value={businessName}
                    onChange={(e) => {
                      setBusinessName(e.target.value);
                      setDirty(true);
                    }}
                    placeholder="Your shop or company name"
                    aria-describedby="businessName-hint"
                  />
                </label>
                <p id="businessName-hint" className="m-0 text-[17px] font-semibold text-[#3D382F]">
                  We print this name on every bill.
                </p>
              </PfStepCard>

              <PfStepCard step={2} title="GST numbers">
                <p className="m-0 text-[18px] font-semibold leading-7">
                  Add one GST number for each state. Pick the one to use on bills. We fill that one
                  in for you when you pay.
                </p>

                {gstins.length === 0 ? (
                  <AccountEmpty title="No GST numbers yet">
                    <p className="m-0 text-[18px] font-semibold">Add one to get GST bills.</p>
                  </AccountEmpty>
                ) : (
                  <ul className="m-0 flex list-none flex-col p-0">
                    {gstins.map((g, i) => {
                      const upper = g.gstin.trim().toUpperCase();
                      const valid = !upper || isValidGstin(upper);
                      const stateName = stateNameFromCode(gstinStateCode(upper));
                      return (
                        <li
                          key={i}
                          className="flex flex-col gap-4 border-t-2 border-[#D8D2C2] py-5 first:border-t-[3px] first:border-[#14110F]"
                        >
                          <div className="grid gap-4 sm:grid-cols-2">
                            <label className="pf-label" htmlFor={`gstin-${i}`}>
                              GST number
                              <input
                                id={`gstin-${i}`}
                                className="pf-in uppercase tabular-nums"
                                style={{ fontFamily: 'var(--font-dm-mono), monospace' }}
                                value={g.gstin}
                                onChange={(e) =>
                                  patchGstin(i, { gstin: e.target.value.toUpperCase() })
                                }
                                placeholder="36ABCDE1234F1Z5"
                                maxLength={15}
                                autoCapitalize="characters"
                                autoComplete="off"
                                spellCheck={false}
                                aria-invalid={!valid}
                                aria-describedby={upper ? `gstin-${i}-status` : undefined}
                              />
                              {upper && (
                                <span
                                  id={`gstin-${i}-status`}
                                  role="status"
                                  className={valid ? 'text-[16px] font-bold text-[#1F6B0A]' : 'pf-error'}
                                >
                                  {valid
                                    ? `Looks right${stateName ? `, ${stateName}` : ''}`
                                    : 'Please check this number. It should be 15 letters and digits.'}
                                </span>
                              )}
                            </label>
                            <label className="pf-label" htmlFor={`gstin-label-${i}`}>
                              Name for it
                              <input
                                id={`gstin-label-${i}`}
                                className="pf-in"
                                value={g.label}
                                onChange={(e) => patchGstin(i, { label: e.target.value })}
                                placeholder="Shop, office, and so on"
                              />
                            </label>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                            {g.isDefault ? (
                              <PfChip bg="#C9F0B8">Used on bills</PfChip>
                            ) : (
                              <button
                                type="button"
                                className="pf-link min-h-[44px] text-[18px]"
                                onClick={() => setDefault(i)}
                                aria-label={`Use ${upper || 'this GST number'} on bills`}
                              >
                                Use on bills
                              </button>
                            )}
                            <button
                              type="button"
                              className="pf-link ml-auto min-h-[44px] text-[18px]"
                              onClick={() => removeGstin(i)}
                              aria-label={`Remove ${upper || 'this GST number'}`}
                            >
                              Remove
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}

                <div>
                  <PfButton tone="yellow" size="sm" onClick={addEmptyGstin}>
                    Add GST number
                  </PfButton>
                </div>
              </PfStepCard>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <PfButton onClick={save} disabled={!dirty || pending} className="max-sm:w-full">
                  {pending ? 'Saving…' : 'Save'}
                </PfButton>
                <p className="m-0 text-[17px] font-semibold text-[#3D382F]" aria-live="polite">
                  {dirty ? 'You have changes that are not saved yet.' : ''}
                </p>
              </div>
            </>
          )}
        </div>
      </PageBody>
    </>
  );
}
