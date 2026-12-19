import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const base = (process.argv[2] || "http://127.0.0.1:3011").replace(/\/$/, "");
const official = JSON.parse(
  readFileSync(join(process.cwd(), "src/content/official-problems.json"), "utf8"),
);
const officialAnswers = JSON.parse(
  readFileSync(join(process.cwd(), "src/content/official-problem-answers.json"), "utf8"),
);
const approvedGeneral = [
  "80536065-9be7-52cc-974e-3e60161c2f6e",
  "3b21b62b-8ec9-58c5-8bf9-6da064b28e3d",
  "ad9db65e-ca6d-5b4d-9125-951c48f31b79",
  "164e52c9-4d94-5c1a-b951-5166b742346c",
  "5c5de245-f064-5402-b3f2-b65b28c150ac",
  "cf82f8bb-dc3c-594a-b51a-f708386a3f8a",
  "975a254b-728d-5bc4-974f-c0ebc4c9fe70",
  "f1a314c4-ce74-57cc-a597-b0f798afcaee",
];
const unreviewed = "99babfc9-0650-493e-a829-9fe4acb67cf3";
const adScript = "pagead2.googlesyndication.com/pagead/js/adsbygoogle.js";
const adsenseAccount = "ca-pub-1804026633079945";
const internalLinks = new Set();
const localAssets = new Set();

async function get(path, init) {
  return fetch(`${base}${path}`, { redirect: "manual", ...init });
}

for (const path of ["/", "/discover", "/guide", "/guide/lab", "/blog", "/about", "/contact", "/content-policy", "/privacy", "/terms"]) {
  const response = await get(path);
  assert.equal(response.status, 200, `${path}: status`);
  const html = await response.text();
  assert.doesNotMatch(html, new RegExp(adScript.replaceAll(".", "\\.")), `${path}: ad-free`);
  assert.match(html, /<meta name="robots" content="index, follow"/i, `${path}: indexable`);
}

for (const path of ["/problem-sets", "/sprint", "/sprint/archive", "/sprint/stats"]) {
  const response = await get(path);
  assert.equal(response.status, 200, path);
  assert.match(response.headers.get("x-robots-tag") || "", /^noindex, nofollow$/i, path);
  const html = await response.text();
  assert.match(html, /<meta name="robots" content="noindex, nofollow"/i, path);
  assert.doesNotMatch(html, /rel="canonical"/i, path);
}

const home = await (await get("/")).text();
assert.match(home, new RegExp(`<meta name="google-adsense-account" content="${adsenseAccount}"`));

const terms = await (await get("/terms")).text();
assert.match(terms, /法令に従い管轄権を有する裁判所/);
assert.doesNotMatch(terms, /管轄裁判所を記入|[\[［][^\]］]*記入[^\]］]*[\]］]/);

const guide = await (await get("/guide")).text();
assert.match(guide, /ひらめき問題の解き方ガイド/);
assert.match(guide, /rel="canonical" href="https:\/\/qrafters\.jp\/guide"/);
assert.match(guide, /application\/ld\+json/);

for (const problem of official) {
  const response = await get(`/p/${problem.id}`);
  assert.equal(response.status, 200, `${problem.id}: status`);
  const html = await response.text();
  const answerRecord = officialAnswers.find((item) => item.id === problem.id);
  assert.ok(answerRecord, `${problem.id}: server answer record exists`);
  assert.equal(typeof answerRecord.explanation, "string", `${problem.id}: server explanation exists`);
  assert.ok(answerRecord.explanation.length > 40, `${problem.id}: nonempty explanation fixture`);
  assert.equal("explanation" in problem, false, `${problem.id}: public data excludes explanation`);
  const protectedText = [answerRecord.explanation, ...answerRecord.explanation.split("\n").filter((line) => line.length > 28)];
  for (const text of protectedText) {
    for (const representation of [text, JSON.stringify(text).slice(1, -1), text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")]) {
      assert.ok(!html.includes(representation), `${problem.id}: explanation absent before grading`);
    }
  }
  assert.doesNotMatch(html, /correct_answer|correctAnswer/, `${problem.id}: answer field absent`);
  assert.match(html, /rel="canonical"/i, `${problem.id}: canonical`);
  assert.match(html, /LearningResource/, `${problem.id}: structured data`);
  assert.match(html, new RegExp(adScript.replaceAll(".", "\\.")), `${problem.id}: ad script eligible`);
}

for (const id of approvedGeneral) {
  const response = await get(`/p/${id}`);
  assert.equal(response.status, 200, `${id}: status`);
  const html = await response.text();
  assert.match(html, /rel="canonical"/i, `${id}: canonical`);
  assert.doesNotMatch(html, new RegExp(adScript.replaceAll(".", "\\.")), `${id}: UGC ad-free`);
}

const thinResponse = await get(`/p/${unreviewed}`);
assert.equal(thinResponse.status, 200, "unreviewed UGC remains readable");
assert.match(thinResponse.headers.get("x-robots-tag") || "", /noindex, follow/i);
const thinHtml = await thinResponse.text();
assert.match(thinHtml, /<meta name="robots" content="noindex, follow"/i);
assert.doesNotMatch(thinHtml, /rel="canonical"/i);
assert.doesNotMatch(thinHtml, /LearningResource/);
assert.doesNotMatch(thinHtml, new RegExp(adScript.replaceAll(".", "\\.")));

const missing = await get("/p/not-an-official-problem");
assert.equal(missing.status, 404, "missing problem: 404");

const wrongGrade = await get("/api/challenge/grade", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ problemId: official[0].id, answer: "not-the-answer" }),
});
assert.equal(wrongGrade.status, 200);
const wrongPayload = await wrongGrade.json();
assert.equal(wrongPayload.correct, false);
assert.equal("explanation" in wrongPayload, false, "incorrect response has no explanation");
assert.equal("correctAnswer" in wrongPayload, false, "incorrect response has no answer");

const answer = officialAnswers.find((item) => item.id === official[0].id)?.correctAnswer;
assert.ok(answer);
const correctGrade = await get("/api/challenge/grade", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ problemId: official[0].id, answer }),
});
assert.equal(correctGrade.status, 200);
const correctPayload = await correctGrade.json();
assert.equal(correctPayload.correct, true);
assert.equal(typeof correctPayload.explanation, "string");
assert.ok(correctPayload.explanation.length > 40);
assert.equal("correctAnswer" in correctPayload, false, "correct response still has no answer field");

const reveal = await get("/api/official-problems/explanation", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ problemId: official[0].id }),
});
assert.equal(reveal.status, 200);
const revealPayload = await reveal.json();
assert.equal(typeof revealPayload.explanation, "string");
assert.ok(revealPayload.explanation.length > 40);
assert.deepEqual(Object.keys(revealPayload), ["explanation"], "reveal returns explanation only");

const missingReveal = await get("/api/official-problems/explanation", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ problemId: "not-an-official-problem" }),
});
assert.equal(missingReveal.status, 404);

const revealRouteSource = readFileSync(
  join(process.cwd(), "src/app/api/official-problems/explanation/route.ts"),
  "utf8",
);
assert.doesNotMatch(
  revealRouteSource,
  /adminSupabase|userFromRequest|\.from\(|insert|update|upsert/i,
  "reveal endpoint has no persistence path",
);

const sitemapResponse = await get("/sitemap.xml");
assert.equal(sitemapResponse.status, 200);
assert.match(sitemapResponse.headers.get("content-type") || "", /xml/);
const sitemap = await sitemapResponse.text();
const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
assert.equal(locations.length, 85, "sitemap total");
assert.ok(locations.includes("https://qrafters.jp/guide"));
assert.equal(locations.filter((url) => /\/blog\//.test(url)).length, 15, "blog article URLs");
assert.equal(locations.filter((url) => /\/p\//.test(url)).length, 60, "problem URLs");
assert.equal(locations.filter((url) => /\/p\/[0-9a-f-]{36}$/.test(url)).length, 8, "reviewed UGC URLs");

for (const location of locations) {
  const url = new URL(location);
  const response = await get(`${url.pathname}${url.search}`);
  assert.equal(response.status, 200, `${url.pathname}: sitemap URL status`);
  const contentType = response.headers.get("content-type") || "";
  if (!/text\/html/i.test(contentType)) continue;
  const html = await response.text();
  assert.ok(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().length > 120, `${url.pathname}: body text`);
  assert.match(html, /rel="canonical"/i, `${url.pathname}: canonical`);
  assert.doesNotMatch(html, /Lorem ipsum|管轄裁判所を記入|[\[［][^\]］]*記入[^\]］]*[\]］]/i, `${url.pathname}: placeholder`);
  for (const match of html.matchAll(/\shref="([^"]+)"/gi)) {
    const href = match[1].replaceAll("&amp;", "&");
    if (href.startsWith("/") && !href.startsWith("//")) internalLinks.add(href);
  }
  for (const match of html.matchAll(/\ssrc="([^"]+)"/gi)) {
    const src = match[1].replaceAll("&amp;", "&");
    if (src.startsWith("/") && !src.startsWith("//")) localAssets.add(src);
  }
}

for (const href of internalLinks) {
  const response = await get(href);
  assert.ok(response.status >= 200 && response.status < 400, `${href}: internal link status ${response.status}`);
}

for (const src of localAssets) {
  const response = await get(src);
  assert.ok(response.status >= 200 && response.status < 400, `${src}: asset status ${response.status}`);
}

const robotsResponse = await get("/robots.txt");
assert.equal(robotsResponse.status, 200);
assert.match(robotsResponse.headers.get("content-type") || "", /text\/plain/);
const robots = await robotsResponse.text();
assert.match(robots, /Allow: \/p\//);
assert.match(robots, /Sitemap: https:\/\/qrafters\.jp\/sitemap\.xml/);

const adsResponse = await get("/ads.txt");
assert.equal(adsResponse.status, 200);
assert.match(adsResponse.headers.get("content-type") || "", /text\/plain/);
assert.match(await adsResponse.text(), /google\.com, pub-1804026633079945, DIRECT, f08c47fec0942fa0/);

const searchConsoleResponse = await get("/googlef41e884c2b791b92.html");
assert.equal(searchConsoleResponse.status, 200);
assert.match(await searchConsoleResponse.text(), /google-site-verification: googlef41e884c2b791b92\.html/);

console.log("public quality: all sitemap URLs, noindex, ad gates, safe explanation reveal, verification, robots, and 404: ok");
