import "./globals.css";
import { Young_Serif, Figtree } from "next/font/google";

/* ---------------------------------------------------------------------------
   Fonts
   - Young Serif: display (headlines). Single weight, so never use font-bold.
   - Figtree: body and UI (variable weight).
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

/* ---------------------------------------------------------------------------
   Metadata
   Set NEXT_PUBLIC_SITE_URL in your env (e.g. https://drinkhealthy.ng).
   Do not publish claims (cold-pressed, no added sugar, etc.) in titles or
   descriptions unless the business confirms they are true.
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
  keywords: [
    "fresh juice Lagos",
    "wellness drinks Lagos",
    "juice delivery Lagos",
    "event drinks Lagos",
    "Drink Healthy",
  ],
  openGraph: {
    type: "website",
    locale: "en_NG",
    siteName: "Drink Healthy",
    title: "Drink Healthy | Fresh juice, made in Lagos",
    description:
      "Fresh juices and wellness drinks, made fresh in Lagos. Home and event orders available.",
    url: "/",
    // Add a 1200x630 image at /public/og.jpg
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Drink Healthy juices" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Drink Healthy | Fresh juice, made in Lagos",
    description:
      "Fresh juices and wellness drinks, made fresh in Lagos. Home and event orders available.",
    images: ["/og.jpg"],
  },
  // Add favicon files to /app (icon.png / apple-icon.png) or configure icons here.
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
   - <main id="main"> wraps every page. Pages should not render their own <main>.
   - Header, CartDrawer and Footer go where marked once those components exist.
   --------------------------------------------------------------------------- */
export default function RootLayout({ children }) {
  return (
    <html
      lang="en-NG"
      className={`${youngSerif.variable} ${figtree.variable}`}
    >
      <body className="font-body bg-pith text-ink antialiased">
        <a href="#main" className="skip-link">
          Skip to content
        </a>

        {/* <Header /> */}

        <main id="main">{children}</main>

        {/* <Footer /> */}
        {/* <CartDrawer /> */}
      </body>
    </html>
  );
}