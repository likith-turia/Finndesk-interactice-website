'use client';

import * as React from 'react';
import { Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';

const RESEND_SECONDS = 30;

export default function VerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-[420px] h-[360px] bg-card border border-hairline rounded-lg" />
      }
    >
      <VerifyForm />
    </Suspense>
  );
}

function VerifyForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const target = searchParams.get('target') ?? '';
  const mode = searchParams.get('mode') === 'signup' ? 'signup' : 'login';

  const [otp, setOtp] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [secondsLeft, setSecondsLeft] = React.useState(RESEND_SECONDS);

  React.useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  async function handleVerify() {
    if (otp.length !== 6) return;
    setSubmitting(true);
    // Any 6 digits accepted — mocked auth flow, no real OTP delivery.
    await new Promise((r) => setTimeout(r, 400));
    setSubmitting(false);
    router.push(mode === 'signup' ? '/onboarding' : '/compliance');
  }

  function handleResend() {
    setSecondsLeft(RESEND_SECONDS);
    setOtp('');
  }

  return (
    <div className="w-full max-w-[420px] bg-card border border-hairline rounded-lg px-7 py-8">
      {/* Eyebrow */}
      <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-cobalt mb-3">
        Verify it&apos;s you
      </p>

      <h1 className="text-[22px] font-medium text-primary tracking-[-0.014em] leading-snug mb-1">
        Enter the code we sent
      </h1>
      <p className="text-[13px] text-secondary mb-7">
        {target ? (
          <>
            A 6-digit code was sent to{' '}
            <span className="font-mono text-primary font-medium">{target}</span>
          </>
        ) : (
          'A 6-digit code was sent to your email.'
        )}
      </p>

      {/* OTP boxes */}
      <div className="flex justify-center mb-5">
        <InputOTP maxLength={6} value={otp} onChange={setOtp} autoFocus>
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
      </div>

      {/* Resend row */}
      <div className="flex items-center justify-between mb-5">
        <span className="text-[12px] text-tertiary">Didn&apos;t receive it?</span>
        {secondsLeft > 0 ? (
          <span className="text-[12px] text-quaternary font-mono">
            Resend in {secondsLeft}s
          </span>
        ) : (
          <button
            onClick={handleResend}
            className="text-[12px] text-cobalt hover:text-cobalt-hover font-medium"
          >
            Resend code
          </button>
        )}
      </div>

      <Button
        onClick={handleVerify}
        className="w-full"
        disabled={otp.length !== 6 || submitting}
      >
        {submitting ? 'Verifying…' : 'Verify'}
      </Button>

      <p className="text-[13px] text-tertiary text-center mt-5">
        <button
          onClick={() => router.back()}
          className="text-cobalt hover:text-cobalt-hover font-medium"
        >
          ← Back
        </button>
      </p>
    </div>
  );
}
