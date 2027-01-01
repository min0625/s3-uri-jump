# Development

How to test, package and publish the extension. [AGENTS.md](AGENTS.md) lists the design decisions and the rules for changing redirects.

## Try your changes

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and select the `extension` folder.
3. After each change, click the reload button on the extension's card.

## Run the tests

There are two test files. They need Node.js 22 or later, but no AWS account.

- `tests/redirects.test.mjs` loads the extension in Chromium and checks where each search is redirected. It also checks the examples in the popup.
- `tests/extension.test.mjs` checks that the extension has no code, no extra permissions, and redirects only to the S3 console.

```sh
npm ci
npx playwright install chromium
npm test
```

For every pull request, GitHub Actions builds the ZIP, attaches it to the run, and tests it on Linux and Windows.

## Change the GitHub Actions workflow

After adding or changing a `uses:` line, update the lock file and commit it. Otherwise the workflow does not start.

```sh
gh extension install github/gh-actions-lock
gh actions-lock
```

## Publish to the Chrome Web Store

1. Raise `version` in `extension/manifest.json` and merge it into `main`. Every upload needs a higher number than the last one.
2. Tag that commit with `v` and the same number, then push the tag. Tags in this repository cannot be moved or deleted, so check the number first.

   ```sh
   git switch main
   git pull
   git tag v1.1.0
   git push origin v1.1.0
   ```

   GitHub Actions runs the tests, signs a record of where the ZIP was built, and creates a GitHub release with `s3-uri-jump.zip`. Do not create the release on the GitHub website, or this step fails.
3. Download the ZIP from the release and upload it in the Developer Dashboard without changing it. This keeps the store version the same as the tag. The listing text and images are in [`store/`](store).

If the store rejects a version, fix it and publish the next number.

### Build the ZIP by hand

You only need this to try the ZIP before a release. Run it from the repository root. `manifest.json` must be at the root of the ZIP.

```powershell
# Windows PowerShell
Compress-Archive -Path extension\*, LICENSE, NOTICE -DestinationPath s3-uri-jump.zip -Force
```

```sh
# macOS or Linux
(cd extension && zip -r ../s3-uri-jump.zip .) && zip s3-uri-jump.zip LICENSE NOTICE
```
