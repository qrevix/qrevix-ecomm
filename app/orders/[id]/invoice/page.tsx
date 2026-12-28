import { notFound } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { connectToDatabase } from '@/lib/mongodb';
import { Order } from '@/lib/models/Order';
import { stateNameFromCode, gstinStateCode } from '@/lib/gst';
import { rateForLine } from '@/lib/tax';
import { CratesLogo } from '@/components/storefront/playful/crates-logo';
import { InvoicePrintButton } from './invoice-print-button';

export const dynamic = 'force-dynamic';

const SELLER = {
  name: 'Niravana Software Services Pvt. Ltd.',
  address: 'Banjara Hills, Hyderabad, Telangana 500034',
  gstin: '36AABFQ4941R1ZN',
  state: 'Telangana',
  email: 'orders@qrevix.com',
  phone: '+91 99488 58686',
};

function formatINR(n: number) {
  return `₹${Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

export default async function InvoicePage({
  params,
}: {
  params: { id: string };
}) {
  const { userId } = await auth();
  if (!userId) notFound();

  await connectToDatabase();
  const order = await Order.findById(params.id).lean();
  if (!order) notFound();
  const o = order as any;
  if (o.userId && o.userId !== userId) notFound();

  const items = (o.items || []) as any[];
  const isGst = !!o.gstin && !!o.taxBreakdown;
  const buyerStateName = isGst
    ? stateNameFromCode(gstinStateCode(o.gstin))
    : o.shippingAddress?.state ?? '';

  // Per-line tax for printing.
  const linesWithTax = items.map((item) => {
    const net = item.price * item.quantity;
    const rate = rateForLine({
      hsnCode: item.hsnCode,
      price: item.price,
      quantity: item.quantity,
    });
    const gst = isGst ? (net * rate) / 100 : 0;
    return {
      ...item,
      net,
      rate,
      gst,
      gross: net + gst,
    };
  });

  const subtotal = linesWithTax.reduce((s, l) => s + l.net, 0);
  const totalGst = linesWithTax.reduce((s, l) => s + l.gst, 0);
  const breakdown = o.taxBreakdown ?? null;
  const grandTotal = isGst
    ? subtotal + totalGst
    : o.total ?? subtotal;

  return (
    <main className="min-h-screen bg-[#F5E6C4] px-4 py-8 text-[17px] font-semibold leading-6 text-[#052624] [font-family:var(--font-grandstander),sans-serif] max-md:pb-32 md:py-12 print:min-h-0 print:bg-white print:p-0 print:text-[13px] print:leading-5">
      <div className="mx-auto max-w-4xl space-y-4 print:max-w-none">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-2 print:hidden">
          <a
            href={`/orders/${params.id}`}
            className="pf-link inline-flex min-h-[44px] items-center gap-2 text-[18px]"
          >
            <span aria-hidden="true">&larr;</span> Back to order
          </a>
          <InvoicePrintButton />
        </div>

        <article className="pf-card !bg-white p-5 md:p-9 print:!rounded-none print:!border-0 print:p-0 print:!shadow-none">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-[3px] border-[#052624] pb-6">
            <div>
              <div className="mb-5">
                <CratesLogo className="text-[26px] md:text-[32px]" />
              </div>
              <h1 className="pf-h text-[30px] md:text-[40px]">
                {isGst ? 'GST bill' : 'Your bill'}
              </h1>
              <p className="m-0 mt-1">{isGst ? 'Tax invoice' : 'Retail invoice'}</p>
              <p className="m-0">
                Order{' '}
                <span className="font-bold">
                  {o.orderNumber}
                </span>
              </p>
            </div>
            <div className="sm:text-right">
              <p className="m-0 text-[#3A5654]">Date</p>
              <p className="m-0 font-bold tabular-nums">
                {new Date(o.createdAt ?? Date.now()).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>

          {/* Parties */}
          <div className="mt-6 grid gap-6 border-b-2 border-[#D3DDD5] pb-6 sm:grid-cols-2 print:grid-cols-2">
            <div>
              <p className="pf-h text-[20px]">
                From
              </p>
              <p className="mb-0 mt-2 font-bold">{SELLER.name}</p>
              <p className="m-0">{SELLER.address}</p>
              {isGst && (
                <p className="m-0">
                  GST number:{' '}
                  <span className="break-all font-bold">{SELLER.gstin}</span>
                </p>
              )}
              <p className="m-0 break-words">
                {SELLER.email} · {SELLER.phone}
              </p>
            </div>
            <div>
              <p className="pf-h text-[20px]">
                To
              </p>
              <p className="mb-0 mt-2 font-bold">
                {o.businessName || o.customerName}
              </p>
              {o.businessName && o.customerName && (
                <p className="m-0">
                  {o.customerName}
                </p>
              )}
              {o.shippingAddress && (
                <p className="m-0">
                  {o.shippingAddress.address}, {o.shippingAddress.city},{' '}
                  {o.shippingAddress.state} {o.shippingAddress.zipCode}
                </p>
              )}
              {isGst && (
                <p className="m-0">
                  GST number:{' '}
                  <span className="break-all font-bold">{o.gstin}</span>
                </p>
              )}
              <p className="m-0 break-words">
                {o.shippingAddress?.email ?? o.customerEmail}
                {o.shippingAddress?.phone && ` · ${o.shippingAddress.phone}`}
              </p>
            </div>
          </div>

          {/* Line items */}
          <div className="mt-6 overflow-x-auto">
            <table className="w-full tabular-nums">
              <thead>
                <tr className="border-b-[3px] border-[#052624] text-left align-bottom">
                  <th className="py-3 pr-3">#</th>
                  <th className="py-3 pr-3">Item</th>
                  {isGst && <th className="py-3 pr-3">HSN</th>}
                  <th className="py-3 pr-3 text-right">Qty</th>
                  <th className="py-3 pr-3 text-right">Price</th>
                  <th className="py-3 pr-3 text-right">Amount</th>
                  {isGst && (
                    <>
                      <th className="py-3 pr-3 text-right">GST %</th>
                      <th className="py-3 pr-3 text-right">GST ₹</th>
                    </>
                  )}
                  <th className="py-3 pl-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {linesWithTax.map((line, i) => (
                  <tr key={line.productId || i} className="border-b-2 border-[#D3DDD5]">
                    <td className="py-3 pr-3">{i + 1}</td>
                    <td className="py-3 pr-3">
                      <p className="m-0 font-bold">{line.productName}</p>
                      <p className="m-0 text-[16px] text-[#3A5654] print:text-[12px]">
                        {line.unit ?? 'piece'}
                      </p>
                    </td>
                    {isGst && (
                      <td className="py-3 pr-3">
                        {line.hsnCode || '-'}
                      </td>
                    )}
                    <td className="py-3 pr-3 text-right">{line.quantity}</td>
                    <td className="py-3 pr-3 text-right">
                      {formatINR(line.price)}
                    </td>
                    <td className="py-3 pr-3 text-right">{formatINR(line.net)}</td>
                    {isGst && (
                      <>
                        <td className="py-3 pr-3 text-right">{line.rate}%</td>
                        <td className="py-3 pr-3 text-right">
                          {formatINR(line.gst)}
                        </td>
                      </>
                    )}
                    <td className="py-3 pl-3 text-right font-semibold">
                      {formatINR(line.gross)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="ml-auto mt-6 max-w-sm space-y-2 rounded-[14px] border-[3px] border-[#052624] bg-[#FFF6E2] p-5 tabular-nums print:max-w-xs print:bg-white print:p-3">
            <div className="flex justify-between gap-4">
              <span>Items total</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            {isGst && breakdown && (
              <>
                {breakdown.isInterState ? (
                  <div className="flex justify-between gap-4">
                    <span>IGST</span>
                    <span>{formatINR(breakdown.igst)}</span>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between gap-4">
                      <span>CGST</span>
                      <span>{formatINR(breakdown.cgst)}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span>SGST</span>
                      <span>{formatINR(breakdown.sgst)}</span>
                    </div>
                  </>
                )}
              </>
            )}
            <div className="flex justify-between gap-4 border-t-[3px] border-[#052624] pt-3 text-[22px] font-bold print:text-[17px]">
              <span>To pay</span>
              <span>{formatINR(grandTotal)}</span>
            </div>
            {isGst && breakdown && (
              <p className="m-0 pt-1 text-[16px] text-[#3A5654] print:text-[12px]">
                {breakdown.isInterState
                  ? `Inter-state supply (${breakdown.sellerState} → ${
                      breakdown.buyerState || '?'
                    })`
                  : `Intra-state supply (${breakdown.sellerState})`}
                {buyerStateName && ` · ${buyerStateName}`}
              </p>
            )}
          </div>

          {/* Footer */}
          <div className="mt-8 space-y-2 border-t-2 border-[#D3DDD5] pt-6 text-[16px] text-[#2B4A48] print:text-[12px]">
            {!isGst && (
              <p>
                This is a retail invoice. You cannot claim GST back with it. To get
                a GST bill on your next order, add your GST number in your account.
              </p>
            )}
            {isGst && (
              <p>
                Whether the tax is payable on a reverse-charge basis: <strong>No</strong>.
                Computer-generated invoice; no signature required.
              </p>
            )}
            <p>
              Thank you for your order. For any question about this bill, email {SELLER.email}.
            </p>
          </div>
        </article>
      </div>
    </main>
  );
}
