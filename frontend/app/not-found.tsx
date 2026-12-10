import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen w-full bg-[#faf9f6] flex flex-col items-center justify-center text-center p-6">
      <div className="max-w-md w-full rounded-2xl border border-[#e4e1da] bg-white p-8 shadow-sm">
        <div className="font-mono text-sm font-semibold text-[#5e5d58] mb-2">
          404
        </div>
        <h1 className="text-2xl font-semibold text-[#18181b] mb-3">
          Page Not Found
        </h1>
        <p className="text-base text-[#44444a] leading-relaxed mb-6">
          The page you asked for does not exist or moved during a site cleanup.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center px-5 rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-sm font-medium transition-colors"
          >
            Back Home
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex min-h-[44px] items-center justify-center px-5 rounded-lg border border-[#c9c5bc] bg-[#faf9f6] hover:border-[#1d4ed8] text-[#18181b] text-sm font-medium transition-colors"
          >
            Open Overview
          </Link>
        </div>
      </div>
    </div>
  );
}
