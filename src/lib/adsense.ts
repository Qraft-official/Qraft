import { isAdsenseContentPath } from "@/lib/public-routes";

/** Public publisher ID for the current site owner. Keep account changes explicit in source. */
export const ADSENSE_CLIENT_ID = "ca-pub-1804026633079945";

/** In-feed units are account-specific. Leave disabled until the new account supplies a slot ID. */
export const ADSENSE_INFEED_SLOT = "";
export const ADSENSE_INFEED_FORMAT = "fluid";
export const ADSENSE_INFEED_LAYOUT_KEY = "-h6-3+1f-3d+2z";
/** Insert one Google in-feed unit after every N posts. Never before the first post. */
export const ADSENSE_INFEED_EVERY = 8;

export function shouldInsertInFeedAd(index: number, totalPosts: number, every = ADSENSE_INFEED_EVERY) {
  if (totalPosts < every || every < 1) return false;
  if (index < 0) return false;
  return (index + 1) % every === 0;
}

export function isGoogleInFeedPath(pathname: string | null | undefined) {
  return isAdsenseEligiblePath(pathname);
}

/** Auto ads and manual units share one route-level safety gate. */
export function isAdsenseEligiblePath(pathname: string | null | undefined) {
  return isAdsenseContentPath(pathname);
}

/** Google AdSense site preview loads the site in an iframe from these origins. */
export const ADSENSE_FRAME_ANCESTORS = [
  "'self'",
  "https://google.com",
  "https://www.google.com",
  "https://*.google.com",
  "https://adsense.google.com",
  "https://*.google.co.jp",
  "https://googleads.g.doubleclick.net",
  "https://*.doubleclick.net",
  "https://*.googlesyndication.com",
  "https://tpc.googlesyndication.com",
  "https://*.googleadservices.com",
  "https://partner.googleadservices.com",
].join(" ");

export const ADSENSE_FRAME_ANCESTORS_CSP = `frame-ancestors ${ADSENSE_FRAME_ANCESTORS}`;

export function adsenseScriptSrc(clientId: string) {
  return `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
}

