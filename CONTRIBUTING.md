# Contributing

Open a pull request against `main`. Read [AGENTS.md](AGENTS.md) first: it lists the design decisions and the rules for changing redirects.

## Try your changes

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and select the `extension` folder.
3. After each change, click the reload button on the extension's card.

## Run the tests

The tests load the extension in Chromium and check where each search is redirected. They need Node.js 22 or later, but no AWS account.

```sh
npm ci
npx playwright install chromium
npm test
```

GitHub Actions packages and tests the extension on Linux and Windows for every pull request, and attaches the ZIP to each run.

## Publish to the Chrome Web Store

These steps are for maintainers.

1. Raise `version` in `extension/manifest.json`. Every upload needs a higher number than the last one.
2. Get `s3-uri-jump.zip` from the latest GitHub Actions run on `main`, or build it from the repository root. `manifest.json` must be at the root of the ZIP.

   ```powershell
   # Windows PowerShell
   Compress-Archive -Path extension\*, LICENSE, NOTICE -DestinationPath s3-uri-jump.zip -Force
   ```

   ```sh
   # macOS or Linux
   (cd extension && zip -r ../s3-uri-jump.zip .) && zip s3-uri-jump.zip LICENSE NOTICE
   ```

3. Upload the ZIP in the Developer Dashboard. The listing text and images are in [`store/`](store).
