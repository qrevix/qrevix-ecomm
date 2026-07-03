'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  MapPin,
  Check,
  AlertCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  Navigation,
  Plus,
  Building2,
  Home,
  MessageCircle,
  MoreHorizontal,
} from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  isValidPincode,
  PINCODE_COOKIE,
  pincodeRegion,
  pincodeState,
  getSavedAddressesClient,
  SAVED_ADDRESSES_KEY,
  SELECTED_ADDRESS_KEY,
  type SavedAddress,
} from '@/lib/pincode';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

type Variant = 'inline' | 'compact' | 'zepto' | 'zepto-nav';
type SheetView = 'main' | 'add';

function loadSavedAddresses(): SavedAddress[] {
  return getSavedAddressesClient();
}

function persistSavedAddresses(addresses: SavedAddress[]) {
  localStorage.setItem(SAVED_ADDRESSES_KEY, JSON.stringify(addresses));
}

function applyPincode(pin: string) {
  document.cookie = `${PINCODE_COOKIE}=${pin}; path=/; max-age=31536000; samesite=lax`;
}

function truncate(text: string, max = 52): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

function addressIcon(label: string) {
  const key = label.toLowerCase();
  if (key.includes('work') || key.includes('office')) {
    return Building2;
  }
  return Home;
}

export function PincodePopover({
  initialPincode,
  variant = 'inline',
  className,
}: {
  initialPincode: string;
  variant?: Variant;
  className?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<SheetView>('main');
  const [value, setValue] = useState(initialPincode);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [locating, setLocating] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [addForm, setAddForm] = useState({
    label: 'Home',
    address: '',
    pincode: initialPincode,
  });

  const region = pincodeRegion(initialPincode);

  useEffect(() => {
    setSavedAddresses(loadSavedAddresses());
    setSelectedId(localStorage.getItem(SELECTED_ADDRESS_KEY));
  }, []);

  useEffect(() => {
    if (!open) {
      setView('main');
      setSearch('');
      setError(null);
    }
  }, [open]);

  const selectedAddress = savedAddresses.find((a) => a.id === selectedId);

  const filteredAddresses = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return savedAddresses;
    return savedAddresses.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.address.toLowerCase().includes(q) ||
        a.pincode.includes(q)
    );
  }, [savedAddresses, search]);

  const searchPincode = search.trim().replace(/\s/g, '');
  const searchIsPincode = isValidPincode(searchPincode);

  function refreshLocation(pin: string, addressId?: string | null) {
    applyPincode(pin);
    if (addressId) {
      localStorage.setItem(SELECTED_ADDRESS_KEY, addressId);
      setSelectedId(addressId);
    } else {
      localStorage.removeItem(SELECTED_ADDRESS_KEY);
      setSelectedId(null);
    }
    startTransition(() => {
      router.refresh();
      setOpen(false);
    });
  }

  function submitPincode(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = value.trim();
    if (!isValidPincode(trimmed)) {
      setError('Enter a valid 6-digit pincode');
      return;
    }
    setError(null);
    refreshLocation(trimmed, null);
  }

  function selectAddress(addr: SavedAddress) {
    refreshLocation(addr.pincode, addr.id);
  }

  function saveNewAddress(e: React.FormEvent) {
    e.preventDefault();
    const pin = addForm.pincode.trim();
    const address = addForm.address.trim();
    const label = addForm.label.trim() || 'Home';

    if (!address || address.length < 5) {
      setError('Enter a complete delivery address');
      return;
    }
    if (!isValidPincode(pin)) {
      setError('Enter a valid 6-digit pincode');
      return;
    }

    const entry: SavedAddress = {
      id: crypto.randomUUID(),
      label,
      address,
      pincode: pin,
      city: pincodeRegion(pin),
      state: pincodeState(pin),
    };
    const next = [entry, ...savedAddresses];
    setSavedAddresses(next);
    persistSavedAddresses(next);
    setError(null);
    toast.success('Address saved');
    refreshLocation(pin, entry.id);
  }

  function handleCurrentLocation() {
    if (!navigator.geolocation) {
      toast.error('Location is not supported on this device');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `/api/geocode/reverse?lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();
          const pin = String(data?.pincode || '').replace(/\s/g, '');
          const line = String(data?.address || '').trim();

          setView('add');
          setAddForm((f) => ({
            ...f,
            address: line || f.address,
            pincode: isValidPincode(pin) ? pin : f.pincode,
          }));

          if (isValidPincode(pin)) {
            toast.success('Location detected — confirm your address');
          } else {
            toast.message('Location detected — add your pincode');
          }
        } catch {
          setView('add');
          toast.message('Add your address and pincode');
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        toast.error('Could not access your location');
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  }

  function requestFromFriend() {
    const text = encodeURIComponent(
      'Hi! Please share your delivery address for my Qrevix order.'
    );
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  }

  const trigger =
    variant === 'zepto-nav' ? (
      <button
        type="button"
        aria-label="Select delivery location"
        className={cn(
          'inline-flex items-center gap-1.5 rounded-lg px-1 py-1 text-left transition-colors hover:bg-secondary/50',
          className
        )}
      >
        <MapPin className="h-4 w-4 shrink-0 text-primary" />
        <span className="text-sm font-semibold text-foreground">Select Location</span>
        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
      </button>
    ) : variant === 'zepto' ? (
      <button
        type="button"
        aria-label={
          selectedAddress
            ? `Deliver to ${selectedAddress.label}, ${selectedAddress.pincode}`
            : `Deliver to ${region}, ${initialPincode}`
        }
        className={cn(
          'flex min-w-0 flex-1 items-center gap-2 rounded-lg py-0.5 text-left transition-colors hover:bg-secondary/40',
          className
        )}
      >
        <MapPin className="h-4 w-4 shrink-0 text-primary" />
        <div className="min-w-0 flex-1">
          {selectedAddress ? (
            <>
              <p className="truncate text-sm font-bold leading-tight text-foreground">
                {selectedAddress.label} · {pincodeRegion(selectedAddress.pincode)}
              </p>
              <p className="truncate text-[11px] font-medium text-muted-foreground">
                {truncate(selectedAddress.address, 44)}
              </p>
            </>
          ) : (
            <>
              <p className="truncate text-sm font-bold leading-tight text-foreground">
                {region}
              </p>
              <p className="truncate text-[11px] font-medium text-muted-foreground">
                {initialPincode} · Tap to change
              </p>
            </>
          )}
        </div>
        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
      </button>
    ) : variant === 'compact' ? (
      <button
        type="button"
        aria-label={`Deliver to ${initialPincode}`}
        className={cn(
          'inline-flex h-8 items-center gap-1 rounded-md border border-border bg-background px-2 text-[11px] font-medium text-foreground/80 transition-colors hover:border-primary/40 hover:text-primary',
          className
        )}
      >
        <MapPin className="h-3.5 w-3.5" />
        <span className="font-semibold tabular-nums">{initialPincode}</span>
      </button>
    ) : (
      <button
        type="button"
        className={cn(
          'inline-flex items-center gap-1.5 text-xs font-medium text-foreground/80 transition-colors hover:text-primary',
          className
        )}
      >
        <MapPin className="h-3.5 w-3.5" />
        <span>
          Deliver to{' '}
          <span className="font-semibold text-foreground tabular-nums">
            {initialPincode}
          </span>
          <span className="ml-1 text-foreground/60">· {region}</span>
        </span>
      </button>
    );

  const locationSheet = (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        side="right"
        className="flex h-full w-full max-w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-md [&>button]:hidden"
      >
        {view === 'main' ? (
          <>
            <div className="flex items-center gap-3 border-b border-border/40 px-4 py-3">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border/60 bg-white"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <h2 className="text-base font-bold text-foreground">Select Location</h2>
            </div>

            <div className="flex-1 overflow-y-auto px-4 pb-6">
              <div className="relative mt-3">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search address or pincode"
                  className="h-11 rounded-xl border-border/50 bg-secondary/30 pl-9"
                />
              </div>

              {searchIsPincode && (
                <button
                  type="button"
                  onClick={() => refreshLocation(searchPincode, null)}
                  className="mt-3 flex w-full items-center gap-3 rounded-xl border border-primary/20 bg-primary/5 px-3 py-3 text-left"
                >
                  <MapPin className="h-4 w-4 text-primary" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Deliver to {pincodeRegion(searchPincode)}
                    </p>
                    <p className="text-xs text-muted-foreground">{searchPincode}</p>
                  </div>
                </button>
              )}

              <div className="mt-4 space-y-1">
                <button
                  type="button"
                  onClick={handleCurrentLocation}
                  disabled={locating}
                  className="flex w-full items-center gap-3 rounded-xl px-1 py-3 text-left transition-colors hover:bg-secondary/40"
                >
                  <Navigation className="h-5 w-5 text-primary" />
                  <span className="text-sm font-semibold text-primary">
                    {locating ? 'Detecting location…' : 'Use my Current Location'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setView('add');
                    setAddForm({
                      label: 'Home',
                      address: '',
                      pincode: initialPincode,
                    });
                    setError(null);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-1 py-3 text-left transition-colors hover:bg-secondary/40"
                >
                  <Plus className="h-5 w-5 text-primary" />
                  <span className="flex-1 text-sm font-semibold text-primary">
                    Add New Address
                  </span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </button>

                <button
                  type="button"
                  onClick={requestFromFriend}
                  className="flex w-full items-center gap-3 rounded-xl px-1 py-3 text-left transition-colors hover:bg-secondary/40"
                >
                  <MessageCircle className="h-5 w-5 text-[#25D366]" />
                  <span className="flex-1 text-sm font-semibold text-foreground">
                    Request address from friend
                  </span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>

              <div className="mt-5">
                <p className="mb-2 text-sm font-bold text-foreground">Saved Addresses</p>

                {filteredAddresses.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border/60 bg-secondary/20 px-4 py-8 text-center">
                    <p className="text-sm font-medium text-foreground">No saved addresses</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Add an address or search by pincode
                    </p>
                  </div>
                ) : (
                  <div className="overflow-hidden rounded-xl border border-border/50 bg-white">
                    {filteredAddresses.map((addr, idx) => {
                      const Icon = addressIcon(addr.label);
                      const isSelected = selectedId === addr.id;
                      return (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => selectAddress(addr)}
                          className={cn(
                            'flex w-full gap-3 px-3 py-3 text-left transition-colors hover:bg-secondary/30',
                            idx > 0 && 'border-t border-border/40'
                          )}
                        >
                          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary">
                            <Icon className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-foreground">
                                {addr.label}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                · {pincodeRegion(addr.pincode)}
                              </span>
                              {isSelected && (
                                <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                                  Selected
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                              {addr.address}
                            </p>
                            <p className="mt-0.5 text-[11px] font-medium tabular-nums text-muted-foreground">
                              {addr.pincode}
                            </p>
                          </div>
                          <MoreHorizontal className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="mt-5 rounded-xl border border-border/50 bg-secondary/20 p-3">
                <p className="text-xs font-semibold text-foreground">Quick pincode</p>
                <form onSubmit={submitPincode} className="mt-2 flex gap-2">
                  <Input
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    value={value}
                    onChange={(e) => {
                      const v = e.target.value.replace(/[^0-9]/g, '');
                      setValue(v);
                      if (error) setError(null);
                    }}
                    placeholder="6-digit pincode"
                    className="h-10 tabular-nums"
                  />
                  <Button type="submit" disabled={pending} className="h-10 shrink-0 px-4">
                    Apply
                  </Button>
                </form>
                {error && (
                  <p className="mt-2 flex items-center gap-1 text-xs text-destructive">
                    <AlertCircle className="h-3.5 w-3.5" /> {error}
                  </p>
                )}
                {!error && isValidPincode(value) && (
                  <p className="mt-2 flex items-center gap-1 text-xs text-primary">
                    <Check className="h-3.5 w-3.5" /> Delivering to {pincodeRegion(value)}
                  </p>
                )}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-3 border-b border-border/40 px-4 py-3">
              <button
                type="button"
                onClick={() => {
                  setView('main');
                  setError(null);
                }}
                aria-label="Back"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border/60 bg-white"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <h2 className="text-base font-bold text-foreground">Add New Address</h2>
            </div>

            <form
              onSubmit={saveNewAddress}
              className="flex flex-1 flex-col overflow-y-auto px-4 pb-6"
            >
              <div className="mt-4 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="addr-label">Save as</Label>
                  <div className="flex flex-wrap gap-2">
                    {['Home', 'Work', 'Other'].map((label) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => setAddForm((f) => ({ ...f, label }))}
                        className={cn(
                          'rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
                          addForm.label === label
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-border/60 text-foreground'
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="addr-line">Full address</Label>
                  <Textarea
                    id="addr-line"
                    value={addForm.address}
                    onChange={(e) =>
                      setAddForm((f) => ({ ...f, address: e.target.value }))
                    }
                    placeholder="House no, street, area, landmark"
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="addr-pin">Pincode</Label>
                  <Input
                    id="addr-pin"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    value={addForm.pincode}
                    onChange={(e) =>
                      setAddForm((f) => ({
                        ...f,
                        pincode: e.target.value.replace(/[^0-9]/g, ''),
                      }))
                    }
                    placeholder="6-digit pincode"
                    className="tabular-nums"
                  />
                </div>

                {error && (
                  <p className="flex items-center gap-1 text-xs text-destructive">
                    <AlertCircle className="h-3.5 w-3.5" /> {error}
                  </p>
                )}
              </div>

              <Button type="submit" disabled={pending} className="mt-6 h-11 w-full">
                {pending ? 'Saving…' : 'Save & deliver here'}
              </Button>
            </form>
          </>
        )}
      </SheetContent>
    </Sheet>
  );

  if (variant === 'zepto' || variant === 'zepto-nav') {
    return (
      <>
        {variant === 'zepto-nav' ? (
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Select delivery location"
            className={cn(
              'inline-flex max-w-[200px] items-center gap-1.5 rounded-lg px-1 py-1 text-left transition-colors hover:bg-secondary/50 lg:max-w-[240px]',
              className
            )}
          >
            <MapPin className="h-4 w-4 shrink-0 text-primary" />
            <span className="truncate text-sm font-semibold text-foreground">
              {selectedAddress
                ? `${selectedAddress.label} · ${pincodeRegion(selectedAddress.pincode)}`
                : region !== 'India'
                  ? `${region} · ${initialPincode}`
                  : 'Select Location'}
            </span>
            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={
              selectedAddress
                ? `Deliver to ${selectedAddress.label}, ${selectedAddress.pincode}`
                : `Deliver to ${region}, ${initialPincode}`
            }
            className={cn(
              'flex min-w-0 flex-1 items-center gap-2 rounded-lg py-0.5 text-left transition-colors hover:bg-secondary/40',
              className
            )}
          >
            <MapPin className="h-4 w-4 shrink-0 text-primary" />
            <div className="min-w-0 flex-1">
              {selectedAddress ? (
                <>
                  <p className="truncate text-sm font-bold leading-tight text-foreground">
                    {selectedAddress.label} · {pincodeRegion(selectedAddress.pincode)}
                  </p>
                  <p className="truncate text-[11px] font-medium text-muted-foreground">
                    {truncate(selectedAddress.address, 44)}
                  </p>
                </>
              ) : (
                <>
                  <p className="truncate text-sm font-bold leading-tight text-foreground">
                    {region}
                  </p>
                  <p className="truncate text-[11px] font-medium text-muted-foreground">
                    {initialPincode} · Tap to change
                  </p>
                </>
              )}
            </div>
            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
          </button>
        )}
        {locationSheet}
      </>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent align="start" className="w-80">
        <form onSubmit={submitPincode} className="space-y-3">
          <div>
            <p className="text-sm font-semibold">Choose your delivery pincode</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              We&apos;ll show stock and delivery times for this area.
            </p>
          </div>
          <Input
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            value={value}
            onChange={(e) => {
              const v = e.target.value.replace(/[^0-9]/g, '');
              setValue(v);
              if (error) setError(null);
            }}
            placeholder="6-digit pincode"
            aria-invalid={!!error}
            className="tabular-nums"
          />
          {error ? (
            <p className="flex items-center gap-1 text-xs text-destructive">
              <AlertCircle className="h-3.5 w-3.5" /> {error}
            </p>
          ) : isValidPincode(value) ? (
            <p className="flex items-center gap-1 text-xs text-primary">
              <Check className="h-3.5 w-3.5" /> Delivering to {pincodeRegion(value)}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Example: 500032, 560001, 110001
            </p>
          )}
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? 'Updating…' : 'Apply pincode'}
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}
