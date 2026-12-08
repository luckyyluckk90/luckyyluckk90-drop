import type { Metadata } from "next";
import { Manrope, Syne } from "next/font/google";
import { SessionGuard } from "@/components/session-guard";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { isAuthenticated } from "@/lib/auth";
import "./globals.css";

const sans = Manrope({
  variable: "--font-drop-sans",
  subsets: ["latin"],
});

const display = Syne({
  variable: "--font-drop-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "Drop",
    template: "%s · Drop",
  },
  description: "Drop — forma ve giyim mağazası",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const signedIn = await isAuthenticated();

  return (
    <html lang="tr" className={`${sans.variable} ${display.variable}`}>
      <body>
        <div className="shell">
          <SessionGuard signedIn={signedIn} />
          <SiteHeader />
          <main className="shell__main">{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
