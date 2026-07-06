import Link from "next/link";
import AuthShell from "@/components/auth/auth-shell";
import OtpAuthForm from "@/components/auth/otp-auth-form";

export default function SignupPage() {
  return (
    <AuthShell>
      <OtpAuthForm mode="signup" />
      <p className="mt-6 text-center text-sm text-[var(--fd-ink-3)]">
        Already have an account?{" "}
        <Link href="/login" className="text-[var(--ds-text-link)] hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
