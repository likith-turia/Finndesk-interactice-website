'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/form-field';

type FormState = { companyName: string; email: string; phone: string };
type FormErrors = Partial<Record<keyof FormState, string>>;
const INITIAL_STATE: FormState = { companyName: '', email: '', phone: '' };

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = React.useState<FormState>(INITIAL_STATE);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [submitting, setSubmitting] = React.useState(false);

  function validate(): boolean {
    const next: FormErrors = {};
    if (!form.companyName.trim()) next.companyName = 'Enter your company name';
    if (!form.email.trim()) next.email = 'Enter your company email';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email';
    if (!form.phone.trim()) next.phone = 'Enter a phone number';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 400));
    setSubmitting(false);
    sessionStorage.setItem('finndesk-signup-draft', JSON.stringify(form));
    router.push(`/verify?target=${encodeURIComponent(form.email.trim())}&mode=signup`);
  }

  return (
    <div className="w-full max-w-[420px] bg-card border border-hairline rounded-lg px-7 py-8">
      {/* Eyebrow */}
      <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-cobalt mb-3">
        Get started
      </p>

      <h1 className="text-[22px] font-medium text-primary tracking-[-0.014em] leading-snug mb-1">
        Create your account
      </h1>
      <p className="text-[13px] text-secondary mb-6">
        OTP sent to your company email — no password, ever.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Company name" required error={errors.companyName}>
          <Input
            placeholder="Ashira Foods Private Limited"
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            aria-invalid={!!errors.companyName}
            autoFocus
          />
        </Field>

        <Field label="Company email" required error={errors.email}>
          <Input
            type="email"
            placeholder="you@company.in"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            aria-invalid={!!errors.email}
          />
        </Field>

        <Field label="Phone number" required error={errors.phone}>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-tertiary font-mono pointer-events-none select-none">
              +91
            </span>
            <Input
              type="tel"
              placeholder="98765 43210"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              aria-invalid={!!errors.phone}
              className="pl-10"
            />
          </div>
        </Field>

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? 'Sending OTP…' : 'Send OTP'}
        </Button>
      </form>

      <p className="text-[13px] text-tertiary text-center mt-6">
        Already have an account?{' '}
        <Link href="/login" className="text-cobalt hover:text-cobalt-hover font-medium">
          Log in
        </Link>
      </p>
    </div>
  );
}
