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

async function get(path, init) {
  return fetch(`${base}${path}`, { redirect: "manual", ...init });
}

for (const path of ["/", "/discover", "/guide", "/blog", "/about", "/contact", "/content-policy", "/privacy", "/terms"]) {
  const response = await get(path);
  assert.equal(response.status, 200, `${path}: status`);
  const html = await response.text();
  assert.doesNotMatch(html, new RegExp(adScript.replaceAll(".", "\\.")), `${path}: ad-free`);
  assert.match(html, /<meta name="robots" content="index, follow"/i, `${path}: indexable`);
}

const guide = await (await get("/guide")).text();
assert.match(guide, /ひらめき問題の解き方ガイド/);
assert.match(guide, /rel="canonical" href="https:\/\/qrafters\.jp\/guide"/);
assert.match(guide, /application\/ld\+json/);

for (const problem of official) {
  const response = await get(`/p/${problem.id}`);
  assert.equal(response.status, 200, `${problem.id}: status`);
  const html = await response.text();
  assert.ok(!html.includes(problem.explanation), `${problem.id}: explanation absent before grading`);
  assert.doesNotMatch(html, /correct_answer|correctAnswer/, `${problem.id}: answer field absent`);
  assert.match(html, /rel="canonical"/i, `${problem.id}: canonical`);
  assert.match(html, /LearningResource/, `${problem.id}: structured data`);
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

const sitemapResponse = await get("/sitemap.xml");
assert.equal(sitemapResponse.status, 200);
assert.match(sitemapResponse.headers.get("content-type") || "", /xml/);
const sitemap = await sitemapResponse.text();
const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
assert.equal(locations.length, 57, "sitemap total");
assert.ok(locations.includes("https://qrafters.jp/guide"));
assert.equal(locations.filter((url) => /\/blog\//.test(url)).length, 15, "blog article URLs");
assert.equal(locations.filter((url) => /\/p\//.test(url)).length, 33, "problem URLs");
assert.equal(locations.filter((url) => /\/p\/[0-9a-f-]{36}$/.test(url)).length, 8, "reviewed UGC URLs");

const robotsResponse = await get("/robots.txt");
assert.equal(robotsResponse.status, 200);
assert.match(robotsResponse.headers.get("content-type") || "", /text\/plain/);
const robots = await robotsResponse.text();
assert.match(robots, /Allow: \/p\//);
assert.match(robots, /Sitemap: https:\/\/qrafters\.jp\/sitemap\.xml/);

console.log("public quality: routes, noindex, ad gates, grading disclosure, sitemap, robots, and 404: ok");
