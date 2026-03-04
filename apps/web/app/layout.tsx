import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "LeadKit — Lead Scoring for Indie Developers",
    template: "%s | LeadKit",
  },
  description:
    "Real-time lead scoring for indie developers. Score every trial user, get Slack alerts when leads go hot, and convert 34% more trials. $9/mo alternative to HubSpot.",
  metadataBase: new URL("https://leadkit.io"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://leadkit.io",
    siteName: "LeadKit",
    title: "LeadKit — Lead Scoring for Indie Developers",
    description:
      "Real-time lead scoring for indie developers. $9/mo alternative to HubSpot.",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "LeadKit — Lead Scoring for Indie Developers",
    description: "Real-time lead scoring. $9/mo alternative to HubSpot.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "LeadKit",
  url: "https://leadkit.io",
  description:
    "Real-time lead scoring for indie developers. $9/mo alternative to HubSpot.",
  logo: "https://leadkit.io/logo.png",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <html lang="en" className="dark">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className={inter.className}>{children}</body>
    </html>
  );
}
