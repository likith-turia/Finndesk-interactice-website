const PERSONAL_EMAIL_DOMAINS = [
  "gmail.com",
  "yahoo.com",
  "outlook.com",
  "hotmail.com",
  "icloud.com",
  "aol.com",
  "protonmail.com",
  "live.com",
];

export function isBusinessEmail(email: string): boolean {
  const domain = email.split("@")[1]?.toLowerCase().trim();
  if (!domain) return false;
  return !PERSONAL_EMAIL_DOMAINS.includes(domain);
}

export const MOCK_OTP_LENGTH = 4;

export function verifyMockOtp(otp: string): boolean {
  return otp.length === MOCK_OTP_LENGTH;
}

const SESSION_KEY = "finndesk_mock_session";

export function setMockSession(identifier: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SESSION_KEY, identifier);
}

export function getMockSession(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(SESSION_KEY);
}

export function clearMockSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_KEY);
}
