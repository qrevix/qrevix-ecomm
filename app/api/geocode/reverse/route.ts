import { NextRequest, NextResponse } from 'next/server';
import { isValidPincode } from '@/lib/pincode';

export const dynamic = 'force-dynamic';

function extractIndianPincode(value: string): string {
  const match = value.match(/\b[1-9][0-9]{5}\b/);
  return match?.[0] ?? '';
}

export async function GET(req: NextRequest) {
  const lat = req.nextUrl.searchParams.get('lat');
  const lon = req.nextUrl.searchParams.get('lon');

  if (!lat || !lon) {
    return NextResponse.json({ error: 'lat and lon are required' }, { status: 400 });
  }

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&format=json&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'QrevixEcommerce/1.0 (location-picker)',
          Accept: 'application/json',
        },
        next: { revalidate: 0 },
      }
    );

    if (!res.ok) {
      return NextResponse.json({ error: 'Reverse geocode failed' }, { status: 502 });
    }

    const data = await res.json();
    const address = data.address ?? {};
    const pincode =
      extractIndianPincode(String(address.postcode || '')) ||
      extractIndianPincode(String(data.display_name || ''));

    const line = [
      address.house_number,
      address.road,
      address.suburb || address.neighbourhood,
      address.city || address.town || address.village,
      address.state,
    ]
      .filter(Boolean)
      .join(', ');

    return NextResponse.json({
      pincode: isValidPincode(pincode) ? pincode : '',
      address: line || String(data.display_name || ''),
    });
  } catch (err) {
    console.error('GET /api/geocode/reverse error:', err);
    return NextResponse.json({ error: 'Reverse geocode failed' }, { status: 500 });
  }
}
