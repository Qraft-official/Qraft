"use client";

import { ADSENSE_CLIENT_ID, adsenseScriptSrc, isAdsenseEligiblePath } from "@/lib/adsense";
import Script from "next/script";
import { usePathname } from "next/navigation";

/**
 * Load Auto ads only on content that passed the same review gate as manual ads.
 * The publisher meta tag remains global for ownership verification.
 */
export function AdSenseScript() {
  const pathname = usePathname();
  if (!ADSENSE_CLIENT_ID || !isAdsenseEligiblePath(pathname)) return null;

  return (
    <Script
      id="qraft-adsense"
      async
      strategy="afterInteractive"
      src={adsenseScriptSrc(ADSENSE_CLIENT_ID)}
      crossOrigin="anonymous"
    />
  );
}
