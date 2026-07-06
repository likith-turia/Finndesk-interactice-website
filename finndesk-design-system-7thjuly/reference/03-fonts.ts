/**
 * Finndesk font setup
 * -------------------
 * Drop this into your app/layout.tsx (or import into it).
 * Uses next/font/google — no external CSS needed.
 *
 * Inter is our UI face. IBM Plex Mono handles all identifiers,
 * dates, ₹ amounts, and numeric content.
 *
 * The CSS variables are consumed by tokens.css via var(--font-inter)
 * and var(--font-ibm-plex-mono).
 */

import { Inter, IBM_Plex_Mono } from 'next/font/google';

export const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
  weight: ['400', '500', '600', '700'],
});

export const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-ibm-plex-mono',
  weight: ['400', '500', '600'],
});

// ---------------------------------------------------------------
// Usage in app/layout.tsx:
// ---------------------------------------------------------------
//
// import { inter, ibmPlexMono } from '@/lib/fonts';
// import './globals.css';
// import { ThemeProvider } from 'next-themes';
//
// export default function RootLayout({ children }: { children: React.ReactNode }) {
//   return (
//     <html
//       lang="en"
//       className={`${inter.variable} ${ibmPlexMono.variable}`}
//       suppressHydrationWarning
//     >
//       <body>
//         <ThemeProvider
//           attribute="data-theme"
//           defaultTheme="light"
//           enableSystem
//           disableTransitionOnChange
//         >
//           {children}
//         </ThemeProvider>
//       </body>
//     </html>
//   );
// }
