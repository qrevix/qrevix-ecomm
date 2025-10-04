import SignInForm from "@/components/auth/sign-in-form";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex">
      {/* Left side - Form */}
      <div className="flex-1 flex items-center justify-center bg-white p-8 lg:p-12">
        <div className="w-full max-w-md">
          <SignInForm />
        </div>
      </div>

      {/* Right side - Hero Image */}
      <div className="hidden lg:flex flex-1 relative">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-gray-50 to-stone-50">
          {/* Curved overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-black/5 via-transparent to-transparent"></div>

          {/* Hero content */}
          <div className="relative h-full flex flex-col justify-between p-12">
            {/* Brand name */}
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                HudiBrand
              </h1>
            </div>

            {/* Main content */}
            <div className="flex-1 flex items-center justify-center">
              <div className="relative">
                {/* Modern curved container */}
                <div className="relative w-96 h-96 bg-gradient-to-br from-gray-100 to-stone-200 rounded-[3rem] shadow-2xl overflow-hidden">
                  {/* Decorative elements */}
                  <div className="absolute top-8 right-8 w-16 h-16 bg-white/30 rounded-full"></div>
                  <div className="absolute bottom-12 left-8 w-24 h-24 bg-white/20 rounded-2xl"></div>

                  {/* Product showcase area */}
                  <div className="absolute inset-8 bg-gradient-to-br from-gray-200/50 to-stone-300/50 rounded-[2rem] flex items-center justify-center">
                    <div className="text-center text-gray-800">
                      <div className="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-gray-700 to-stone-800 rounded-2xl shadow-lg flex items-center justify-center">
                        <svg
                          className="w-16 h-16 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                          />
                        </svg>
                      </div>
                      <h2 className="text-2xl font-bold mb-2">Welcome Back</h2>
                      <p className="text-sm text-gray-600">
                        Continue Your Journey
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom tagline */}
            <div className="text-center">
              <p className="text-lg font-medium text-gray-800 mb-2">
                Your Style Awaits
              </p>
              <div className="flex items-center justify-center space-x-6 text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                  <span>Secure Access</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-violet-500 rounded-full"></div>
                  <span>Fast Login</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
