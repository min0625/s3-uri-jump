# Chrome Web Store listing

Text to paste into the Developer Dashboard. The name and summary come from `extension/manifest.json`.

## Store listing

**Category:** Developer Tools

**Language:** English

**Description:**

> Got an s3:// URI from a log, a script or a teammate? Paste it into the address bar, press Enter, and land on the right place in the Amazon S3 console. No need to turn the S3 URI into an AWS console URL by hand.
>
> • s3://my-bucket opens the bucket
> • s3://my-bucket/logs/ opens the folder (keep the / at the end)
> • s3://my-bucket/data/report.csv opens the object's details page
>
> s3a:// and s3n:// URIs work too. There is no keyword to type and no region to set.
>
> The extension contains no JavaScript. It is a short list of redirect rules that Chrome applies on your device, plus a help pop-up on the toolbar icon, and it collects no data.
>
> About the permission warning: Chrome will say the extension can "read and change your data" on www.google.com, www.bing.com and duckduckgo.com. Chrome requires this access to redirect a search. The extension uses it only for that and has no code that could read a page. It has no access to any other site, including Gmail and Google Drive.
>
> Requires Google, Bing or DuckDuckGo as the default search engine. You need your own AWS account and permission to view the bucket.
>
> Open source under the Apache License 2.0. Not affiliated with, endorsed by or sponsored by Amazon Web Services.

**Images:**

| File | Use |
| --- | --- |
| `extension/icons/icon-128.png` | Store icon |
| `store/screenshot-1280x800.png` | Screenshot |
| `store/promo-440x280.png` | Small promo tile |

**Homepage URL:** `https://github.com/min0625/s3-uri-jump`

**Support URL:** `https://github.com/min0625/s3-uri-jump/issues`

**Mature content:** Off

## Privacy practices

**Single purpose:**

> Open S3 URIs in the Amazon S3 console. When a user enters an s3://, s3a:// or s3n:// URI in the address bar, the extension converts it into the matching console address and opens that page instead of search results. It does not change any other search or the default search engine.

**Justification for `declarativeNetRequestWithHostAccess`:**

> Chrome turns an s3:// URI typed in the address bar into a search. This permission lets the extension redirect that search to the matching Amazon S3 console page with static rules. No other request is changed.

**Justification for host permissions (`www.google.com`, `www.bing.com`, `duckduckgo.com`):**

> Chrome requires host access to redirect a request. These are the supported default search engines. The rules match only searches that start with an s3://, s3a:// or s3n:// URI. The extension has no scripts and cannot read page content.

**Remote code:** No, the extension does not use remote code.

**Data usage:** Select no data types. The extension collects no user data. Then select all three statements below the list. They say that user data is not sold, not used for anything unrelated to the single purpose, and not used for credit or lending decisions.

**Privacy policy URL:** `https://github.com/min0625/s3-uri-jump/blob/main/PRIVACY.md`

## Distribution

**Payments:** Free

**Visibility:** Public

**Distribution:** All regions

## Test instructions

This tab is optional, but a reviewer without an AWS account could take the AWS sign-in page for a failure. Leave the username and password empty.

**Additional instructions** (up to 500 characters):

> No AWS account is needed. When signed out of AWS, a working redirect ends on the AWS sign-in page (an address ending in signin.aws.amazon.com).
>
> 1. Use Google, Bing or DuckDuckGo as the default search engine.
> 2. Paste s3://my-bucket/logs/ into the address bar and press Enter. The AWS console opens, then its sign-in page.
> 3. Search for any other text. The normal search results open.
>
> If another app opens in step 2, press Ctrl+K (Command+Option+F on a Mac) before pasting.
