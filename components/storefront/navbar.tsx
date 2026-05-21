import { getPincode } from '@/lib/pincode';
import { NavbarClient } from './navbar-client';

export async function Navbar() {
  const pincode = await getPincode();
  return <NavbarClient initialPincode={pincode} />;
}
