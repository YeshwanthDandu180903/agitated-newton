import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Field Salesperson Tracking & Management Admin',
  description: 'Live field tracking, garage visit verification, petrol reimbursement, and lead management',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
