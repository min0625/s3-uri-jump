// Loads the extension in Chromium and checks where each search is redirected,
// and that the examples in the popup are correct.
// All network access is blocked, so nothing is sent to a search engine or AWS.
//
// EXTENSION_DIR sets the folder to test. The default is "extension".
// CHROME_PATH sets the browser to test with. The default is the one from Playwright.

import assert from "node:assert/strict";
import { cp, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { setTimeout } from "node:timers/promises";
import { chromium } from "playwright";

const CONSOLE = "https://console.aws.amazon.com/s3";
const GOOGLE = "https://www.google.com/search?q=";

// [pasted text, expected console path], or null for an ordinary search.
const CASES = [
  // Buckets
  ["s3://my-bucket", "/buckets/my-bucket?tab=objects"],
  ["s3://my-bucket/", "/buckets/my-bucket?tab=objects"],
  ["s3://my.bucket-1", "/buckets/my.bucket-1?tab=objects"],

  // Before March 2018, names in us-east-1 could have uppercase letters and underscores
  ["s3://My_Bucket.1", "/buckets/My_Bucket.1?tab=objects"],
  ["s3://My_Bucket.1/logs/", "/buckets/My_Bucket.1?prefix=logs%2F"],
  ["s3://My_Bucket.1/a.csv", "/object/My_Bucket.1?prefix=a.csv"],

  // A trailing slash means a folder
  ["s3://my-bucket/logs/", "/buckets/my-bucket?prefix=logs%2F"],
  ["s3://my-bucket/v1.2/data/", "/buckets/my-bucket?prefix=v1.2%2Fdata%2F"],
  ["s3://my-bucket//", "/buckets/my-bucket?prefix=%2F"],
  ["s3://my-bucket/a//", "/buckets/my-bucket?prefix=a%2F%2F"],

  // Any other path is an object
  ["s3://my-bucket/data/report.csv", "/object/my-bucket?prefix=data%2Freport.csv"],
  ["s3://my-bucket/data/_SUCCESS", "/object/my-bucket?prefix=data%2F_SUCCESS"],
  ["s3://my-bucket/a/b", "/object/my-bucket?prefix=a%2Fb"],
  ["s3://my-bucket/v1.2", "/object/my-bucket?prefix=v1.2"],
  ["s3://my-bucket/Path/To/File.JSON", "/object/my-bucket?prefix=Path%2FTo%2FFile.JSON"],

  // Other schemes
  ["s3a://my-bucket/x.parquet", "/object/my-bucket?prefix=x.parquet"],
  ["s3n://my-bucket/x.parquet", "/object/my-bucket?prefix=x.parquet"],
  ["S3://my-bucket/x.parquet", "/object/my-bucket?prefix=x.parquet"],

  // Characters that need encoding
  ["s3://my-bucket/a&b/c#d+e%f.txt", "/object/my-bucket?prefix=a%26b%2Fc%23d%2Be%25f.txt"],
  ["s3://my-bucket/my report.txt", "/object/my-bucket?prefix=my+report.txt"],
  ["s3://my-bucket/logs/ access denied", "/object/my-bucket?prefix=logs%2F+access+denied"],
  ["s3://my-bucket/報表.xlsx", "/object/my-bucket?prefix=%E5%A0%B1%E8%A1%A8.xlsx"],

  // Ordinary searches
  ["aws s3 console", null],
  ["how to use s3://my-bucket", null],
  ["s3://my-bucket access denied", null],
  ["s3://", null],
  ["gs://my-bucket/a.csv", null],
  ['"s3://my-bucket/a.csv"', null],
  ["s3://arn:aws:s3:us-west-2:123456789012:accesspoint/ap/a.csv", null],
];

// Encodes text the way Chrome does for a search from the address bar.
const encode = (text) => encodeURIComponent(text).replaceAll("%20", "+");

let tempDir;
let context;
let page;

before(async () => {
  tempDir = await mkdtemp(path.join(tmpdir(), "s3-uri-jump-"));
  // Chrome writes files into an unpacked extension, so test a copy.
  const extension = path.join(tempDir, "extension");
  await cp(process.env.EXTENSION_DIR ?? "extension", extension, { recursive: true });

  context = await chromium.launchPersistentContext(path.join(tempDir, "profile"), {
    channel: "chromium",
    executablePath: process.env.CHROME_PATH,
    args: [
      "--headless=new", // Chrome 118 cannot load extensions with plain "--headless".
      `--disable-extensions-except=${extension}`,
      `--load-extension=${extension}`,
      "--host-resolver-rules=MAP * ~NOTFOUND",
    ],
  });
  page = await context.newPage();
  await waitForRedirects();
});

after(async () => {
  await context?.close();
  if (tempDir) await rm(tempDir, { recursive: true, force: true, maxRetries: 5 });
});

// Returns the last address the browser tried to open.
async function open(url) {
  let last;
  const record = (request) => {
    if (request.isNavigationRequest()) last = request.url();
  };
  page.on("request", record);
  await page.goto(url).catch(() => {}); // The network is blocked, so every load fails.
  page.off("request", record);
  return last;
}

// Right after the browser starts, the first search can go through before the
// rules take effect. Wait for a redirect so that the tests do not start early.
// If none happens, carry on: the tests then show which rules are broken.
async function waitForRedirects() {
  const start = Date.now();
  let searches = 0;
  let redirected = false;
  while (!redirected && Date.now() - start < 10_000) {
    if (searches > 0) await setTimeout(100);
    searches += 1;
    redirected = (await open(`${GOOGLE}${encode("s3://probe/file.txt")}`))?.startsWith(CONSOLE) ?? false;
  }
  console.log(`Redirects ${redirected ? "active" : "NOT active"} after ${searches} search(es), ${Date.now() - start} ms`);
}

async function getLoadedExtensions() {
  const extensionsPage = await context.newPage();
  await extensionsPage.goto("chrome://extensions");
  const loaded = await extensionsPage.evaluate(() => chrome.developerPrivate.getExtensionsInfo());
  await extensionsPage.close();
  return loaded;
}

test("Chrome loads the extension without warnings", async () => {
  const loaded = await getLoadedExtensions();

  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].state, "ENABLED");
  assert.deepEqual(loaded[0].manifestErrors, []);
  assert.deepEqual(loaded[0].installWarnings ?? [], []);
});

test("the popup loads and its examples are correct", async () => {
  const [{ id }] = await getLoadedExtensions();
  const popup = await context.newPage();
  await popup.goto(`chrome-extension://${id}/popup.html`);
  const { width, iconWidth, examples } = await popup.evaluate(() => ({
    width: getComputedStyle(document.body).width,
    iconWidth: document.querySelector("img").naturalWidth,
    examples: [...document.querySelectorAll("tbody tr")].map((row) => [...row.cells].map((cell) => cell.textContent)),
  }));
  await popup.close();

  // The style sheet and the icon loaded.
  assert.equal(width, "340px");
  assert.equal(iconWidth, 48);

  const pages = { Bucket: "/buckets/my-bucket?tab=", Folder: "/buckets/my-bucket?prefix=", Object: "/object/my-bucket?prefix=" };
  assert.deepEqual(examples.map(([, page]) => page), Object.keys(pages));
  for (const [uri, page] of examples) {
    const opened = await open(GOOGLE + encode(uri));
    assert.ok(opened.startsWith(CONSOLE + pages[page]), `${uri} opened ${opened}`);
  }
});

for (const [text, expected] of CASES) {
  test(`${text} -> ${expected ?? "ordinary search"}`, async () => {
    const search = GOOGLE + encode(text) + "&sourceid=chrome&ie=UTF-8";
    assert.equal(await open(search), expected ? CONSOLE + expected : search);
  });
}

for (const search of ["https://www.bing.com/search?form=QBLH&q=", "https://duckduckgo.com/?t=h_&q="]) {
  test(`redirects from ${new URL(search).hostname}`, async () => {
    const url = search + encode("s3://my-bucket/logs/") + "&ia=web";
    assert.equal(await open(url), `${CONSOLE}/buckets/my-bucket?prefix=logs%2F`);
  });
}

test("redirects the longest object name that S3 allows", async () => {
  const name = "報".repeat(341) + "a"; // 1,024 bytes in UTF-8
  assert.equal(await open(GOOGLE + encode(`s3://my-bucket/${name}`)), `${CONSOLE}/object/my-bucket?prefix=${encode(name)}`);
});

// Each rule has to match to the end of the URL, including any "#..." part.
test("redirects a search address that ends with a fragment", async () => {
  for (const [text, expected] of [
    ["s3://my-bucket", "/buckets/my-bucket?tab=objects"],
    ["s3://my-bucket/logs/", "/buckets/my-bucket?prefix=logs%2F"],
    ["s3://my-bucket/a.csv", "/object/my-bucket?prefix=a.csv"],
  ]) {
    assert.equal(await open(`${GOOGLE}${encode(text)}#top`), CONSOLE + expected);
  }
});

// Google puts the text typed before picking a suggestion in "oq".
test("ignores an S3 URI outside the search text", async () => {
  const search = `${GOOGLE}cats&oq=${encode("s3://my-bucket/a.csv")}`;
  assert.equal(await open(search), search);
});

// Other pages on these sites use "q" too, and the part after "#" is not a search.
for (const start of [
  "https://www.bing.com/images/search?q=",
  "https://www.bing.com/news/search?go=Search&q=",
  "https://www.bing.com/maps/search?style=r&q=",
  "https://www.google.com/maps?q=",
  "https://www.google.com/search?q=cats#&q=",
  "https://www.google.com/#a?q=",
]) {
  test(`ignores an S3 URI in ${start}`, async () => {
    const opened = await open(start + encode("s3://my-bucket/a.csv"));
    assert.equal(new URL(opened).origin, new URL(start).origin);
  });
}

for (const file of ["README.md", "README.zh-TW.md"]) {
  test(`every example in the ${file} table is tested`, async () => {
    const readme = await readFile(file, "utf8");
    const examples = [...readme.matchAll(/^\| `(s3:[^`]+)` \|/gm)].map((match) => match[1]);
    const tested = new Set(CASES.filter(([, expected]) => expected).map(([text]) => text));

    assert.ok(examples.length > 0, "no examples found");
    assert.deepEqual(examples.filter((example) => !tested.has(example)), []);
  });
}
