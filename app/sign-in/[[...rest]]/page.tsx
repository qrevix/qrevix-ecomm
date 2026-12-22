import { SignIn } from "@clerk/nextjs";
import {
  AccountAuthLayout,
  accountClerkAppearance,
} from "@/components/storefront/playful/account-auth";

export default function SignInPage() {
  return (
    <AccountAuthLayout
      title="Welcome back."
      sub="Sign in to see your orders, your bills and your bulk prices."
    >
      <SignIn
        routing="path"
        path="/sign-in"
        fallbackRedirectUrl="/"
        signUpUrl="/sign-up"
        appearance={accountClerkAppearance}
      />
    </AccountAuthLayout>
  );
}
