# Verify the extension

English | [繁體中文](VERIFY.zh-TW.md)

These steps are optional. Chrome already checks the signature of every extension from the Chrome Web Store, but it does not show which source code an extension was built from. You can check that yourself, for example for a security review. You need the [GitHub CLI](https://cli.github.com/), signed in to any GitHub account. In the commands, replace `vX.Y.Z` with the version, such as `v1.0.0`.

1. Find the version of the extension in `chrome://extensions`, and download `s3-uri-jump-vX.Y.Z.zip` for that version from [Releases](https://github.com/min0625/s3-uri-jump/releases). For version 1.0.0, the file is called `s3-uri-jump.zip`, so use that name in step 2.
2. Check that the ZIP is the one that was published in the release:

   ```sh
   gh release verify-asset vX.Y.Z s3-uri-jump-vX.Y.Z.zip --repo min0625/s3-uri-jump
   ```

3. Check that GitHub Actions built the ZIP from that version of the code in this repository. Version 1.0.0 was released before this record was added, so skip this step for it.

   The code has the placeholder version `0.0.0.1` (`dev`) in `manifest.json`. For a release, GitHub Actions replaces it with the version from the tag and changes nothing else.

   ```sh
   gh attestation verify s3-uri-jump-vX.Y.Z.zip --repo min0625/s3-uri-jump --signer-workflow min0625/s3-uri-jump/.github/workflows/ci.yml --source-ref refs/tags/vX.Y.Z
   ```

4. Unpack the ZIP and compare it with the files that Chrome installed. To find them, open `chrome://version`, go to the folder next to **Profile Path**, then open `Extensions/ilabihodffolmhgkiecdmgghndacjbca` and the folder for that version.

Chrome and the Chrome Web Store change some files, so the installed files are not an exact copy of the ZIP. Expect these differences:

- An extra `_metadata` folder.
- A `manifest.json` that may be laid out differently and may have an added `key`, `update_url` and `differential_fingerprint`.
- Different bytes in the files in `icons`. Chrome re-encodes the icons when it installs the extension, but the images look the same.

The permissions in `manifest.json` and all other files should be the same. If they are not, please [report it](SECURITY.md).
