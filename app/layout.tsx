import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Manrope } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/layout/Providers";
import { Footer } from "@/components/layout/Footer";
import { JsonLd } from "@/components/seo/JsonLd";
import { isProduction, site } from "@/lib/site";
import { company } from "@/lib/business";
import { BrandSprite } from "@/components/brand/BrandSprite";
import { centre, deliveryTerms } from "@/lib/delivery";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument", display: "swap" });

const description = "Getränkeservice Schake & Volz liefert Mineralwasser, regionale Biere, Limonaden, Säfte und Wein in Bayreuth und Umgebung. Lieferung ab drei Kästen, in Bayreuth für 2,50 €, bis an den Wunschort getragen.";
const defaultTitle = "Getränkeservice & Getränkelieferdienst Bayreuth | Schake & Volz";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: defaultTitle,
    template: "%s | Schake & Volz Getränkeservice",
  },
  description,
  applicationName: company.brand,
  // Vorschau-/Staging-Umgebungen dürfen nicht indexiert werden
  robots: isProduction ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: {
    type: "website",
    locale: "de_DE",
    siteName: company.brand,
    title: defaultTitle,
    description,
    url: "/",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: `${company.brand} – Getränkelieferung in Bayreuth` }],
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

/**
 * Unternehmen als LocalBusiness. Bewusst ohne: Bewertungen (nicht belegt), Öffnungszeiten (kein Ladengeschäft,
 * telefonische Zeiten noch offen), Umsatzsteuer-ID (nicht geliefert), Social-Profile (noch nicht eingerichtet).
 */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${site.url}/#business`,
  name: company.brand,
  legalName: company.legalName,
  description: "Getränkelieferdienst für Privatkunden, Unternehmen, Vereine und Gastronomie in Bayreuth und Umgebung.",
  url: `${site.url}/`,
  image: `${site.url}/og.jpg`,
  ...(company.logo ? { logo: `${site.url}${company.logo}` } : {}),
  telephone: company.phone.international,
  email: company.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: company.address.street,
    postalCode: company.address.postalCode,
    addressLocality: company.address.city,
    addressRegion: company.address.region,
    addressCountry: company.address.country,
  },
  identifier: { "@type": "PropertyValue", propertyID: "Handelsregister", value: `${company.register.court}, ${company.register.number}` },
  areaServed: [
    { "@type": "City", name: "Bayreuth" },
    { "@type": "GeoCircle", geoMidpoint: { "@type": "GeoCoordinates", latitude: centre.lat, longitude: centre.lng }, geoRadius: String(deliveryTerms.radius.km * 1000) },
  ],
  paymentAccepted: "Barzahlung, Rechnung",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${manrope.variable} ${instrument.variable}`}>
      <body>
        <BrandSprite />
        <JsonLd data={jsonLd} />
        <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", "@id": `${site.url}/#website`, url: `${site.url}/`, name: company.brand, inLanguage: "de-DE", publisher: { "@id": `${site.url}/#business` } }} />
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
