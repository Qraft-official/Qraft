"use client";

import { ADSENSE_CLIENT_ID, adsenseScriptSrc, isAdsenseEligiblePath } from "@/lib/adsense";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Load Auto ads only on content that passed the same review gate as manual ads.
 * The publisher meta tag remains global for ownership verification.
 */
export function AdSenseScript() {
  const pathname = usePathname();
  const eligible = Boolean(ADSENSE_CLIENT_ID) && isAdsenseEligiblePath(pathname);
  const wasEligible = useRef(eligible);

  useEffect(() => {
    // AdSense's runtime can survive a client-side unmount. A full document
    // navigation is the reliable boundary when leaving monetized content.
    if (wasEligible.current && !eligible) {
      window.location.reload();
      return;
    }
    wasEligible.current = eligible;
  }, [eligible]);

  if (!eligible) return null;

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
