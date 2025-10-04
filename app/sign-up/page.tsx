import SignUpForm from "@/components/auth/sign-up-form";

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex">
      {/* Left side - Form */}
      <div className="flex-1 flex items-center justify-center bg-white p-8 lg:p-12">
        <div className="w-full max-w-md">
          <SignUpForm />
        </div>
      </div>

      {/* Right side - Hero Image */}
      <div className="hidden lg:flex flex-1 relative">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-50 via-orange-50 to-red-50">
          {/* Curved overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-black/10 via-transparent to-transparent"></div>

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
                <div className="relative w-96 h-96 bg-gradient-to-br from-amber-100 to-orange-200 rounded-[3rem] shadow-2xl overflow-hidden">
                  {/* Decorative elements */}
                  <div className="absolute top-8 right-8 w-16 h-16 bg-white/20 rounded-full"></div>
                  <div className="absolute bottom-12 left-8 w-24 h-24 bg-white/10 rounded-2xl"></div>

                  {/* Product showcase area */}
                  <div className="absolute inset-8 bg-gradient-to-br from-amber-200/50 to-orange-300/50 rounded-[2rem] flex items-center justify-center">
                    <div className="text-center text-gray-800">
                      <div className="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-amber-600 to-orange-700 rounded-2xl shadow-lg flex items-center justify-center">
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
                            d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                          />
                        </svg>
                      </div>
                      <h2 className="text-2xl font-bold mb-2">
                        Premium Leather
                      </h2>
                      <p className="text-sm text-gray-600">
                        Crafted with Excellence
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom tagline */}
            <div className="text-center">
              <p className="text-lg font-medium text-gray-800 mb-2">
                Discover Luxury Leather Goods
              </p>
              <div className="flex items-center justify-center space-x-6 text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>Premium Quality</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>Handcrafted</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
