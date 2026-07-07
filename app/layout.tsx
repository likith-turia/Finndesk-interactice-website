import type { Metadata } from 'next';
import { inter, ibmPlexMono } from '@/lib/fonts';
import { ThemeProvider } from '@/components/theme-provider';
import { StoreProvider } from '@/lib/store';
import { Toaster } from '@/components/ui/sonner';
import './globals.css';

export const metadata: Metadata = {
  title: 'Finndesk',
  description: 'Compliance and equity operations for Indian companies.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider
          attribute="data-theme"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <StoreProvider>
            {children}
          </StoreProvider>
          <Toaster
            position="bottom-right"
            toastOptions={{
              className: 'bg-card border border-hairline shadow-toast',
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
