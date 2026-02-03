import LoginForm from '@/components/forms/LoginForm';
import Link from 'next/link';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen bg-white">
      {/* Left side - Visual/Brand */}
      <div className="hidden lg:flex lg:w-1/2 bg-black text-white flex-col justify-center px-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black"></div>
        <div className="relative z-10">
            <h1 className="text-5xl font-bold tracking-tight mb-6">White Market</h1>
            <p className="text-xl text-gray-300 max-w-lg leading-relaxed">
                Discover unique innovations, connect with makers, and join a community of forward-thinkers.
            </p>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="flex flex-1 flex-col justify-center px-4 py-12 sm:px-6 lg:flex-none lg:px-20 xl:px-24 w-full lg:w-1/2">
        <div className="mx-auto w-full max-w-sm lg:w-96">
            <div className="mb-8 lg:hidden text-center">
                <Link href="/" className="text-3xl font-bold text-black">White Market</Link>
            </div>
            <LoginForm />
        </div>
      </div>
    </div>
  );
}
