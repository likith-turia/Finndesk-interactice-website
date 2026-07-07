'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/form-field';

export default function LoginPage() {
  const router = useRouter();
  const [channel, setChannel] = React.useState<'email' | 'phone'>('email');
  const [value, setValue] = React.useState('');
  const [error, setError] = React.useState<string | undefined>();
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!value.trim()) {
      setError(channel === 'email' ? 'Enter your email' : 'Enter your phone number');
      return;
    }
    setError(undefined);
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 400));
    setSubmitting(false);
    router.push(`/verify?target=${encodeURIComponent(value.trim())}&mode=login`);
  }

  return (
    <div className="w-full max-w-[420px] bg-card border border-hairline rounded-lg px-7 py-8">
      {/* Eyebrow */}
      <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-cobalt mb-3">
        Welcome back
      </p>

      <h1 className="text-[22px] font-medium text-primary tracking-[-0.014em] leading-snug mb-1">
        Log in to Finndesk
      </h1>
      <p className="text-[13px] text-secondary mb-6">
        Enter your email or phone — we&apos;ll send a one-time code.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Channel segmented toggle */}
        <div
          className="flex items-center gap-0.5 p-0.5 bg-subtle rounded-md"
          role="group"
          aria-label="Login method"
        >
          {(['email', 'phone'] as const).map((ch) => (
            <button
              key={ch}
              type="button"
              aria-pressed={channel === ch}
              onClick={() => {
                setChannel(ch);
                setValue('');
                setError(undefined);
              }}
              className={cn(
                'flex-1 h-7 text-[12px] font-medium rounded-[4px] transition-colors',
                channel === ch
                  ? 'bg-card text-primary border border-hairline'
                  : 'text-tertiary hover:text-secondary'
              )}
            >
              {ch === 'email' ? 'Email' : 'Phone'}
            </button>
          ))}
        </div>

        <Field label={channel === 'email' ? 'Company email' : 'Phone number'} error={error}>
          {channel === 'email' ? (
            <Input
              type="email"
              placeholder="you@company.in"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              aria-invalid={!!error}
              autoFocus
            />
          ) : (
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-tertiary font-mono pointer-events-none select-none">
                +91
              </span>
              <Input
                type="tel"
                placeholder="98765 43210"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                aria-invalid={!!error}
                className="pl-10"
                autoFocus
              />
            </div>
          )}
        </Field>

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? 'Sending OTP…' : 'Send OTP'}
        </Button>
      </form>

      <p className="text-[13px] text-tertiary text-center mt-6">
        New to Finndesk?{' '}
        <Link href="/signup" className="text-cobalt hover:text-cobalt-hover font-medium">
          Create an account
        </Link>
      </p>
    </div>
  );
}
