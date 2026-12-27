# S3 URI Jump

English | [繁體中文](README.zh-TW.md)

A tiny Chrome extension. Paste an `s3://` URI into the address bar, press Enter, and land on that bucket, folder or object in the Amazon S3 console.

It contains no JavaScript: just a manifest, three redirect rules and icons.

## Where each URI goes

| You paste | You get |
| --- | --- |
| `s3://my-bucket` | The bucket's object list |
| `s3://my-bucket/logs/` | The `logs/` folder |
| `s3://my-bucket/data/report.csv` | The details page of that object |
| `s3://my-bucket/data/_SUCCESS` | The details page of that object |

A path that ends with `/` opens as a folder. Any other path opens as an object.

`s3a://` and `s3n://` URIs work the same way. No region setting is needed: the extension opens the global console address, `console.aws.amazon.com/s3/...`.

## Install

1. Download or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the `extension` folder.

Requires Chrome 118 or later, with Google, Bing or DuckDuckGo as the default search engine.

The toolbar icon does nothing when clicked, so you do not need to pin it.

## How it works

Chrome treats `s3://...` as a search because it does not know the scheme. The extension uses Chrome's [`declarativeNetRequest`](https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest) API to redirect that search to the S3 console before the request leaves the browser. See [`extension/rules.json`](extension/rules.json) for the rules.

## Permissions

When you install the extension, Chrome warns that it can:

> Read and change your data on duckduckgo.com, www.bing.com, and www.google.com

- **Why it is needed:** Chrome requires this access before an extension can redirect a search on those sites.
- **How it is used:** only for the redirect. The extension has no code that could read or change a page. You can check this in the [`extension`](extension) folder.
- **What it does not cover:** any other site, including Gmail (`mail.google.com`) and Google Drive (`drive.google.com`).

See the [privacy policy](PRIVACY.md) for details.

## Limitations

- **Folder URIs without a trailing `/`** open as objects, because the URI alone does not say which one it is. Add `/` to the end to open the folder.
- **Buckets in another Region** may show a brief error in the console before it switches to the right Region by itself.
- **URIs in quotes and access point ARNs** (`"s3://..."`, `s3://arn:...`) are not redirected. They become a normal search, so your search engine receives them.
- **Searches that start with an S3 path** followed by other words are redirected too, because object names can contain spaces.
- **AWS China and AWS GovCloud (US)** consoles are not supported.

## Troubleshooting

**Another app opens, or Chrome asks to open one.** Some file transfer apps, such as WinSCP and FileZilla Pro, can register themselves for `s3://` links. Press <kbd>Ctrl</kbd>+<kbd>K</kbd> before pasting to force a search, or change the default app for `S3` links in your system settings.

**You land on a search results page.** Another extension that blocks or redirects searches may be taking priority. Turn it off and try again.

**The console opens but shows an error.** The redirect worked. If the path is a folder, add `/` to the end and try again. Otherwise, check that you are signed in to the right AWS account, that you have permission to view the object, and that your organization does not require its VPN.

## Package for the Chrome Web Store

`manifest.json` must be at the root of the ZIP. From the repository root:

```powershell
# Windows PowerShell
Compress-Archive -Path extension\*, LICENSE, NOTICE -DestinationPath s3-uri-jump.zip -Force
```

```sh
# macOS or Linux
(cd extension && zip -r ../s3-uri-jump.zip .) && zip s3-uri-jump.zip LICENSE NOTICE
```

Listing text and images are in [`store/`](store).

## Tests

The tests load the extension in Chromium and check where each search is redirected. They need Node.js 22 or later, but no AWS account.

```sh
npm ci
npx playwright install chromium
npm test
```

GitHub Actions packages and tests the extension on Linux and Windows for every pull request, and attaches the ZIP to each run.

## License

Copyright 2026 The s3-uri-jump Authors. Licensed under the [Apache License 2.0](LICENSE).

This project is not affiliated with, endorsed by or sponsored by Amazon Web Services. AWS and Amazon S3 are trademarks of Amazon.com, Inc. or its affiliates.
