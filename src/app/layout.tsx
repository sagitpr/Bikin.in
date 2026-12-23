import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Plus_Jakarta_Sans } from "next/font/google";
import { siteConfig } from "@/config/site";
import {
  ThemeProvider,
  type ThemeMode,
} from "@/components/providers/ThemeProvider";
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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const savedTheme = cookieStore.get("bikin_theme")?.value;
  const initialTheme: ThemeMode = savedTheme === "white" ? "white" : "blue";

  return (
    <html
      lang="id"
      data-theme={initialTheme}
      className={plusJakartaSans.variable}
    >
      <body
        className="min-h-screen flex flex-col font-sans antialiased theme-transition"
        style={{
          background: "var(--bg-gradient)",
          color: "var(--text-primary)",
        }}
      >
        <ThemeProvider initialTheme={initialTheme}>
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
