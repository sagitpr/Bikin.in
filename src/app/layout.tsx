import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { siteConfig } from "@/config/site";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { LiquidCursorSplash } from "@/components/ui/LiquidCursorSplash";
import { ThemeClickSpark } from "@/components/ui/ThemeClickSpark";
import { MobileGlassDock } from "@/components/layout/MobileGlassDock";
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
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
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
            <div className="min-h-screen flex flex-col">
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
              <MobileGlassDock />
            </div>
          </ThemeClickSpark>
        </ThemeProvider>
      </body>
    </html>
  );
}
