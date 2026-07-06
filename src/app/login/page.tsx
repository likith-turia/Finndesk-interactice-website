import Link from "next/link";
import AuthShell from "@/components/auth/auth-shell";
import OtpAuthForm from "@/components/auth/otp-auth-form";

export default function LoginPage() {
  return (
    <AuthShell>
      <OtpAuthForm mode="login" />
      <p className="mt-6 text-center text-sm text-[var(--fd-ink-3)]">
        New to Finndesk?{" "}
        <Link href="/signup" className="text-[var(--ds-text-link)] hover:underline">
          Sign up
        </Link>
      </p>
    </AuthShell>
  );
}
