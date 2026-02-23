import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import crypto from 'crypto';
import { connectToDatabase } from '@/lib/mongodb';
import { Order } from '@/lib/models/Order';
import { Product } from '@/lib/models/Product';

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const {
    razorpayPaymentId,
    razorpayOrderId,
    razorpaySignature,
    items,
    shippingAddress,
    total,
  } = body;

  if (!razorpayPaymentId || !razorpayOrderId || !razorpaySignature) {
    return NextResponse.json({ error: 'Missing payment fields' }, { status: 400 });
  }

  // Verify HMAC-SHA256 signature
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  if (expectedSignature !== razorpaySignature) {
    return NextResponse.json({ error: 'Invalid payment signature' }, { status: 400 });
  }

  await connectToDatabase();

  // Atomically decrement stock for each item.
  // Track which decrements succeeded so we can rollback on partial failure.
  const decremented: { productId: string; quantity: number }[] = [];

  for (const item of items as any[]) {
    const updated = await Product.findOneAndUpdate(
      { _id: item.productId, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } }
    );

    if (!updated) {
      // Rollback all successful decrements
      await Promise.all(
        decremented.map(({ productId, quantity }) =>
          Product.findByIdAndUpdate(productId, { $inc: { stock: quantity } })
        )
      );
      return NextResponse.json(
        { error: `"${item.productName}" is out of stock or has insufficient quantity.` },
        { status: 409 }
      );
    }

    decremented.push({ productId: item.productId, quantity: item.quantity });
  }

  const orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, '0')}`;

  const order = await Order.create({
    orderNumber,
    customerName: shippingAddress.name,
    customerEmail: shippingAddress.email,
    userId,
    total,
    status: 'processing',
    items: (items as any[]).map((item: any) => ({
      productId: item.productId,
      productName: item.productName,
      quantity: item.quantity,
      price: item.price,
      image: item.image || '',
      selectedColor: item.selectedColor || '',
      selectedSize: item.selectedSize || '',
    })),
    shippingAddress,
    paymentId: razorpayPaymentId,
    paymentOrderId: razorpayOrderId,
    paymentStatus: 'paid',
  });

  return NextResponse.json(order.toJSON(), { status: 201 });
}
