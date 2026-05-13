import { SignIn } from "@clerk/nextjs";
import { Leaf } from "lucide-react";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen">
      <div className="flex flex-1 items-center justify-center bg-background p-8 lg:p-12">
        <div className="w-full max-w-md">
          <SignIn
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

      <div className="relative hidden flex-1 overflow-hidden bg-green-950 lg:flex">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(34,197,94,0.22),transparent_50%),radial-gradient(circle_at_80%_80%,rgba(16,185,129,0.18),transparent_50%)]" />
        <div className="relative flex h-full flex-col justify-between p-12 text-green-50">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-500/20 text-green-300">
              <Leaf className="h-5 w-5" strokeWidth={2.2} />
            </span>
            <span className="font-display text-xl font-bold tracking-tight">
              Qrevix <span className="text-green-300">Fresh</span>
            </span>
          </div>

          <div>
            <p className="eyebrow text-green-300">Welcome back</p>
            <h2 className="mt-3 font-display text-4xl font-bold leading-tight">
              Straight from the farm,
              <br />
              to your door.
            </h2>
            <p className="mt-4 max-w-md text-sm text-green-200/80">
              Log in to track your orders, manage your subscriptions, and
              re-order your pantry staples in one tap.
            </p>
          </div>

          <div className="flex items-center gap-6 text-sm text-green-200/80">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-green-400" /> Harvested today
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-300" /> 24h delivery
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
