# Development

How to test and publish the extension. [AGENTS.md](AGENTS.md) lists the design decisions and the rules for changing redirects.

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

To test with another browser, set `CHROME_PATH`. Use Chromium or [Chrome for Testing](https://googlechromelabs.github.io/chrome-for-testing/), because Google Chrome does not load extensions from the command line. For example, test the oldest supported version, Chrome 118, after changing the rules, the manifest or the popup:

```sh
CHROME_PATH=/path/to/chrome-118/chrome npm test
```

For every pull request, GitHub Actions builds the ZIP, attaches it to the run, and tests it on Linux and Windows. To try the ZIP, download it from the run.

## Tell builds apart

The name of the ZIP and the version in `chrome://extensions` show where a build came from. Only a ZIP without `dev` in its name can go to the Chrome Web Store.

| Build | ZIP | Version in Chrome |
| --- | --- | --- |
| Tag `vX.Y.Z` | `s3-uri-jump-vX.Y.Z.zip` | `X.Y.Z` |
| Pull request or `main`, at commit `a1b2c3d` | `s3-uri-jump-dev-a1b2c3d.zip` | `dev-a1b2c3d` |
| Loaded from source | None | `dev` |

A pull request build also includes the latest changes on `main`, because GitHub merges them before the run.

## Change the GitHub Actions workflow

After adding or changing a `uses:` line, update the lock file and commit it. Otherwise the workflow does not start.

```sh
gh extension install github/gh-actions-lock
gh actions-lock
```

## Publish to the Chrome Web Store

The git tag sets the version. `extension/manifest.json` always has the placeholder version `0.0.0.1`, which Chrome shows as `dev`, so do not change it.

1. Check that the latest GitHub Actions run on `main` passed.
2. Tag the latest commit on `main` with the new version, then push the tag. In the commands below, replace `X.Y.Z` with the version number. Every upload to the store needs a higher number than the last one. Tags in this repository cannot be moved or deleted, so check the number first.

   ```sh
   git switch main
   git pull
   git tag vX.Y.Z
   git push origin vX.Y.Z
   ```

   GitHub Actions writes the version into the ZIP, runs the tests, signs a record of where the ZIP was built, and creates a GitHub release with the ZIP. Do not create the release on the GitHub website, or this step fails.
3. Download the ZIP from the release and upload it in the Developer Dashboard without changing it. The listing text and images are in [`store/`](store).

If the run fails because of a bug, or the store rejects the version, fix it and publish the next number.
