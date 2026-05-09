import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { z } from 'zod';
import { connectToDatabase } from '@/lib/mongodb';
import { Order } from '@/lib/models/Order';

export const dynamic = 'force-dynamic';

const itemSchema = z.object({
  productId: z.string(),
  productName: z.string(),
  quantity: z.number().positive(),
  price: z.number().nonnegative(),
  unit: z.string().optional(),
  image: z.string().optional(),
});

const bodySchema = z.object({
  customer: z.object({
    name: z.string().min(2),
    email: z.string().email(),
    phone: z.string().min(7),
    address: z.string().min(5),
    city: z.string().min(2),
    state: z.string().min(2),
    zipCode: z.string().min(3),
    country: z.string().min(2),
    notes: z.string().optional(),
  }),
  items: z.array(itemSchema).min(1),
  subtotal: z.number().nonnegative(),
  shipping: z.number().nonnegative(),
  total: z.number().nonnegative(),
});

function generateOrderNumber() {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `QRX-${stamp}-${rand}`;
}

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const data = parsed.data;

    const orderNumber = generateOrderNumber();

    // Persist the order as pending
    const { userId } = await auth();
    await connectToDatabase();
    const order = await Order.create({
      orderNumber,
      customerName: data.customer.name,
      customerEmail: data.customer.email,
      userId: userId || '',
      total: data.total,
      status: 'pending',
      paymentStatus: 'pending',
      notes: data.customer.notes || '',
      items: data.items.map((it) => ({
        productId: it.productId,
        productName: it.productName,
        quantity: it.quantity,
        price: it.price,
        unit: it.unit || 'piece',
        image: it.image || '',
      })),
      shippingAddress: {
        name: data.customer.name,
        email: data.customer.email,
        phone: data.customer.phone,
        address: data.customer.address,
        city: data.customer.city,
        state: data.customer.state,
        zipCode: data.customer.zipCode,
        country: data.customer.country,
      },
    });

    // Email notifications are intentionally disabled — admin team handles
    // order requests via the admin dashboard (Orders section).

    return NextResponse.json({
      orderId: order._id.toString(),
      orderNumber,
    });
  } catch (err: any) {
    console.error('[POST /api/contact-order]', err);
    return NextResponse.json(
      { error: err.message || 'Failed to submit order' },
      { status: 500 }
    );
  }
}
