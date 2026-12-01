import type { Metadata } from "next";
import { DM_Sans, Instrument_Serif } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const sans = DM_Sans({
  variable: "--font-drop-sans",
  subsets: ["latin"],
});

const display = Instrument_Serif({
  variable: "--font-drop-display",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: {
    default: "Drop",
    template: "%s · Drop",
  },
  description: "Drop — clothing storefront (foundation)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`}>
      <body>
        <div className="shell">
          <SiteHeader />
          <main className="shell__main">{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
