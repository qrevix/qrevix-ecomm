export const PINCODE_COOKIE = 'hb_pincode';
export const DEFAULT_PINCODE = '500032';
export const SAVED_ADDRESSES_KEY = 'hb_saved_addresses';
export const SELECTED_ADDRESS_KEY = 'hb_selected_address';

export type SavedAddress = {
  id: string;
  label: string;
  address: string;
  pincode: string;
  city?: string;
  state?: string;
};

export function isValidPincode(pin: string): boolean {
  return /^[1-9][0-9]{5}$/.test(pin);
}

export function pincodeRegion(pin: string): string {
  if (!isValidPincode(pin)) return 'India';
  const prefix = pin.slice(0, 3);
  const map: Record<string, string> = {
    '500': 'Hyderabad',
    '501': 'Hyderabad',
    '502': 'Hyderabad',
    '560': 'Bengaluru',
    '600': 'Chennai',
    '400': 'Mumbai',
    '110': 'Delhi NCR',
    '700': 'Kolkata',
    '380': 'Ahmedabad',
    '411': 'Pune',
  };
  return map[prefix] ?? 'India';
}

export function pincodeState(pin: string): string {
  if (!isValidPincode(pin)) return '';
  const prefix = pin.slice(0, 3);
  const map: Record<string, string> = {
    '500': 'Telangana',
    '501': 'Telangana',
    '502': 'Telangana',
    '560': 'Karnataka',
    '600': 'Tamil Nadu',
    '400': 'Maharashtra',
    '110': 'Delhi',
    '700': 'West Bengal',
    '380': 'Gujarat',
    '411': 'Maharashtra',
  };
  return map[prefix] ?? '';
}

export function getSavedAddressesClient(): SavedAddress[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(SAVED_ADDRESSES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getClientPincode(): string {
  if (typeof document === 'undefined') return DEFAULT_PINCODE;
  const escaped = PINCODE_COOKIE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  const value = match ? decodeURIComponent(match[1]) : '';
  return isValidPincode(value) ? value : DEFAULT_PINCODE;
}

export function getSelectedDeliveryAddress(): SavedAddress | null {
  if (typeof window === 'undefined') return null;
  const id = localStorage.getItem(SELECTED_ADDRESS_KEY);
  if (!id) return null;
  return getSavedAddressesClient().find((a) => a.id === id) ?? null;
}

export type DeliveryEta = {
  label: string;
  hours: number;
  isSameDay: boolean;
};

export function etaFor(
  pincode: string,
  leadTimeHours?: number,
  deliveryEtaHours?: number
): DeliveryEta {
  const lead = leadTimeHours ?? 0;
  const base = deliveryEtaHours ?? 24;
  const hours = lead + base;

  let label: string;
  if (lead >= 24) {
    const days = Math.ceil(lead / 24);
    label = `Pre-order · ships in ${days} day${days > 1 ? 's' : ''}`;
  } else if (hours <= 12) {
    label = 'Same day · by 8 PM';
  } else if (hours <= 24) {
    label = 'Tomorrow by 8 AM';
  } else if (hours <= 48) {
    label = 'In 2 days';
  } else {
    const days = Math.ceil(hours / 24);
    label = `Ships in ${days} days`;
  }

  return {
    label,
    hours,
    isSameDay: hours <= 12 && lead < 24,
  };
}

/** Short badge label for Zepto-style delivery ETA in the mobile header. */
export function shortEtaLabel(
  pincode: string,
  leadTimeHours?: number,
  deliveryEtaHours?: number
): string {
  const eta = etaFor(pincode, leadTimeHours, deliveryEtaHours);
  if (eta.isSameDay) return 'Same day';
  if (eta.hours <= 24) return 'Tomorrow';
  if (eta.hours <= 48) return '2 days';
  const days = Math.ceil(eta.hours / 24);
  return `${days} days`;
}

// Server-only: dynamic import to avoid pulling next/headers into client bundles
export async function getPincode(): Promise<string> {
  try {
    const { cookies } = await import('next/headers');
    const v = cookies().get(PINCODE_COOKIE)?.value;
    if (v && isValidPincode(v)) return v;
  } catch {
    // not in server context
  }
  return DEFAULT_PINCODE;
}
