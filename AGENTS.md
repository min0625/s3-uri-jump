# Project guide

Conventions and decisions for anyone changing this repository, including AI coding tools. See [README.md](README.md) for what the extension does and [DEVELOPMENT.md](DEVELOPMENT.md) for how to test and publish it.

## Workflow

- Never commit directly to `main`. Open a pull request.
- Write documentation, commit messages and pull requests in English.
- Keep the READMEs for users only. Put development and publishing steps in `DEVELOPMENT.md`.
- Update `README.md` and `README.zh-TW.md` together. The Chinese version uses Traditional Chinese as written in Taiwan.

## Design decisions

- **No JavaScript in `extension/`.** The extension is a manifest, static rules, icons and a static help popup. The README, privacy policy and store listing all say so. `content_security_policy` in the manifest makes Chrome block every script in the popup, so do not loosen it.
- **Minimal permissions.** Use `declarativeNetRequestWithHostAccess`, not `declarativeNetRequest`, which adds a "Block content on any page" warning. A new search engine needs a new host permission, so update `PRIVACY.md` and `store/listing.md` too.
- **`action` in the manifest sets the toolbar icon and its popup.** Without it, Chrome shows the icon in gray on most sites, which looks as if the extension is off.
- **The popup is help only, with no input box.** Pasting into the address bar takes fewer steps. Without JavaScript, a form cannot remove stray spaces, and it would send the URI to a search engine whenever the redirect is off.
- **Only a trailing `/` means a folder.** Every other path opens as an object. Do not guess from file extensions: `_SUCCESS` is a file and `v1.2` can be a folder.
- **Only searches at `/` or `/search` are redirected.** `q` must also come before any `#`. A looser rule also catches Bing Images, News and Maps, which breaks the promise in `store/listing.md` that no other search changes. Image and news searches on Google and DuckDuckGo use the same paths as web searches, so they are still redirected.
- **The DuckDuckGo home page blocks the redirect.** Its `form-action` policy allows only its own sites. Do not remove that header to get around it, because that weakens the site's security. The address bar is not affected.
- **No region in console URLs.** An S3 URI does not contain one. For a bucket in another Region, the console shows a brief error and then switches by itself. Looking up the Region first would need JavaScript and access to S3 hosts.
- **The product name is "URI Jump for Amazon S3".** The [AWS trademark guidelines](https://aws.amazon.com/trademark-guidelines/) do not allow AWS trademarks in a product name, and give "YourApp for Amazon S3" as the format for referring to AWS. Do not shorten the name to "S3 URI Jump". Never use AWS logos or make "Amazon S3" larger than "URI Jump", and keep the "not affiliated" notice.
- **The git tag sets the version.** `version` and `version_name` in `extension/manifest.json` are placeholders, so do not raise them for a release. The `Package` job writes the real version into the ZIP. Chrome accepts only numbers in `version`, and not all zeros.
- **A build label tells builds apart.** It is the tag for a release and `dev-` plus the commit for any other build. It is in the name of the ZIP and in the version that Chrome shows, so keep the two the same. See [DEVELOPMENT.md](DEVELOPMENT.md#tell-builds-apart).
- **The repository and the ZIPs are still called `s3-uri-jump`.** They are identifiers, not the product name.

## Security

- `tests/extension.test.mjs` guards the promises made to users: no code, no extra permissions, and redirects to the S3 console only. If it fails, check the README, privacy policy and store listing before changing the expected values.
- The `Package` job in `.github/workflows/ci.yml` builds the published ZIP. Do not install npm packages in that job.
- The `Release` job runs only for version tags and is the only job with write access. Do not check out or run repository code in it, and keep its check of the ZIP's digest before the step that attests the build provenance.
- `.github/workflows/actions.lock` locks every GitHub Action to a commit. Do not edit it by hand. After changing a `uses:` line, run `gh actions-lock` and commit the result. Dependabot updates it together with the workflow.

## Checking behavior in Chrome

- If Playwright cannot find its browser, set `CHROME_PATH` to a Chromium that is already installed. See [DEVELOPMENT.md](DEVELOPMENT.md#run-the-tests).
- Pair every "not redirected" result with a search that must be redirected, in the same browser. An extension that did not load looks the same as a rule that does not match.
- With `--load-extension`, the first page after the browser starts is not redirected. This is not a bug for users: the store version, installed in Chrome 118, redirected it every time.
- Turn on developer mode before you reload an unpacked extension or change its settings. Otherwise Chrome disables it.
- The tests open search addresses directly. To check what the address bar itself does, such as completion or suggestions, drive a real window. On Linux, `Xvfb` and `xdotool` work.
- To see what leaves the browser, send all hosts to a local HTTPS server with `--host-resolver-rules` and log the requests. On the live sites, Google often shows a CAPTCHA to automated browsers.
- Signed out of AWS, a working redirect ends on the AWS sign-in page. Nobody can check the console pages behind it without an AWS account, so say that they are unverified.
- On Linux, Chrome does not hand `s3://` from the address bar to another app, so test that case on Windows or a Mac.

## Changing `extension/rules.json`

- Add a case to `tests/redirects.test.mjs` for every change, then run `npm test` with the default browser and with Chrome 118.
- Each `regexFilter` must match to the end of the URL. Chrome replaces only the matched part and keeps the rest.
- Keep each `regexFilter` simple. Chrome skips a rule whose compiled expression is larger than 2 KB.
- Higher `priority` wins, so the more specific rule needs the higher number.
