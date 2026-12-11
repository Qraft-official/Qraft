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

import { isHomeRecommendationCandidate } from "../src/lib/home-recommendations.ts";

const official = JSON.parse(
  readFileSync(join(process.cwd(), "src/content/official-problems.json"), "utf8"),
);
const officialAnswerBox = readFileSync(
  join(process.cwd(), "src/components/OfficialProblemAnswerBox.tsx"),
  "utf8",
);
const guidePage = readFileSync(join(process.cwd(), "src/app/guide/page.tsx"), "utf8");
const privacyPolicy = readFileSync(
  join(process.cwd(), "src/content/qraft_privacy_policy.md"),
  "utf8",
);

assert.equal(official.length, 40, "official problem count");
assert.equal(SEARCH_APPROVED_GENERAL_PROBLEM_IDS.length, 8, "reviewed general problem count");
assert.equal(new Set(SEARCH_APPROVED_GENERAL_PROBLEM_IDS).size, 8, "reviewed IDs are unique");

for (const problem of official) {
  assert.equal(isProblemIndexEligibleId(problem.id), true, `${problem.id}: index eligible`);
  assert.equal(isProblemAdEligibleId(problem.id), true, `${problem.id}: ad eligible`);
  assert.equal(isIndexablePublicPath(`/p/${problem.id}`), true, `${problem.id}: indexable route`);
}

for (const id of SEARCH_APPROVED_GENERAL_PROBLEM_IDS) {
  assert.equal(isProblemIndexEligibleId(id), true, `${id}: reviewed index eligible`);
  assert.equal(isAdsenseContentPath(`/p/${id}`), false, `${id}: reviewed but UGC remains ad-free`);
}

const candidate = { title: "問題", body: "21", isSprint: false };
assert.equal(isHomeRecommendationCandidate(candidate), false);
assert.equal(isHomeRecommendationCandidate({ ...candidate, body: "整数\n\n＋１", topic: "整数" }), false);
assert.equal(isHomeRecommendationCandidate({ ...candidate, body: "3x=9。xは？" }), true);
assert.equal(isHomeRecommendationCandidate({ ...candidate, title: "次の数は素数か", body: "21" }), true);
assert.equal(isHomeRecommendationCandidate({ ...candidate, photo: "/figure.svg" }), true);
assert.equal(isHomeRecommendationCandidate({ ...candidate, body: "", isSprint: true }), false);

const unreviewed = "99babfc9-0650-493e-a829-9fe4acb67cf3";
assert.equal(isProblemIndexEligibleId(unreviewed), false);
assert.equal(isIndexablePublicPath(`/p/${unreviewed}`), false);
assert.equal(isNoIndexPath(`/p/${unreviewed}`), true);
assert.equal(isAdsenseContentPath(`/p/${unreviewed}`), false);
assert.equal(isPublicBrowsePath(`/p/${unreviewed}`), true, "UGC remains publicly readable");
assert.equal(isAdsenseContentPath("/"), false, "home feed does not load ads");
assert.equal(isAdsenseContentPath("/discover"), false, "Discover feed does not load ads");
assert.equal(isIndexablePublicPath("/content-policy"), true);
assert.equal(isIndexablePublicPath("/guide"), true);
assert.doesNotMatch(officialAnswerBox, /correctAnswer|official-problem-answers/, "answers stay server-only");
assert.match(officialAnswerBox, /result\.correct.*result\.explanation/s, "explanation requires a correct grade");
assert.ok(guidePage.length > 5000, "beginner guide has substantial original content");
assert.match(guidePage, /\/p\/three-people-truth-liar/);
assert.match(privacyPolicy, /Google AdSense/);

console.log("content quality: 40 official ad eligible; 8 reviewed UGC indexable but ad-free; unreviewed UGC readable but noindex/ad-free");
