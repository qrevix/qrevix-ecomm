import { QrevixLockup } from "@/components/storefront/qrevix-logo";
import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen">
      <div className="flex flex-1 items-center justify-center bg-background p-8 lg:p-12">
        <div className="w-full max-w-md">
          <SignIn
            routing="path"
            path="/sign-in"
            fallbackRedirectUrl="/"
            signUpUrl="/sign-up"
            appearance={{
              elements: {
                socialButtonsRoot: 'hidden',
                socialButtonsBlockButton: 'hidden',
                socialButtonsIconButton: 'hidden',
                dividerRow: 'hidden',
              },
            }}
          />
        </div>
      </div>

      <div className="relative hidden flex-1 overflow-hidden bg-ink-900 lg:flex">
        <div className="relative flex h-full flex-col justify-between p-12 text-bone">
          <div className="flex items-center gap-3">
            <QrevixLockup tone="bone" />
          </div>

          <div>
            <p className="eyebrow !text-turmeric-400">Welcome back</p>
            <h2 className="mt-3 font-display text-4xl font-bold leading-tight">
              Straight from the supplier,
              <br />
              to your door.
            </h2>
            <p className="mt-4 max-w-md text-sm text-bone/75">
              Log in to track your orders, manage your subscriptions, and
              re-order your regular stock in one tap.
            </p>
          </div>

          <div className="flex items-center gap-6 text-sm text-bone/75">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-turmeric-500" /> Verified suppliers
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-bone" /> Same-day delivery
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
