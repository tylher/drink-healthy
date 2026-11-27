import "./globals.css";
import { Young_Serif, Figtree, Courier_Prime, Caveat } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { Suspense } from "react";

/* ---------------------------------------------------------------------------
   Fonts
   - Young Serif: display (headlines). Single weight, so never use font-bold.
   - Figtree: body and UI (variable weight).
   - Courier Prime and Caveat: used only by the ingredients receipt and event ticket.
   "latin-ext" is included so the Naira sign (₦) renders in the web fonts.
   The CSS variable names must match the ones used in globals.css.
   --------------------------------------------------------------------------- */
const youngSerif = Young_Serif({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  display: "swap",
  variable: "--font-young-serif",
});

const figtree = Figtree({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-figtree",
});

const courierPrime = Courier_Prime({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-courier-prime",
});

const caveat = Caveat({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-caveat",
});

/* ---------------------------------------------------------------------------
   Metadata
   Set NEXT_PUBLIC_SITE_URL in your env (e.g. https://drinkhealthy.ng).
   Do not publish claims in titles or descriptions unless the business confirms
   they are true.
   --------------------------------------------------------------------------- */
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Drink Healthy | Fresh juice, made in Lagos",
    template: "%s | Drink Healthy",
  },
  description:
    "Fresh juices and wellness drinks, made fresh in Lagos. Order online for your home, or request a custom order for your event.",
  applicationName: "Drink Healthy",
  keywords: ["fresh juice Lagos", "wellness drinks Lagos", "juice delivery Lagos", "event drinks Lagos", "Drink Healthy"],
  openGraph: {
    type: "website",
    locale: "en_NG",
    siteName: "Drink Healthy",
    title: "Drink Healthy | Fresh juice, made in Lagos",
    description: "Fresh juices and wellness drinks, made fresh in Lagos. Home and event orders available.",
    url: "/",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Drink Healthy juices" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Drink Healthy | Fresh juice, made in Lagos",
    description: "Fresh juices and wellness drinks, made fresh in Lagos. Home and event orders available.",
    images: ["/og.jpg"],
  },
  // The favicon is app/icon.svg (the Drink Healthy mark). Add apple-icon.png for iOS.
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#8A1F45", // beet-600, tints the mobile browser bar
};

/* ---------------------------------------------------------------------------
   Root layout
   - Font variables are set on <html> so globals.css can read them at :root.
   - The skip link is the first focusable element.
   - SiteHeader floats above every page (it hides itself on /admin).
   - <main id="main"> wraps every page. Pages should not render their own <main>.
   - SiteFooter closes every page (it hides itself on /admin).
   --------------------------------------------------------------------------- */
export default function RootLayout({ children }) {
  return (
    <html lang="en-NG" className={`${youngSerif.variable} ${figtree.variable} ${courierPrime.variable} ${caveat.variable}`}>
      <body className="font-body bg-pith text-ink antialiased">
        <a href="#main" className="skip-link">
          Skip to content
        </a>

        <Suspense fallback={<div className="h-20" aria-hidden="true" />}>
          <SiteHeader />
        </Suspense>

        <main id="main">{children}</main>

        <Suspense fallback={null}>
          <SiteFooter />
        </Suspense>
      </body>
    </html>
  );
}