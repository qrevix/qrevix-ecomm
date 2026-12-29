import { SignUp } from "@clerk/nextjs";
import {
  AccountAuthLayout,
  accountClerkAppearance,
} from "@/components/storefront/playful/account-auth";

export default function SignUpPage() {
  return (
    <AccountAuthLayout
      title="Join us today."
      sub="Make an account to see your orders, save your shopping lists and find all your bills."
    >
      <SignUp
        routing="path"
        path="/sign-up"
        fallbackRedirectUrl="/"
        signInUrl="/sign-in"
        appearance={accountClerkAppearance}
      />
    </AccountAuthLayout>
  );
}
