import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { siteConfig } from "@/config/site";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { LiquidCursorSplash } from "@/components/ui/LiquidCursorSplash";
import { ThemeClickSpark } from "@/components/ui/ThemeClickSpark";
import { MobileGlassDock } from "@/components/layout/MobileGlassDock";
import { PublicChrome } from "@/components/layout/PublicChrome";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

const isVercelPreview =
  Boolean(process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== "production";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [...siteConfig.keywords],
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} — ${siteConfig.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    images: ["/opengraph-image"],
  },
  robots: isVercelPreview
    ? { index: false, follow: false }
    : { index: true, follow: true },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('bikin_theme');if(!t){var m=document.cookie.match(/(?:^|; )bikin_theme=([^;]+)/);t=m?m[1]:'';}if(t==='white'||t==='blue'){document.documentElement.setAttribute('data-theme',t);}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      data-theme="blue"
      suppressHydrationWarning
      className={plusJakartaSans.variable}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        className="min-h-screen flex flex-col font-sans antialiased theme-transition"
        style={{
          background: "var(--bg-gradient)",
          color: "var(--text-primary)",
        }}
      >
        <ThemeProvider initialTheme="blue">
          <ScrollProgress />
          <LiquidCursorSplash />
          <ThemeClickSpark>
            <PublicChrome navbar={<Navbar />} footer={<Footer />}>
              {children}
            </PublicChrome>
            <MobileGlassDock />
          </ThemeClickSpark>
        </ThemeProvider>
      </body>
    </html>
  );
}
