import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  SEARCH_APPROVED_GENERAL_PROBLEM_IDS,
  isAdsenseContentPath,
  isIndexablePublicPath,
  isNoIndexPath,
  isProblemAdEligibleId,
  isProblemIndexEligibleId,
  isPublicBrowsePath,
} from "../src/lib/public-routes.ts";

const official = JSON.parse(
  readFileSync(join(process.cwd(), "src/content/official-problems.json"), "utf8"),
);

assert.equal(official.length, 25, "official problem count");
assert.equal(SEARCH_APPROVED_GENERAL_PROBLEM_IDS.length, 8, "reviewed general problem count");
assert.equal(new Set(SEARCH_APPROVED_GENERAL_PROBLEM_IDS).size, 8, "reviewed IDs are unique");

for (const problem of official) {
  assert.equal(isProblemIndexEligibleId(problem.id), true, `${problem.id}: index eligible`);
  assert.equal(isProblemAdEligibleId(problem.id), true, `${problem.id}: ad eligible`);
  assert.equal(isIndexablePublicPath(`/p/${problem.id}`), true, `${problem.id}: indexable route`);
}

for (const id of SEARCH_APPROVED_GENERAL_PROBLEM_IDS) {
  assert.equal(isProblemIndexEligibleId(id), true, `${id}: reviewed index eligible`);
  assert.equal(isAdsenseContentPath(`/p/${id}`), true, `${id}: reviewed ad eligible`);
}

const unreviewed = "99babfc9-0650-493e-a829-9fe4acb67cf3";
assert.equal(isProblemIndexEligibleId(unreviewed), false);
assert.equal(isIndexablePublicPath(`/p/${unreviewed}`), false);
assert.equal(isNoIndexPath(`/p/${unreviewed}`), true);
assert.equal(isAdsenseContentPath(`/p/${unreviewed}`), false);
assert.equal(isPublicBrowsePath(`/p/${unreviewed}`), true, "UGC remains publicly readable");
assert.equal(isAdsenseContentPath("/"), false, "home feed does not load ads");
assert.equal(isAdsenseContentPath("/discover"), false, "Discover feed does not load ads");
assert.equal(isIndexablePublicPath("/content-policy"), true);

console.log("content quality: 25 official + 8 reviewed UGC index/ad eligible; unreviewed UGC readable but noindex/ad-free");
