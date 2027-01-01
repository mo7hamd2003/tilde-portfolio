import type { Metadata, Viewport } from "next";
import "./globals.css";
import { pages } from "@/content/site";
import { LEGACY } from "@/lib/routes";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Shell } from "@/components/Shell";

export const metadata: Metadata = {
  // the address link previews point to
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://techtilde.com"),
  title: { default: pages.home.title, template: "%s | TechTilde" },
  description: pages.home.description,
  openGraph: { type: "website", siteName: "TechTilde" },
};

export const viewport: Viewport = { themeColor: "#141619", width: "device-width", initialScale: 1 };

// Runs before first paint. Sends links to the old one-page sections to their new pages, and
// decides whether the intro plays: on the home page only, once per session (or when asked
// for again), never with reduced motion. If the app hasn't started after 4 seconds, show
// the plain page.
const BOOT = `try{var d=document.documentElement.dataset,h=location.hash,home=location.pathname==='/',to=${JSON.stringify(LEGACY)}[h];
if(home&&to)location.replace(to);
d.js='';var seen=false,again=false;
try{seen=!!sessionStorage.getItem('tt-intro-seen');if(home){again=!!sessionStorage.getItem('tt-intro-replay');sessionStorage.removeItem('tt-intro-replay')}}catch(e){}
d.intro=home&&(again||!(seen||(h&&h!=='#top')||matchMedia('(prefers-reduced-motion: reduce)').matches))?'play':'skip';
setTimeout(function(){if(!('ready' in d)){delete d.js;d.intro='skip'}},4000)}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-lime focus:px-4 focus:py-2 focus:text-ink">
          Skip to content
        </a>
        <Shell />
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
