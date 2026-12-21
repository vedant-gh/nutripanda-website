"use client";

import Script from "next/script";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useIsLiveSite } from "@/lib/utils/live-site";
import { META_PIXEL_ID, isMetaSensitivePath } from "@/lib/meta/pixel";

const VALID_PIXEL_ID = /^\d{5,20}$/.test(META_PIXEL_ID);

declare global {
  interface Window {
    __npMetaLastPageView?: string;
  }
}

// Loads the Meta Pixel on public pages and records one PageView per route.
// Nothing is injected on checkout, order confirmation or account pages.
//
// The inline snippet records the PageView for the page where the pixel first
// loads; the effect records later client-side navigations. Both write the
// path to window.__npMetaLastPageView so a page is never counted twice.
export default function MetaPixel() {
  const pathname = usePathname();
  const isLive = useIsLiveSite();
  const isSensitive = isMetaSensitivePath(pathname);

  useEffect(() => {
    if (!VALID_PIXEL_ID || isSensitive) return;
    if (typeof window.fbq !== "function") return; // snippet will handle it
    if (window.__npMetaLastPageView === pathname) return;
    window.__npMetaLastPageView = pathname;
    window.fbq("track", "PageView");
  }, [pathname, isSensitive]);

  if (!isLive || !VALID_PIXEL_ID || isSensitive) return null;

  return (
    <Script id="meta-pixel" strategy="lazyOnload">
      {`
        !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
        n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
        document,'script','https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', '${META_PIXEL_ID}');
        if (window.__npMetaLastPageView !== window.location.pathname) {
          window.__npMetaLastPageView = window.location.pathname;
          fbq('track', 'PageView');
        }
      `}
    </Script>
  );
}
