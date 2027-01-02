# Privacy Policy

Effective date: January 2, 2027

URI Jump for Amazon S3 does not collect, store, sell or share any data.

## What the extension does

The extension is a fixed set of redirect rules that Chrome applies on your device, plus a help pop-up that opens when you click the toolbar icon. It contains no JavaScript, makes no network requests of its own, and has no server, analytics or tracking.

When you enter an `s3://`, `s3a://` or `s3n://` URI in the address bar and your search engine is Google, Bing or DuckDuckGo, Chrome redirects that search to the Amazon S3 console. The same happens for most web searches that you start on those sites, and for some other searches there, such as image and news searches on Google and DuckDuckGo.

The help pop-up shows fixed text and has nowhere to enter anything. Its only link opens this project's page on GitHub, and only when you click it.

## Where your S3 URIs go

- **Redirected URIs** become part of an address on `console.aws.amazon.com`, so Amazon Web Services receives the bucket name and path. The [AWS Privacy Notice](https://aws.amazon.com/privacy/) applies there.
- **URIs that are not redirected**, such as URIs in quotes, access point ARNs, a bucket name followed by other words, or any URI while the extension's site access is turned off, are ordinary searches. Your search engine receives them, as it would without the extension.
- **Your browser's own features**, such as search suggestions and history, are controlled by your browser settings, not by this extension. For example, if search suggestions are on and you press Ctrl+K before pasting a URI, Chrome sends it to your search engine for suggestions, even though the search itself is redirected.

## Why it needs site access

Chrome requires access to `www.google.com`, `www.bing.com` and `duckduckgo.com` before an extension can redirect searches on those sites. The extension uses this access only for the redirect. It does not read or change any page. The access does not cover any other site, including Gmail (`mail.google.com`) and Google Drive (`drive.google.com`).

## Chrome Web Store User Data Policy

The use of information received from Google APIs adheres to the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/policies), including the [Limited Use](https://developer.chrome.com/docs/webstore/program-policies/limited-use) requirements. The only information involved is the S3 URI that you search for. Chrome uses it only to open the matching page in the Amazon S3 console.

## Changes and contact

Changes to this policy will be published in this file. For questions, [open an issue](https://github.com/min0625/s3-uri-jump/issues).
