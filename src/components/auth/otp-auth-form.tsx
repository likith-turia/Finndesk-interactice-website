"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { isBusinessEmail, verifyMockOtp, setMockSession } from "@/lib/auth-mock";

type Props = {
  mode: "signup" | "login";
};

export default function OtpAuthForm({ mode }: Props) {
  const router = useRouter();
  const [step, setStep] = useState<"details" | "otp">("details");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBusinessEmail(email)) {
      setError("Please use your business email — personal email domains (Gmail, Yahoo, etc.) aren't accepted.");
      return;
    }
    if (phone.trim().length < 8) {
      setError("Please enter a valid phone number.");
      return;
    }
    setError(null);
    setStep("otp");
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyMockOtp(otp)) {
      setError("Enter the 4-digit code.");
      return;
    }
    setMockSession(email);
    router.push("/dashboard");
  };

  if (step === "otp") {
    return (
      <form onSubmit={handleVerifyOtp} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-lg font-semibold text-[var(--fd-ink)]">Enter the code</h2>
          <p className="text-sm text-[var(--fd-ink-3)]">
            We sent a 4-digit code to {email}. (Prototype: any 4 digits work.)
          </p>
        </div>
        <InputOTP maxLength={4} value={otp} onChange={setOtp} containerClassName="justify-start">
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
          </InputOTPGroup>
        </InputOTP>
        {error && <p className="text-sm text-[var(--ds-text-error)]">{error}</p>}
        <Button type="submit" className="w-full">
          Verify &amp; continue
        </Button>
        <button
          type="button"
          onClick={() => setStep("details")}
          className="text-sm text-[var(--fd-ink-3)] hover:text-[var(--fd-ink)] underline underline-offset-4 self-start"
        >
          Use a different email or phone
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSendOtp} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <h2 className="text-lg font-semibold text-[var(--fd-ink)]">
          {mode === "signup" ? "Create your account" : "Welcome back"}
        </h2>
        <p className="text-sm text-[var(--fd-ink-3)]">
          {mode === "signup"
            ? "Sign up with your business email — no password needed."
            : "Log in with your business email or phone."}
        </p>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">Business email</Label>
        <Input
          id="email"
          type="email"
          placeholder="you@yourcompany.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="phone">Phone number</Label>
        <Input
          id="phone"
          type="tel"
          placeholder="+91 98765 43210"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />
      </div>
      {error && <p className="text-sm text-[var(--ds-text-error)]">{error}</p>}
      <Button type="submit" className="w-full">
        Send OTP
      </Button>
    </form>
  );
}
