import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { neon } from "@neondatabase/serverless";
import ExponairStorefront from "../../store/[slug]/exponair-storefront";

export const dynamic = "force-dynamic";

const sectionMetadata: Record<string, { title: string; description: string }> = {
  services: {
    title: "Event Planning Services in Lagos | Exponair",
    description: "Explore Exponair's event planning services in Lagos: kiddies' parties, children's birthdays, adult celebrations, weddings, corporate events, styling and rentals.",
  },
  packages: {
    title: "Event Planning Packages in Lagos | Exponair",
    description: "Compare Exponair event planning packages for children's parties, birthdays and celebrations in Lagos. Request a tailored quotation for your event.",
  },
  gallery: {
    title: "Event Decoration & Party Gallery in Lagos | Exponair",
    description: "Explore event styling, kiddies' party ideas and celebration inspiration from Exponair Events Management Limited in Lagos.",
  },
  faqs: {
    title: "Event Planning FAQs | Exponair Events Lagos",
    description: "Answers about Exponair event planning, bookings, deposits, packages, rentals and service areas in Lagos, Nigeria.",
  },
  booking: {
    title: "Book an Event Planner in Lagos | Exponair",
    description: "Start planning a birthday, kiddies' party, wedding or corporate event with Exponair Events Management Limited in Lagos.",
  },
  terms: {
    title: "Booking Terms & Conditions | Exponair Events",
    description: "Review Exponair's event booking, payment, date-change and service terms before confirming your event.",
  },
  reviews: {
    title: "Client Reviews | Exponair Events Management Lagos",
    description: "Read client experiences and reviews of Exponair's event planning, children's parties and celebrations in Lagos.",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }): Promise<Metadata> {
  const { section } = await params;
  const details = sectionMetadata[section];
  if (!details) return {};
  const url = `https://e-commerce-bhs.vercel.app/exponair/${section}`;
  return {
    metadataBase: new URL("https://e-commerce-bhs.vercel.app"),
    title: details.title,
    description: details.description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "en_NG",
      siteName: "Exponair Events Management Limited",
      title: details.title,
      description: details.description,
      url,
      images: ["/exponair/opengraph-image"],
    },
    twitter: {
      card: "summary_large_image",
      title: details.title,
      description: details.description,
      images: ["/exponair/opengraph-image"],
    },
  };
}

const pages: Record<string, "services" | "packages" | "gallery" | "faqs" | "booking" | "terms" | "reviews"> = {
  services: "services",
  packages: "packages",
  gallery: "gallery",
  faqs: "faqs",
  booking: "booking",
  terms: "terms",
  reviews: "reviews",
};

const legacy: Record<string, string> = {
  "our-story": "/exponair",
  "kiddies-parties": "/exponair/services",
  celebrations: "/exponair/services",
  weddings: "/exponair/services",
  corporate: "/exponair/services",
  rentals: "/exponair/services",
  journal: "/exponair/faqs",
};

export default async function ExponairSectionRoute({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const page = pages[section];
  if (!page) {
    if (legacy[section]) redirect(legacy[section]);
    notFound();
  }

  if (process.env.DATABASE_URL) {
    const sql = neon(process.env.DATABASE_URL);
    const records = await sql.query("SELECT id,status,access_expires_at FROM public.tenants WHERE slug='exponair-events-management' AND deleted_at IS NULL LIMIT 1");
    const tenant = records[0] as { id: string; status: string; access_expires_at: string | null } | undefined;
    if (tenant) {
      const expired = Boolean(tenant.access_expires_at && new Date(tenant.access_expires_at).getTime() <= Date.now());
      if (expired && tenant.status === "active") {
        await sql.query("UPDATE public.tenants SET status='suspended'::public.tenant_status,access_suspended_at=COALESCE(access_suspended_at,now()),updated_at=now() WHERE id=$1::uuid", [tenant.id]);
      }
      if (expired || tenant.status !== "active") {
        return <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "#09090b", color: "#f5f3ef", fontFamily: "Arial,sans-serif", textAlign: "center" }}><section style={{ maxWidth: 520 }}><p style={{ letterSpacing: ".22em", fontSize: 11, color: "#d4b15b" }}>STOREFRONT TEMPORARILY UNAVAILABLE</p><h1 style={{ fontSize: "clamp(30px,6vw,52px)", fontWeight: 500 }}>This storefront is taking a short pause.</h1><p style={{ color: "#aaa", lineHeight: 1.7 }}>The store owner is arranging access renewal. Please check back shortly.</p></section></main>;
      }
    }
  }

  return <ExponairStorefront page={page} />;
}
