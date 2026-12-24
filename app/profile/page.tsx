"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SignOutButton, useUser } from "@clerk/nextjs";
import { PlayfulShell, PageBody } from "@/components/storefront/playful/playful-shell";
import {
  PfArrow,
  PfButton,
  PfChip,
  PfLinkButton,
  PfStepCard,
} from "@/components/storefront/playful/ui";
import {
  AccountBand,
  AccountEmpty,
  AccountLinkCard,
  AccountLoading,
} from "@/components/storefront/playful/account-kit";
import type { EcommOrder } from "@/lib/types";

const STATUS_COLORS: Record<string, string> = {
  pending: "#FFC21A",
  processing: "#BFE7FF",
  shipped: "#E4D4FF",
  completed: "#C9F0B8",
  cancelled: "#FFC9C0",
};

type TabId = "profile" | "orders";

export default function ProfilePage() {
  const { user, isLoaded, isSignedIn } = useUser();
  const [orders, setOrders] = useState<EcommOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [tab, setTab] = useState<TabId>("profile");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveNote, setSaveNote] = useState<{ ok: boolean; text: string } | null>(null);

  // Fill the name boxes once the account has loaded.
  useEffect(() => {
    setFirstName(user?.firstName || "");
    setLastName(user?.lastName || "");
  }, [user?.firstName, user?.lastName]);

  const nameChanged =
    firstName.trim() !== (user?.firstName || "") || lastName.trim() !== (user?.lastName || "");

  const saveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || saving || !nameChanged) return;
    setSaving(true);
    setSaveNote(null);
    try {
      await user.update({ firstName: firstName.trim(), lastName: lastName.trim() });
      setSaveNote({ ok: true, text: "Saved." });
    } catch {
      setSaveNote({ ok: false, text: "Could not save your name. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (!isSignedIn) return;
    setOrdersLoading(true);
    fetch("/api/orders")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setOrders(data);
      })
      .finally(() => setOrdersLoading(false));
  }, [isSignedIn]);

  if (!isLoaded) {
    return (
      <PlayfulShell>
        <AccountBand title="Your account." />
        <PageBody>
          <AccountLoading rows={3} label="Loading your account" />
        </PageBody>
      </PlayfulShell>
    );
  }

  if (!isSignedIn) {
    return (
      <PlayfulShell>
        <AccountBand
          title="Your account."
          sub="Sign in to see your details, GST numbers and saved lists."
        />
        <PageBody>
          <AccountEmpty title="Sign in to see your account">
            <PfLinkButton href="/sign-in" arrow>
              Sign in
            </PfLinkButton>
          </AccountEmpty>
        </PageBody>
      </PlayfulShell>
    );
  }

  const email = user?.emailAddresses[0]?.emailAddress || "";
  const savedFirstName = user?.firstName?.trim();
  const initials =
    user?.firstName && user?.lastName
      ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`
      : email.charAt(0).toUpperCase() || "U";

  function onTabKey(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next: TabId = tab === "profile" ? "orders" : "profile";
    setTab(next);
    document.getElementById(`account-tab-${next}`)?.focus();
  }

  return (
    <PlayfulShell>
      <AccountBand
        title={savedFirstName ? `Hello, ${savedFirstName}!` : "Your account."}
        sub="Your details, GST numbers and saved lists are all here."
      />
      <PageBody>
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_400px]">
          <div className="flex min-w-0 flex-col gap-8">
            <div role="tablist" aria-label="Account sections" className="flex flex-wrap gap-3">
              <button
                type="button"
                role="tab"
                id="account-tab-profile"
                aria-selected={tab === "profile"}
                aria-controls="account-panel-profile"
                tabIndex={tab === "profile" ? 0 : -1}
                className="pf-tab"
                onClick={() => setTab("profile")}
                onKeyDown={onTabKey}
              >
                My details
              </button>
              <button
                type="button"
                role="tab"
                id="account-tab-orders"
                aria-selected={tab === "orders"}
                aria-controls="account-panel-orders"
                tabIndex={tab === "orders" ? 0 : -1}
                className="pf-tab gap-2.5"
                onClick={() => setTab("orders")}
                onKeyDown={onTabKey}
              >
                Orders
                {orders.length > 0 && (
                  <span className="inline-flex h-7 min-w-[28px] items-center justify-center rounded-full bg-[#FFC21A] px-1.5 text-[15px] text-[#14110F]">
                    {orders.length}
                  </span>
                )}
              </button>
            </div>

            {tab === "profile" && (
              <div
                role="tabpanel"
                id="account-panel-profile"
                aria-labelledby="account-tab-profile"
                className="flex flex-col gap-8"
              >
                <PfStepCard step={1} title="Your details">
                  <div className="flex items-center gap-4">
                    {user?.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.imageUrl}
                        alt=""
                        width={72}
                        height={72}
                        className="h-[72px] w-[72px] flex-none rounded-full border-[3px] border-[#14110F] bg-[#FFC21A] object-cover"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="pf-h flex h-[72px] w-[72px] flex-none items-center justify-center rounded-full border-[3px] border-[#14110F] bg-[#FFC21A] text-[26px]"
                      >
                        {initials}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="m-0 break-words text-[22px] font-bold leading-7">
                        {user?.fullName || "Your account"}
                      </p>
                      <p className="m-0 break-all text-[17px] font-semibold text-[#3D382F]">{email}</p>
                    </div>
                  </div>

                  <form onSubmit={saveName} className="flex flex-col gap-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <label className="pf-label" htmlFor="firstName">
                        First name
                        <input
                          id="firstName"
                          className="pf-in"
                          autoComplete="given-name"
                          maxLength={60}
                          value={firstName}
                          onChange={(e) => {
                            setFirstName(e.target.value);
                            setSaveNote(null);
                          }}
                        />
                      </label>
                      <label className="pf-label" htmlFor="lastName">
                        Last name
                        <input
                          id="lastName"
                          className="pf-in"
                          autoComplete="family-name"
                          maxLength={60}
                          value={lastName}
                          onChange={(e) => {
                            setLastName(e.target.value);
                            setSaveNote(null);
                          }}
                        />
                      </label>
                    </div>
                    <label className="pf-label" htmlFor="email">
                      Email address
                      <input
                        id="email"
                        className="pf-in bg-[#FFF8EA]"
                        value={email}
                        readOnly
                        aria-describedby="email-note"
                      />
                      <span id="email-note" className="text-[15px] font-semibold text-[#3D382F]">
                        This is the email you sign in with. It cannot be changed here.
                      </span>
                    </label>
                    <div className="flex flex-wrap items-center gap-4">
                      <PfButton type="submit" disabled={!nameChanged || saving}>
                        {saving ? "Saving..." : "Save name"}
                      </PfButton>
                      <span role="status" className={saveNote?.ok === false ? "pf-error" : "text-[16px] font-bold text-[#1F6B0A]"}>
                        {saveNote?.text}
                      </span>
                    </div>
                  </form>
                </PfStepCard>

                <PfStepCard step={2} title="Account settings">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t-[3px] border-[#14110F] pt-5">
                    <div className="min-w-0 flex-[1_1_240px]">
                      <h3 className="m-0 text-[20px] font-bold">Two-step sign in</h3>
                      <p className="m-0 text-[17px] font-semibold text-[#3D382F]">
                        Add one more check to keep your account safe.
                      </p>
                    </div>
                    <PfButton tone="white" size="sm" disabled>
                      Set up
                    </PfButton>
                  </div>
                  <hr className="pf-divider" />
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="min-w-0 flex-[1_1_240px]">
                      <h3 className="m-0 text-[20px] font-bold">Emails from us</h3>
                      <p className="m-0 text-[17px] font-semibold text-[#3D382F]">
                        Choose which emails we send you.
                      </p>
                    </div>
                    <PfButton tone="white" size="sm" disabled>
                      Change
                    </PfButton>
                  </div>
                </PfStepCard>
              </div>
            )}

            {tab === "orders" && (
              <div
                role="tabpanel"
                id="account-panel-orders"
                aria-labelledby="account-tab-orders"
              >
                <PfStepCard title="Your orders">
                  {ordersLoading ? (
                    <AccountLoading rows={3} label="Loading your orders" />
                  ) : orders.length === 0 ? (
                    <AccountEmpty title="No orders yet">
                      <p className="m-0 text-[18px] font-semibold">
                        When you buy something, it shows up here.
                      </p>
                      <PfLinkButton href="/products" tone="yellow" arrow>
                        Start shopping
                      </PfLinkButton>
                    </AccountEmpty>
                  ) : (
                    <>
                      <ul className="m-0 flex list-none flex-col p-0">
                        {orders.map((order) => (
                          <li key={order.id} className="border-t-2 border-[#D8D2C2] first:border-t-[3px] first:border-[#14110F]">
                            <Link
                              href={`/orders/${order.id}`}
                              className="flex min-h-[72px] flex-wrap items-center justify-between gap-x-4 gap-y-2 py-4 text-[#14110F] no-underline hover:bg-[#FFF8EA]"
                            >
                              <span className="flex min-w-0 flex-col gap-1.5">
                                <span className="flex flex-wrap items-center gap-2.5">
                                  <span className="break-all text-[19px] font-bold">{order.orderNumber}</span>
                                  <PfChip bg={STATUS_COLORS[order.status] || "#FFF8EA"}>{order.status}</PfChip>
                                </span>
                                <span className="text-[16px] font-semibold text-[#3D382F]">
                                  {new Date(order.createdAt).toLocaleDateString("en-IN", {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                  })}
                                  , {order.items.length} item
                                  {order.items.length !== 1 ? "s" : ""}
                                </span>
                              </span>
                              <span className="flex items-center gap-3">
                                <span className="text-[20px] font-bold">₹{order.total.toFixed(2)}</span>
                                <PfArrow />
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <div>
                        <PfLinkButton href="/orders" tone="white" size="sm" arrow>
                          See all orders
                        </PfLinkButton>
                      </div>
                    </>
                  )}
                </PfStepCard>
              </div>
            )}
          </div>

          <aside aria-label="More in your account" className="flex min-w-0 flex-col gap-6 pr-2">
            <AccountLinkCard
              href="/orders"
              title="My orders"
              note={
                !ordersLoading && orders.length > 0
                  ? `${orders.length} order${orders.length === 1 ? "" : "s"} so far`
                  : "See and track what you bought"
              }
              bg="#FFE3D2"
              tilt="-rotate-1"
            />
            <AccountLinkCard
              href="/quotes"
              title="Bulk price requests"
              note="Prices you asked us for"
              bg="#FFF1CF"
              tilt="rotate-1"
            />
            <AccountLinkCard
              href="/account/business-details"
              title="GST numbers"
              note="For GST bills on your orders"
              bg="#DDF5D2"
              tilt="-rotate-[0.5deg]"
            />
            <AccountLinkCard
              href="/account/saved-lists"
              title="Saved lists"
              note="Add what you buy often in one tap"
              bg="#FFFFFF"
              tilt="rotate-[0.5deg]"
            />
            <SignOutButton>
              <button type="button" className="pf-link min-h-[44px] self-start text-[20px]">
                Sign out
              </button>
            </SignOutButton>
          </aside>
        </div>
      </PageBody>
    </PlayfulShell>
  );
}
