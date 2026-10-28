import type { Metadata } from 'next';
import './globals.css';
import AppLayout from '@/components/AppLayout';

export const metadata: Metadata = {
  title: 'Winturn Institute Management Portal',
  description: 'AI-Powered Student Fees, Teacher Payroll, and Revenue Forecasting System.',
  icons: {
    icon: '/images/bglogo.png',
    shortcut: '/images/bglogo.png',
    apple: '/images/bglogo.png',
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AppLayout>{children}</AppLayout>
      </body>
    </html>
  );
}
