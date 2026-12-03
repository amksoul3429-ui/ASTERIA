import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const component = readFileSync(new URL("../src/components/CompanionPortrait.tsx", import.meta.url), "utf8");
const sprite = readFileSync(new URL("../public/companions/companion-portraits.webp", import.meta.url));
const companions = ["auren","kaien","lucan","zayden","renji","xavian","mira","elara","soren","thalia","orion","nyra"];

test("all twelve supplied companion faces map to the integrated WebP sprite", () => {
  assert.equal(sprite.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(sprite.subarray(8, 12).toString("ascii"), "WEBP");
  assert.match(component, /import\.meta\.env\.BASE_URL/);
  assert.match(component, /companion-portraits\.webp/);
  for (const id of companions) assert.match(component, new RegExp(id + ":\\{row:"));
});
