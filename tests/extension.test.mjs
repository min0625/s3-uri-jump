// Checks the promises made in the README, privacy policy and store listing:
// no code, no extra permissions, and redirects to the S3 console only.
//
// If a test here fails, do not just update the expected value. Check that the
// documents are still true first.
//
// EXTENSION_DIR sets the folder to test. The default is "extension".
// BUILD_LABEL is the label in the name of the ZIP, such as "v1.1.0" or
// "dev-a1b2c3d". The default is "dev", as in the source.

import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";

const DIR = process.env.EXTENSION_DIR ?? "extension";
const LABEL = process.env.BUILD_LABEL ?? "dev";
const SITES = ["duckduckgo.com", "www.bing.com", "www.google.com"];

const readJson = async (file) => JSON.parse(await readFile(path.join(DIR, file), "utf8"));
const manifest = await readJson("manifest.json");
const rules = await readJson("rules.json");

test("contains only the manifest, rules, icons and popup", async () => {
  const entries = await readdir(DIR, { recursive: true, withFileTypes: true });
  const files = entries
    .filter((entry) => !entry.isDirectory())
    .map((entry) => path.relative(DIR, path.join(entry.parentPath, entry.name)).replaceAll("\\", "/"))
    .filter((file) => !["LICENSE", "NOTICE"].includes(file)) // Added to the ZIP
    .filter((file) => !file.startsWith("_metadata/")); // Written by Chrome when loaded unpacked

  assert.deepEqual(files.sort(), [
    "icons/icon-128.png",
    "icons/icon-16.png",
    "icons/icon-32.png",
    "icons/icon-48.png",
    "manifest.json",
    "popup.css",
    "popup.html",
    "rules.json",
  ]);
});

test("the icons are PNG files", async () => {
  for (const icon of Object.values(manifest.icons)) {
    const header = (await readFile(path.join(DIR, icon))).subarray(0, 8);
    assert.equal(header.toString("hex"), "89504e470d0a1a0a", icon);
  }
});

test("the manifest declares nothing that can run code", () => {
  assert.deepEqual(Object.keys(manifest).filter((key) => key !== "version_name").sort(), [
    "action",
    "content_security_policy",
    "declarative_net_request",
    "description",
    "host_permissions",
    "icons",
    "manifest_version",
    "minimum_chrome_version",
    "name",
    "permissions",
    "version",
  ]);
  assert.deepEqual(manifest.action, { default_title: "URI Jump for Amazon S3", default_popup: "popup.html" });
  // Makes Chrome block every script in the popup.
  assert.deepEqual(manifest.content_security_policy, {
    extension_pages: "default-src 'none'; style-src 'self'; img-src 'self'",
  });
});

test("only a release has a real version", () => {
  const { version, version_name } = manifest;
  assert.deepEqual(
    { version, version_name },
    LABEL.startsWith("v")
      ? { version: LABEL.slice(1), version_name: undefined }
      : { version: "0.0.0.1", version_name: LABEL },
  );
});

test("the popup is static and links only to the README", async () => {
  const html = await readFile(path.join(DIR, "popup.html"), "utf8");
  const css = await readFile(path.join(DIR, "popup.css"), "utf8");

  // Allow only known elements and attributes. CSP blocks scripts, but not
  // everything: <meta http-equiv="refresh"> could still open another site.
  const elements = new Set();
  const attributes = new Set();
  for (const [tag] of html.matchAll(/<[^>]*>?/g)) {
    assert.match(tag, /^<(!doctype html|\/?[a-z][a-z0-9]*( [a-z-]+="[^"]*")*)>$/);
    elements.add(tag.match(/[a-z0-9]+/)[0]);
    for (const [, name] of tag.matchAll(/ ([a-z-]+)="/g)) attributes.add(name);
  }
  const unknown = (found, known) => [...found].filter((name) => !known.split(" ").includes(name));
  assert.deepEqual(
    unknown(elements, "doctype html head meta title link body header img h1 p code kbd table thead tbody tr th td footer a"),
    [],
  );
  assert.deepEqual(unknown(attributes, "lang charset rel href src alt width height scope class target"), []);

  assert.doesNotMatch(css, /@import|url\(/i);
  assert.deepEqual([...html.matchAll(/\b(?:href|src)="([^"]*)"/g)].map((match) => match[1]), [
    "popup.css",
    "icons/icon-48.png",
    "https://github.com/min0625/s3-uri-jump#troubleshooting",
  ]);
  assert.match(await readFile("README.md", "utf8"), /^## Troubleshooting\r?$/m);
});

test("the permissions have not grown", () => {
  assert.deepEqual(manifest.permissions, ["declarativeNetRequestWithHostAccess"]);
  assert.deepEqual([...manifest.host_permissions].sort(), SITES.map((site) => `https://${site}/*`));
});

test("the rules only redirect page loads on those sites to the S3 console", () => {
  assert.deepEqual(manifest.declarative_net_request, {
    rule_resources: [{ id: "s3", enabled: true, path: "rules.json" }],
  });
  assert.ok(rules.length > 0);
  for (const { id, action, condition } of rules) {
    assert.equal(action.type, "redirect", `rule ${id}`);
    assert.deepEqual(Object.keys(action.redirect), ["regexSubstitution"], `rule ${id}`);
    assert.match(action.redirect.regexSubstitution, /^https:\/\/console\.aws\.amazon\.com\/s3\//, `rule ${id}`);
    assert.deepEqual(condition.resourceTypes, ["main_frame"], `rule ${id}`);
    assert.deepEqual([...condition.requestDomains].sort(), SITES, `rule ${id}`);
  }
});

for (const file of ["README.md", "README.zh-TW.md", "PRIVACY.md", "store/listing.md"]) {
  test(`${file} names every site the extension can access`, async () => {
    const text = await readFile(file, "utf8");
    assert.deepEqual(SITES.filter((site) => !text.includes(site)), []);
  });
}
