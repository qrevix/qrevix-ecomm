import { NextResponse } from 'next/server';
import { getActiveAnnouncements } from '@/lib/cms';

export const revalidate = 60;

export async function GET() {
  try {
    const messages = await getActiveAnnouncements();
    return NextResponse.json(messages);
  } catch {
    return NextResponse.json([]);
  }
}
