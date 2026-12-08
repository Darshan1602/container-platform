import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono, Manrope } from "next/font/google";
import { SmoothScroll } from "@/components/smooth-scroll";
import { brand, contact } from "@/content/site";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://container-platform-taupe.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${brand.name} — Global shipping & logistics`,
    template: `%s · ${brand.name}`,
  },
  description: brand.tagline,
  applicationName: brand.name,
  keywords: [
    "shipping",
    "logistics",
    "ocean freight",
    "air freight",
    "container",
    "cargo tracking",
  ],
  authors: [{ name: brand.name }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: brand.name,
    title: `${brand.name} — Global shipping & logistics`,
    description: brand.tagline,
    images: [
      {
        url: "/images/port-aerial.jpg",
        width: 1600,
        height: 1067,
        alt: "Aerial view of a container port",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${brand.name} — Global shipping & logistics`,
    description: brand.tagline,
    images: ["/images/port-aerial.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "/",
  },
};

export const viewport: Viewport = {
  themeColor: "#060b14",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: brand.name,
  description: brand.tagline,
  email: contact.email,
  telephone: contact.phone,
  address: {
    "@type": "PostalAddress",
    streetAddress: contact.address,
  },
  url: siteUrl,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${manrope.variable} ${jetbrains.variable}`}
    >
      <head>
        <link rel="preload" href="/models/container-ship-lod2.glb" as="fetch" crossOrigin="anonymous" />
        <link rel="preload" href="/textures/waternormals.jpg" as="image" />
        <link rel="preload" href="/basis/basis_transcoder.wasm" as="fetch" crossOrigin="anonymous" />
        <noscript>
          <style>{`[data-split]{opacity:1!important}`}</style>
        </noscript>
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
