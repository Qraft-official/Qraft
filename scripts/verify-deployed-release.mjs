import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const base = new URL(process.argv[2] ?? "https://qrafters.jp");
const canonical = "https://qrafters.jp";
const legacyPublisher = "3606701928621609";
const publisher = "1804026633079945";
const official = JSON.parse(readFileSync("src/content/official-problems.json", "utf8"));
const answers = new Map(JSON.parse(readFileSync("src/content/official-problem-answers.json", "utf8")).map((row) => [row.id, row]));
const officialPaths = new Set(official.map(({ id }) => "/p/" + id));
const blogPaths = readdirSync("src/content/blog").filter((name) => name.endsWith(".md")).map((name) => "/blog/" + name.slice(0, -3));
const mustIndex = ["/", "/discover", "/guide", "/guide/lab", "/blog", "/about", "/contact", "/content-policy", "/privacy", "/terms", ...officialPaths, ...blogPaths];
const mustNoindex = ["/problem-sets", "/sprint", "/sprint/archive", "/sprint/stats"];
const profile = process.env.QRAFT_VERIFY_PROFILE_PATH;
const unapproved = process.env.QRAFT_VERIFY_UNAPPROVED_POST_PATH;
const failures = [];
const fetched = new Map();
const links = new Set();

async function get(path) {
  if (fetched.has(path)) return fetched.get(path);
  const target = new URL(path, base);
  assert.equal(target.origin, base.origin, "offsite request");
  const response = await fetch(target, { signal: AbortSignal.timeout(20000), redirect: "manual" });
  const result = { status: response.status, type: response.headers.get("content-type") ?? "",
    robots: response.headers.get("x-robots-tag") ?? "", body: await response.text() };
  fetched.set(path, result);
  return result;
}
async function check(label, work) {
  try { await work(); } catch (error) { failures.push(label + ": " + (error.code ?? error.name)); }
}
const found = await get("/sitemap.xml");
assert.equal(found.status, 200, "/sitemap.xml");
assert.match(found.type, /xml/i);
const paths = new Set([...found.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => {
  const url = new URL(match[1]);
  assert.equal(url.origin, canonical, "sitemap canonical origin");
  return url.pathname;
}));
for (const path of mustIndex) if (!paths.has(path)) failures.push(path + ": missing from sitemap");

for (const path of new Set([...paths, ...mustIndex, ...mustNoindex, ...(profile ? [profile] : []), ...(unapproved ? [unapproved] : [])])) {
  await check(path, async () => {
    const { body, status, robots, type } = await get(path);
    assert.equal(status, 200);
    assert.match(type, /text\/html/);
    assert.doesNotMatch(body, new RegExp(legacyPublisher));
    const indexing = /<meta name="robots" content="([^"]+)"/i.exec(body)?.[1] ?? "";
    if (paths.has(path)) {
      assert.doesNotMatch(indexing + robots, /noindex/i);
      const href = /rel="canonical" href="([^"]+)"/i.exec(body)?.[1];
      assert.ok(href, "canonical missing");
      assert.equal(new URL(href).href, new URL(path, canonical).href);
      assert.match(body, /<title>[^<]+<\/title>/i);
      assert.match(body, /<meta name="description" content="[^"]+"/i);
      assert.match(body, /<h1(?:\s|>)/i);
    }
    if (mustNoindex.includes(path) || path === unapproved || path === profile) {
      assert.ok(/noindex/i.test(indexing || robots));
      assert.ok(!paths.has(path));
    }
    if (mustNoindex.includes(path) || path === profile) {
      assert.match(indexing, /noindex/i, "HTML robots");
      assert.match(robots, /noindex/i, "HTTP robots");
    }
    const scripts = /pagead\/js\/adsbygoogle\.js/.test(body);
    assert.equal(scripts, officialPaths.has(path), "unexpected ad script");
    if (officialPaths.has(path)) {
      assert.match(body, /LearningResource/);
      const key = answers.get(path.slice(3));
      const line = key?.explanation.split("\n").find((value) => value.length > 32);
      if (line) assert.ok(!body.includes(line), "official explanation in initial HTML");
      assert.doesNotMatch(body, /"correctAnswer"\s*:/);
    }
    if (path === profile) {
      // Check field names in HTML, without logging profile contents or accessing privileged endpoints.
      assert.doesNotMatch(body, /"stripe_(?:customer|subscription)_id"\s*:|"premium_trial_until"\s*:/);
    }
    for (const match of body.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)) {
      const url = new URL(match[1].replaceAll("&amp;", "&"), canonical + path);
      if ((url.origin === canonical || url.origin === base.origin) && !/^\/(api|auth)(\/|$)/.test(url.pathname)) links.add(url.pathname);
    }
  });
}

for (const path of links) await check(path + " (link)", async () => {
  const { status } = await get(path);
  assert.ok(status >= 200 && status < 400);
});
await check("robots.txt", async () => {
  const { status, body } = await get("/robots.txt");
  assert.equal(status, 200);
  assert.match(body, /Sitemap: https:\/\/qrafters\.jp\/sitemap\.xml/);
  assert.doesNotMatch(body, /^Disallow: (\/p\/|\/blog|\/guide|\/sprint)\s*$/m);
});
await check("ads.txt and verification", async () => {
  const ads = await get("/ads.txt");
  assert.equal(ads.status, 200);
  assert.ok(ads.body.includes("pub-" + publisher));
  assert.ok(!ads.body.includes(legacyPublisher));
  assert.ok((await get("/")).body.includes('name="google-adsense-account" content="ca-pub-' + publisher + '"'));
  const verification = await get("/googlef41e884c2b791b92.html");
  assert.equal(verification.status, 200);
  assert.match(verification.body, /google-site-verification: googlef41e884c2b791b92\.html/);
});

console.log("Read-only checks:", fetched.size, "responses;", paths.size, "sitemap URLs");
if (!profile) console.log("Profile check skipped. Set QRAFT_VERIFY_PROFILE_PATH to an operator-approved test profile.");
if (!unapproved) console.log("Unapproved-post check skipped. Set QRAFT_VERIFY_UNAPPROVED_POST_PATH to a test post.");
for (const failure of failures) console.error(failure);
process.exitCode = failures.length ? 1 : 0;
