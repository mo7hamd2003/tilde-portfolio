import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  // the address link previews point to
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://techtilde.com"),
  title: "TechTilde | Websites, web apps and custom software",
  description:
    "TechTilde is a software studio building websites, web applications, custom software and UI/UX design for businesses, in English and Arabic.",
  openGraph: {
    title: "TechTilde | Software studio",
    description: "Websites, web apps and custom software, built by the developers you talk to.",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#141619", width: "device-width", initialScale: 1 };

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
        {/* Decide before first paint whether the intro plays: once per session, never with
            reduced motion or on a link to a section. If the app hasn't started after
            4 seconds, show the plain page. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var s=document.documentElement.dataset,h=location.hash,seen=false;s.js='';try{seen=!!sessionStorage.getItem('tt-intro-seen')}catch(e){}s.intro=(seen||(h&&h!=='#top')||matchMedia('(prefers-reduced-motion: reduce)').matches)?'skip':'play';setTimeout(function(){if(!('ready' in s)){delete s.js;s.intro='skip'}},4000)}catch(e){}",
          }}
        />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-lime focus:px-4 focus:py-2 focus:text-ink">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
