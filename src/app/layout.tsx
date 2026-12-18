import type { Metadata } from 'next';
import { IconAssetProvider } from '@/components/icons/IconAssetContext';
import { LanguageProvider } from '@/lib/i18n';
import './globals.css';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : 'http://localhost:3000');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'SHD BUILD LAB | The Division 2 Build Editor',
  description:
    'The Division 2（ディビジョン2）の装備・武器・スキル・SHDウォッチ・熟練度を組み合わせて、ブランド/ギアセットボーナスや実戦DPSをリアルタイム計算・URL共有できるNext.js製ビルドエディタ。',
  other: {
    'darkreader-lock': '',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="dark" suppressHydrationWarning>
      <body
        className="shd-grid-bg antialiased selection:bg-[#ff6b00]/30 selection:text-white"
        suppressHydrationWarning
      >
        <LanguageProvider>
          <IconAssetProvider>{children}</IconAssetProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
