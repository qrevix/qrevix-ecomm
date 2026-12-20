import { QrevixLockup } from "@/components/storefront/qrevix-logo";
import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen">
      <div className="flex flex-1 items-center justify-center bg-background p-8 lg:p-12">
        <div className="w-full max-w-md">
          <SignUp
            routing="path"
            path="/sign-up"
            fallbackRedirectUrl="/"
            signInUrl="/sign-in"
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
            <p className="eyebrow !text-turmeric-400">Open an account</p>
            <h2 className="mt-3 font-display text-4xl font-bold leading-tight">
              Wholesale by the box,
              <br />
              delivered the same day.
            </h2>
            <p className="mt-4 max-w-md text-sm text-bone/75">
              Create an account to unlock weekly deals, save your favourite
              picks, and skip the queue at checkout.
            </p>
          </div>

          <div className="flex items-center gap-6 text-sm text-bone/75">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-turmeric-500" /> Verified suppliers
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-bone" /> Transparent pricing
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
