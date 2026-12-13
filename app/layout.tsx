import type { Metadata } from "next";
import "./globals.css";

const verification = {
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
  ...(process.env.BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } } : {}),
};

export const metadata: Metadata = {
  metadataBase: new URL("https://e-commerce-bhs.vercel.app"),
  title: "BLUEHAVEN STUDIOS — Commerce Control Centre",
  description: "The BlueHaven Studios commerce platform control centre.",
  ...(Object.keys(verification).length ? { verification } : {}),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-NG"><body>{children}</body></html>;
}
