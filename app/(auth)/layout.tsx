import Link from 'next/link';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center px-4 py-12">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 mb-2">
        <div className="w-7 h-7 rounded-md bg-cobalt flex items-center justify-center flex-shrink-0">
          <span className="text-white text-[12px] font-semibold font-mono leading-none">F</span>
        </div>
        <span className="text-[15px] font-semibold text-primary tracking-[-0.012em]">Finndesk</span>
      </Link>

      {/* Tagline */}
      <p className="text-[13px] text-tertiary mb-8 text-center">
        India&apos;s compliance stack, finally worth using.
      </p>

      {/* Auth card */}
      {children}

      {/* Social proof */}
      <p className="mt-8 text-[12px] text-quaternary text-center max-w-[300px] leading-relaxed">
        Trusted by founders, CFOs and finance teams at 120+ Indian companies.
      </p>
    </div>
  );
}
