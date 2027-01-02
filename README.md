# URI Jump for Amazon S3

English | [繁體中文](README.zh-TW.md)

A tiny Chrome extension. Paste an `s3://` URI into the address bar, press Enter, and land on that bucket, folder or object in the Amazon S3 console.

![Chrome with s3://my-bucket/data/report.csv pasted into the address bar. Below it, a table shows that a bucket, folder or object URI opens the matching page in the S3 console.](store/screenshot-1280x800.png)

It contains no JavaScript: just a manifest, three redirect rules, icons and a small help pop-up.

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

**[Install from the Chrome Web Store](https://chromewebstore.google.com/detail/ilabihodffolmhgkiecdmgghndacjbca)**

Requires Chrome 118 or later, with Google, Bing or DuckDuckGo as the default search engine.

The toolbar icon only shows a short reminder of how to use the extension, so you do not need to pin it.

To run it from source instead, see [DEVELOPMENT.md](DEVELOPMENT.md#try-your-changes).

## How it works

Chrome treats `s3://...` as a search because it does not know the scheme. The extension uses Chrome's [`declarativeNetRequest`](https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest) API to redirect that search to the S3 console before the request leaves the browser. See [`extension/rules.json`](extension/rules.json) for the rules.

## Permissions

When you install the extension, Chrome warns that it can:

```text
Read and change your data on duckduckgo.com, www.bing.com, and www.google.com
```

- **Why it is needed:** Chrome requires this access before an extension can redirect a search on those sites.
- **How it is used:** only for the redirect. The extension has no code that could read or change a page. You can check this in the [`extension`](extension) folder.
- **What it does not cover:** any other site, including Gmail (`mail.google.com`) and Google Drive (`drive.google.com`).

See the [privacy policy](PRIVACY.md) for details.

## Verify the extension

You do not need to do this to use the extension. GitHub Actions builds the ZIP for every [release](https://github.com/min0625/s3-uri-jump/releases) after 1.0.0 in public and signs a record of where it came from. To check that a ZIP was built from this repository, use the [GitHub CLI](https://cli.github.com/):

```sh
gh attestation verify s3-uri-jump-v1.0.1.zip --repo min0625/s3-uri-jump
```

## Limitations

- **Folder URIs without a trailing `/`** open as objects, because the URI alone does not say which one it is. Add `/` to the end to open the folder.
- **Buckets in another Region** may show a brief error in the console before it switches to the right Region by itself.
- **Directory buckets**, whose names end with `--x-s3` (used by S3 Express One Zone), have not been tested and may not open correctly.
- **URIs in quotes and access point ARNs** (`"s3://..."`, `s3://arn:...`) are not redirected. They become a normal search, so your search engine receives them.
- **Incognito windows** are not covered by default, because Chrome turns extensions off there. An S3 URI becomes a normal search, so your search engine receives it. To change this, open the extension's details in `chrome://extensions` and turn on **Allow in Incognito**.
- **Other words after a path**, as in `s3://my-bucket/logs/ access denied`, are treated as part of the object name, because object names can contain spaces. Words right after a bucket name, as in `s3://my-bucket access denied`, make it a normal search, so your search engine receives it.
- **Search boxes on web pages** do not always work, so use the address bar. On the DuckDuckGo home page, nothing happens when you press Enter, because the site blocks the redirect. Image, video, news and shopping searches on Bing stay normal searches, so Bing receives the URI.
- **`s3://` links on web pages** are not redirected, because Chrome looks for another app to open them. Copy the link address and paste it into the address bar.
- **AWS China and AWS GovCloud (US)** consoles are not supported.

## Troubleshooting

**Chrome says "This extension is not trusted by Enhanced Safe Browsing" when you install it.** With Enhanced protection on, Chrome shows this for extensions from new developers. It [generally takes a few months](https://support.google.com/chrome_webstore/answer/2664769) for a new developer to become trusted. To go on, click **Continue to install**.

**Another app opens, or Chrome asks to open one.** Some file transfer apps, such as WinSCP and FileZilla Pro, can register themselves for `s3://` links. Press <kbd>Ctrl</kbd>+<kbd>K</kbd> (<kbd>⌘</kbd>+<kbd>Option</kbd>+<kbd>F</kbd> on a Mac) before pasting to force a search, or change the default app for `S3` links in your system settings. If search suggestions are on in Chrome, forcing a search also sends the URI to your search engine as you paste it.

**You land on a search results page.** Check that your default search engine is Google, Bing or DuckDuckGo, and that your URI is not one of the cases in [Limitations](#limitations). Then open the extension's details in `chrome://extensions` and check that **Automatically allow access on the following sites** is on. If all of these are fine, another extension that blocks or redirects searches may be taking priority. Turn it off and try again.

**A page that you opened before opens instead.** When you type a URI, Chrome can complete it from your history. For example, `s3://my-bucket` can become `s3://my-bucket/data/report.csv`. Paste the URI instead, or check the address bar before you press <kbd>Enter</kbd>.

**The console opens but shows an error.** The redirect worked. If the path is a folder, add `/` to the end and try again. Otherwise, check that you are signed in to the right AWS account, that you have permission to view the object, and that your organization does not require its VPN.

## Development

Testing and publishing steps are in [DEVELOPMENT.md](DEVELOPMENT.md).

## License

Copyright 2026 The s3-uri-jump Authors. Licensed under the [Apache License 2.0](LICENSE).

This project is not affiliated with, endorsed by or sponsored by Amazon Web Services. AWS and Amazon S3 are trademarks of Amazon.com, Inc. or its affiliates.
