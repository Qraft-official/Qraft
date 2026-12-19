const OFFICIAL_PROBLEM_IDS = [
  "grid-shortest-routes",
  "reverse-three-digit-number",
  "square-difference-sequence",
  "triangles-on-six-points",
  "midpoints-triangle-area",
  "fixed-base-moving-point-area",
  "rectangles-in-two-by-three-grid",
  "count-digit-seven",
  "cube-net-opposite-face",
  "isosceles-inner-segment-angle",
  "not-multiple-three-five",
  "arrange-five-nonadjacent",
  "three-digit-even-without-repeat",
  "toggle-lamps-perfect-squares",
  "nine-coins-two-weighings",
  "one-less-than-lcm",
  "missing-score-from-average",
  "three-people-truth-liar",
  "choose-two-different-row-column",
  "clock-angle-three-twenty",
  "painted-cube-two-faces",
  "grid-path-avoid-center",
  "odd-cycle-two-coloring",
  "make-twenty-four-four-cards",
  "move-one-matchstick-equation",
  "two-stage-delivery",
  "workshop-four-slots",
  "two-stamps-given-blue",
  "river-garden-gate",
  "courtyard-diagonal-banner",
  "cabinet-delivery-code",
  "charging-break-order",
  "four-panel-toggle",
  "library-bell-overlap",
  "coin-stop-at-head",
  "exhibit-adjacent-colors",
  "repair-ribbons",
  "workshop-output-recurrence",
  "sample-box-interview",
  "dice-return-token",
  "two-dice-sum-seven",
  "trailing-zeros-fifty-factorial",
  "round-robin-fifteen-games",
  "two-digit-digit-rules",
  "odd-sum-sequence",
  "rectangular-box-diagonal",
  "clock-hands-overlap-after-three",
  "cube-drilled-through-volume",
  "crane-turtle-eighteen",
  "remainder-chinese-small",
  "round-trip-average-speed",
  "three-consecutive-sum-72",
] as const;

/**
 * Search and advertising eligibility are separate from public readability.
 * New UGC is safe-by-default and requires a complete human content review.
 */
export const SEARCH_APPROVED_GENERAL_PROBLEM_IDS = [
  "80536065-9be7-52cc-974e-3e60161c2f6e",
  "3b21b62b-8ec9-58c5-8bf9-6da064b28e3d",
  "ad9db65e-ca6d-5b4d-9125-951c48f31b79",
  "164e52c9-4d94-5c1a-b951-5166b742346c",
  "5c5de245-f064-5402-b3f2-b65b28c150ac",
  "cf82f8bb-dc3c-594a-b51a-f708386a3f8a",
  "975a254b-728d-5bc4-974f-c0ebc4c9fe70",
  "f1a314c4-ce74-57cc-a597-b0f798afcaee",
] as const;

const officialProblemIds = new Set<string>(OFFICIAL_PROBLEM_IDS);
const approvedGeneralProblemIds = new Set<string>(SEARCH_APPROVED_GENERAL_PROBLEM_IDS);

export function isOfficialProblemId(id: string) {
  return officialProblemIds.has(id);
}

export function isApprovedGeneralProblemId(id: string) {
  return approvedGeneralProblemIds.has(id);
}

export function isProblemIndexEligibleId(id: string) {
  return isOfficialProblemId(id) || isApprovedGeneralProblemId(id);
}

export function isProblemAdEligibleId(id: string) {
  // Search review and advertising review are intentionally separate.
  // User-generated problems stay ad-free even when they are suitable for Search.
  return isOfficialProblemId(id);
}

/** Paths guests and crawlers may read without an account. */
export function isIndexablePublicPath(pathname: string | null | undefined) {
  if (!pathname) return false;
  if (pathname === "/" || pathname === "/discover") return true;
  if (pathname === "/terms" || pathname === "/privacy") return true;
  if (pathname === "/about" || pathname === "/contact") return true;
  if (pathname === "/content-policy") return true;
  if (pathname === "/guide" || pathname === "/guide/lab") return true;
  if (pathname === "/blog" || /^\/blog\/[^/]+$/.test(pathname)) return true;
  const problemMatch = pathname.match(/^\/p\/([^/]+)$/);
  if (problemMatch) return isProblemIndexEligibleId(problemMatch[1]);
  return false;
}

/** Guest chrome (logo + Discover + login) without the logged-in app shell. */
export function isPublicBrowsePath(pathname: string | null | undefined) {
  if (/^\/p\/[^/]+$/.test(pathname ?? "")) return true;
  return isIndexablePublicPath(pathname);
}

/** In-content Google ads may render only on these routes, and only with enough content. */
export function isAdsenseContentPath(pathname: string | null | undefined) {
  if (!pathname) return false;
  const problemMatch = pathname.match(/^\/p\/([^/]+)$/);
  return Boolean(problemMatch && isProblemAdEligibleId(problemMatch[1]));
}

export function isNoIndexPath(pathname: string | null | undefined) {
  if (!pathname) return true;
  if (pathname === "/ads.txt" || pathname === "/robots.txt" || pathname === "/sitemap.xml") {
    return false;
  }
  if (isIndexablePublicPath(pathname)) return false;
  return true;
}
