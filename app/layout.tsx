import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Manrope } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/layout/Providers";
import { Footer } from "@/components/layout/Footer";
import { JsonLd } from "@/components/seo/JsonLd";
import { deliveryAreas, isProduction, site } from "@/lib/site";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument", display: "swap" });

const description = "Schake's Bier liefert Mineralwasser, regionale Biere, Limonaden, Säfte und Wein in Bayreuth und Umgebung – für Privatkunden, Unternehmen und Gastronomie. Bestellung telefonisch oder per E-Mail.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Schake's Bier | Getränkelieferdienst in Bayreuth",
    template: "%s | Schake's Bier Bayreuth",
  },
  description,
  applicationName: "Schake's Bier",
  // Vorschau-/Staging-Umgebungen dürfen nicht indexiert werden
  robots: isProduction ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: {
    type: "website",
    locale: "de_DE",
    siteName: "Schake's Bier",
    title: "Schake's Bier | Getränkelieferdienst in Bayreuth",
    description,
    url: "/",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Schake's Bier – Getränkeheimdienst Bayreuth" }],
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#F6F3ED",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Bewusst ohne aggregateRating/review: Bewertungen sind nicht belegt (siehe docs/SEO-MIGRATION.md)
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Store",
  "@id": `${site.url}/#business`,
  name: site.name,
  legalName: site.legalName,
  description: "Getränkeheimdienst und Getränkehandel in Bayreuth – Lieferung für Privatkunden, Unternehmen und Gastronomie.",
  url: `${site.url}/`,
  image: `${site.url}/og.jpg`,
  telephone: site.phone.international,
  email: site.email,
  founder: { "@type": "Person", name: site.owner },
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.street,
    postalCode: site.address.postalCode,
    addressLocality: site.address.city,
    addressRegion: site.address.region,
    addressCountry: site.address.country,
  },
  areaServed: [...new Set(deliveryAreas.map((a) => a.name))].map((name) => ({ "@type": "City", name })),
  openingHoursSpecification: site.hours.map((h) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: h.schema, opens: h.open, closes: h.close })),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${manrope.variable} ${instrument.variable}`}>
      <body>
        {/* Ohne JavaScript bleiben per Scroll eingeblendete Inhalte sichtbar */}
        <noscript>
          <style>{`[style*="opacity:0"]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <JsonLd data={jsonLd} />
        <Providers>
          <main id="main" className="min-h-[60vh]">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
