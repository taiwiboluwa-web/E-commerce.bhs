import type { Metadata } from "next";
import ExponairStorefront from "../store/[slug]/exponair-storefront";
import { neon } from "@neondatabase/serverless";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL("https://e-commerce-bhs.vercel.app"),
  title: "Event Planners in Lagos | Exponair Events Management Limited",
  description: "Looking for event planners in Lagos? Exponair plans kids' parties, children's birthdays, weddings, corporate events and beautiful celebrations across Lagos, Nigeria.",
  keywords: [
    "event planners in Lagos",
    "kids event planners in Lagos",
    "children's party planners Lagos",
    "kiddies event planning",
    "birthday party planners in Lagos",
    "event planners in Nigeria",
    "kiddies party planners in Lagos",
    "children's birthday decoration Lagos",
    "luxury kiddies birthday celebrations",
    "adult birthday event planners Lagos",
    "wedding and proposal decoration Lagos",
    "corporate event planners Lagos",
    "event rentals Lagos",
    "event styling and coordination Nigeria",
  ],
  alternates: { canonical: "https://e-commerce-bhs.vercel.app/exponair" },
  openGraph: {
    siteName: "Exponair Events Management Limited",
    title: "Event Planners in Lagos | Exponair Events",
    description: "Kiddies' parties, children's birthdays, social celebrations, weddings, corporate events and event rentals in Lagos, Nigeria.",
    url: "https://e-commerce-bhs.vercel.app/exponair",
    type: "website",
    locale: "en_NG",
    images: [{
      url: "https://e-commerce-bhs.vercel.app/exponair/opengraph-image",
      secureUrl: "https://e-commerce-bhs.vercel.app/exponair/opengraph-image",
      width: 1200,
      height: 630,
      type: "image/png",
      alt: "Exponair Events Management Limited — event planning in Lagos",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Event Planners in Lagos | Exponair Events",
    description: "Kiddies' parties, social celebrations, weddings, corporate events and event rentals in Lagos.",
    images: [{
      url: "https://e-commerce-bhs.vercel.app/exponair/opengraph-image",
      alt: "Exponair Events Management Limited",
    }],
  },
};

export default async function ExponairPage() {
  if (process.env.DATABASE_URL) {
    const sql = neon(process.env.DATABASE_URL);
    const records = await sql.query("SELECT id,status,access_expires_at FROM public.tenants WHERE slug='exponair-events-management' AND deleted_at IS NULL LIMIT 1");
    const tenant = records[0] as {id:string;status:string;access_expires_at:string|null}|undefined;
    if (tenant) {
      const expired = Boolean(tenant.access_expires_at && new Date(tenant.access_expires_at).getTime() <= Date.now());
      if (expired && tenant.status === "active") {
        await sql.query("UPDATE public.tenants SET status='suspended'::public.tenant_status,access_suspended_at=COALESCE(access_suspended_at,now()),updated_at=now() WHERE id=$1::uuid", [tenant.id]);
      }
      if (expired || tenant.status !== "active") {
        return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"#09090b",color:"#f5f3ef",fontFamily:"Arial,sans-serif",textAlign:"center"}}><section style={{maxWidth:520}}><p style={{letterSpacing:".22em",fontSize:11,color:"#d4b15b"}}>STOREFRONT TEMPORARILY UNAVAILABLE</p><h1 style={{fontSize:"clamp(30px,6vw,52px)",fontWeight:500}}>This storefront is taking a short pause.</h1><p style={{color:"#aaa",lineHeight:1.7}}>The store owner is arranging access renewal. Please check back shortly.</p></section></main>;
      }
    }
  }
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": "https://e-commerce-bhs.vercel.app/exponair#business",
    "name": "Exponair Events Management Limited",
    "url": "https://e-commerce-bhs.vercel.app/exponair",
    "telephone": "+2348023387671",
    "description": "Professional event planning and management in Lagos, Nigeria, including kiddies' parties, children's birthday celebrations, adult celebrations, weddings, corporate events, event styling and rentals.",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Lagos",
      "addressCountry": "NG"
    },
    "areaServed": [
      { "@type": "City", "name": "Lagos" },
      { "@type": "Country", "name": "Nigeria" }
    ],
    "knowsAbout": [
      "Event planners in Lagos",
      "Kids event planners in Lagos",
      "Children's party planning",
      "Kiddies event planning",
      "Birthday party planning",
      "Wedding planning",
      "Corporate event planning",
      "Event styling and rentals"
    ],
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Event planning services",
      "itemListElement": [
        { "@type": "OfferCatalog", "name": "Kiddies and children's birthday parties" },
        { "@type": "OfferCatalog", "name": "Adult birthday celebrations" },
        { "@type": "OfferCatalog", "name": "Wedding and proposal planning" },
        { "@type": "OfferCatalog", "name": "Corporate events and brand experiences" },
        { "@type": "OfferCatalog", "name": "Event styling and rentals" }
      ]
    }
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
    <ExponairStorefront />
  </>;
}
