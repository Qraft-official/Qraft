import assert from "node:assert/strict";
import {
  formatRelativeTime,
  millisecondsUntilNextRelativeTimeChange,
} from "../src/lib/relative-time";

const now = Date.parse("2026-10-24T12:00:00.000Z");
const ago = (milliseconds: number) => new Date(now - milliseconds).toISOString();
const second = 1_000;
const minute = 60 * second;
const hour = 60 * minute;
const day = 24 * hour;

const cases: Array<[string, number, string]> = [
  ["59秒", 59 * second, "たった今"],
  ["1分", minute, "1分"],
  ["59分", 59 * minute, "59分"],
  ["1時間", hour, "1時間"],
  ["23時間", 23 * hour, "23時間"],
  ["1日", day, "1日"],
  ["6日", 6 * day, "6日"],
  ["7日", 7 * day, "1週"],
  ["14日", 14 * day, "2週"],
  ["27日", 27 * day, "3週"],
  ["28日", 28 * day, "1か月"],
  ["42日", 42 * day, "1か月"],
  ["60日", 60 * day, "2か月"],
  ["364日", 364 * day, "12か月"],
  ["365日", 365 * day, "1年"],
];

for (const [label, elapsed, expected] of cases) {
  assert.equal(formatRelativeTime(ago(elapsed), now), expected, label);
}

assert.equal(formatRelativeTime("invalid", now), "日時不明", "不正な日時");
assert.equal(formatRelativeTime(new Date(now + day).toISOString(), now), "たった今", "未来日時");
assert.equal(millisecondsUntilNextRelativeTimeChange(ago(59 * second), now), second);
assert.equal(millisecondsUntilNextRelativeTimeChange(ago(42 * day), now), 18 * day);
assert.equal(millisecondsUntilNextRelativeTimeChange("invalid", now), null);

console.log(`relative-time: ${cases.length + 5} cases passed`);
