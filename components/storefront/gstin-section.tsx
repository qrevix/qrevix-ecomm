'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PfStepCard } from '@/components/storefront/playful/ui';
import { isValidGstin, stateNameFromCode, gstinStateCode } from '@/lib/gst';
import type { BusinessProfile } from '@/lib/types';

export interface GstinSectionValue {
  enabled: boolean;
  gstin: string;
  businessName: string;
  saveToProfile: boolean;
}

interface Props {
  value: GstinSectionValue;
  onChange: (next: GstinSectionValue) => void;
  defaultBusinessName?: string;
  /** Number shown in the round badge next to the heading. */
  step?: number;
}

export function GstinSection({ value, onChange, defaultBusinessName, step }: Props) {
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [showCustom, setShowCustom] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/business-profile')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data || data.error) return;
        setProfile(data as BusinessProfile);
        // Pre-fill with default GSTIN + business name when first loading.
        if (data.businessName && !value.businessName) {
          onChange({ ...value, businessName: data.businessName });
        }
        if (Array.isArray(data.gstins) && data.gstins.length > 0) {
          const def = data.gstins.find((g: any) => g.isDefault) ?? data.gstins[0];
          if (def && !value.gstin) {
            onChange({ ...value, gstin: def.gstin });
          }
        }
      })
      .catch(() => {
        // signed-out users get 401; harmless.
      })
      .finally(() => active && setLoadingProfile(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const upper = value.gstin.trim().toUpperCase();
  const valid = !upper || isValidGstin(upper);
  const stateName = stateNameFromCode(gstinStateCode(upper));
  const savedGstins = profile?.gstins ?? [];
  const savedHasCurrent = savedGstins.some((g) => g.gstin === value.gstin);

  return (
    <PfStepCard step={step} title="GST bill">
      <div className="flex flex-col gap-1.5">
        <button
          type="button"
          role="switch"
          aria-checked={value.enabled}
          aria-describedby="gst-bill-help"
          onClick={() => onChange({ ...value, enabled: !value.enabled })}
          className="flex min-h-[48px] cursor-pointer items-center gap-3.5 self-start border-0 bg-transparent p-0 text-left text-[20px] font-bold text-[#14110F] [font-family:inherit]"
        >
          <span
            aria-hidden="true"
            className="relative box-border h-9 w-16 flex-none rounded-full border-[3px] border-[#14110F] transition-colors"
            style={{ background: value.enabled ? '#58C232' : '#FFFFFF' }}
          >
            <span
              className="absolute top-[3px] h-6 w-6 rounded-full bg-[#14110F] transition-[left] duration-150 motion-reduce:transition-none"
              style={{ left: value.enabled ? 31 : 3 }}
            />
          </span>
          I want a GST bill
        </button>
        <p id="gst-bill-help" className="m-0 text-[17px] font-semibold leading-6">
          For shops and businesses. Your bill will show the GST split and item
          codes. You can skip this if you do not need it.
        </p>
      </div>

      {value.enabled && (
        <>
          <div className="flex flex-wrap gap-x-5 gap-y-[18px]">
            {savedGstins.length > 0 && !showCustom ? (
              <div className="pf-label flex-[1_1_260px]">
                <label htmlFor="saved-gstin">Your saved GST numbers</label>
                <select
                  id="saved-gstin"
                  className="pf-in"
                  value={savedHasCurrent ? value.gstin : ''}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (v === '__custom__') {
                      setShowCustom(true);
                      onChange({ ...value, gstin: '' });
                    } else {
                      onChange({ ...value, gstin: v });
                    }
                  }}
                >
                  <option value="" disabled>
                    Choose a GST number
                  </option>
                  {savedGstins.map((g) => (
                    <option key={g.gstin} value={g.gstin}>
                      {g.gstin}
                      {g.label ? ` (${g.label})` : ''}
                    </option>
                  ))}
                  <option value="__custom__">+ Use a different GST number</option>
                </select>
                {upper && stateName && (
                  <span className="text-[16px] font-bold text-[#1F6B0A]">
                    Registered in {stateName}
                  </span>
                )}
              </div>
            ) : (
              <div className="pf-label flex-[1_1_260px]">
                <label htmlFor="gstin-input">GST number</label>
                <input
                  id="gstin-input"
                  type="text"
                  value={value.gstin}
                  onChange={(e) =>
                    onChange({ ...value, gstin: e.target.value.toUpperCase() })
                  }
                  placeholder="36ABCDE1234F1Z5"
                  maxLength={15}
                  autoCapitalize="characters"
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={!valid}
                  aria-describedby="gstin-hint"
                  className="pf-in uppercase tabular-nums"
                />
                <span id="gstin-hint" aria-live="polite">
                  {upper ? (
                    valid ? (
                      <span className="text-[16px] font-bold text-[#1F6B0A]">
                        Looks right{stateName ? `. Registered in ${stateName}` : ''}
                      </span>
                    ) : (
                      <span className="pf-error">
                        This does not look like a GST number. We will ask you to
                        check it before you order.
                      </span>
                    )
                  ) : (
                    <span className="text-[16px] font-semibold">
                      15 letters and numbers. Example: 36ABCDE1234F1Z5
                    </span>
                  )}
                </span>
                {savedGstins.length > 0 && (
                  <button
                    type="button"
                    className="pf-link min-h-[44px] self-start text-[17px]"
                    onClick={() => setShowCustom(false)}
                  >
                    Use a saved GST number
                  </button>
                )}
              </div>
            )}

            <div className="pf-label flex-[1_1_260px]">
              <label htmlFor="invoice-business-name">Business name on the bill</label>
              <input
                id="invoice-business-name"
                type="text"
                value={value.businessName}
                onChange={(e) =>
                  onChange({ ...value, businessName: e.target.value })
                }
                placeholder={defaultBusinessName || 'Sharma Kirana Stores'}
                autoComplete="organization"
                className="pf-in"
              />
              {loadingProfile && (
                <span className="text-[16px] font-semibold" role="status">
                  Loading your saved details…
                </span>
              )}
            </div>
          </div>

          <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-[18px] font-semibold">
            <input
              type="checkbox"
              checked={value.saveToProfile}
              onChange={(e) =>
                onChange({ ...value, saveToProfile: e.target.checked })
              }
              className="h-6 w-6 flex-none cursor-pointer accent-[#14110F]"
            />
            Save this GST number for my next orders
          </label>

          <p className="m-0 text-[16px] font-semibold leading-[22px]">
            You can change your saved GST numbers any time in{' '}
            <Link href="/account/business-details" className="pf-link">
              Business details
            </Link>
            .
          </p>
        </>
      )}
    </PfStepCard>
  );
}
