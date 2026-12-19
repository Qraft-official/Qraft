import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const base = process.argv[2] ?? "http://127.0.0.1:3192";
const problems = JSON.parse(readFileSync("src/content/official-problems.json", "utf8"));
const answers = new Map(JSON.parse(readFileSync("src/content/official-problem-answers.json", "utf8")).map((key) => [key.id, key]));
const sitemap = await (await fetch(base + "/sitemap.xml")).text();
for (const problem of problems) {
  const path = "/p/" + problem.id;
  const response = await fetch(base + path);
  assert.equal(response.status, 200, path);
  assert.equal(response.headers.get("x-robots-tag"), null, path);
  const html = await response.text();
  assert.ok(html.includes("https://qrafters.jp" + path), path);
  assert.ok(html.includes("pagead/js/adsbygoogle.js"), path);
  if (problem.study) assert.ok(html.includes("この問題で学ぶこと"), path);
  const key = answers.get(problem.id);
  const excerpt = key.explanation.split("\n").find((line) => line.length > 28);
  if (excerpt) assert.ok(!html.includes(excerpt), "explanation present in initial HTML: " + path);
  assert.ok(sitemap.includes("<loc>https://qrafters.jp" + path + "</loc>"), path);
  const submit = (answer) => fetch(base + "/api/challenge/grade", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ problemId: problem.id, answer }),
  }).then((result) => result.json());
  const correct = await submit(key.correctAnswer);
  assert.equal(correct.correct, true, path);
  assert.equal(correct.explanation, key.explanation.trim(), path);
  const wrong = await submit("誤答");
  assert.equal(wrong.correct, false, path);
  assert.ok(!("explanation" in wrong), path);
}
const sample = problems[0];
const reveal = await fetch(base + "/api/official-problems/explanation", {
  method: "POST", headers: { "content-type": "application/json" },
  body: JSON.stringify({ problemId: sample.id }),
});
assert.equal(reveal.status, 200);
assert.deepEqual(Object.keys(await reveal.json()), ["explanation"]);
const repeated = await Promise.all(Array.from({ length: 3 }, () => fetch(base + "/api/challenge/grade", {
  method: "POST", headers: { "content-type": "application/json" },
  body: JSON.stringify({ problemId: sample.id, answer: answers.get(sample.id).correctAnswer }),
}).then((response) => response.json())));
for (const response of repeated) assert.deepEqual(Object.keys(response).sort(), ["correct", "explanation", "graded"]);
assert.ok(repeated.every((response) => response.correct === true));

for (const path of ["/problem-sets", "/sprint", "/sprint/archive", "/sprint/stats"]) {
  const response = await fetch(base + path);
  assert.equal(response.status, 200, path);
  assert.equal(response.headers.get("x-robots-tag"), "noindex, nofollow", path);
  const html = await response.text();
  assert.match(html, /<meta name="robots" content="noindex, nofollow"/i, path);
  assert.doesNotMatch(html, /rel="canonical"/i, path);
}
const robots = await (await fetch(base + "/robots.txt")).text();
assert.doesNotMatch(robots, /Disallow: \/sprint/);
const lab = await (await fetch(base + "/guide/lab")).text();
for (const id of ["grid-routes", "triangle-area", "coin-probability"]) assert.ok(lab.includes('id="' + id + '"'), id);
console.log("Release content: " + problems.length + " official URLs and grade paths, four noindex routes, sitemap and three lesson anchors passed");
