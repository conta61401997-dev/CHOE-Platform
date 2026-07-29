import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CHOE Platform',
  description: 'Plataforma de estudos com IA e RBAC',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
