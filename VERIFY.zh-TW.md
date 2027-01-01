# 驗證擴充功能

[English](VERIFY.md) | 繁體中文

這些步驟不是必要的。Chrome 會自動驗證線上應用程式商店擴充功能的簽章，但不會顯示擴充功能是從哪份原始碼打包的。如果有需要（例如公司的資安審查），可以自己檢查。需要先安裝 [GitHub CLI](https://cli.github.com/)，並登入任一 GitHub 帳號。請把指令中的 `vX.Y.Z` 換成版本號，例如 `v1.0.0`。

1. 在 `chrome://extensions` 查看擴充功能的版本，再到 [Releases](https://github.com/min0625/s3-uri-jump/releases) 下載該版本的 `s3-uri-jump-vX.Y.Z.zip`。1.0.0 版的檔名是 `s3-uri-jump.zip`，請在步驟 2 改用這個檔名。
2. 確認這份 ZIP 就是該 release 發布的檔案：

   ```sh
   gh release verify-asset vX.Y.Z s3-uri-jump-vX.Y.Z.zip --repo min0625/s3-uri-jump
   ```

3. 確認這份 ZIP 是 GitHub Actions 用本專案該版本的原始碼打包的。1.0.0 版發布時還沒有這項紀錄，請略過這一步。

   原始碼的 `manifest.json` 裡是佔位版本 `0.0.0.1`（`dev`）。發布時，GitHub Actions 會換成 tag 的版本號，其他內容都不變。

   ```sh
   gh attestation verify s3-uri-jump-vX.Y.Z.zip --repo min0625/s3-uri-jump --signer-workflow min0625/s3-uri-jump/.github/workflows/ci.yml --source-ref refs/tags/vX.Y.Z
   ```

4. 解壓縮 ZIP，和 Chrome 安裝的檔案比對。開啟 `chrome://version`，前往「設定檔路徑」所列的資料夾，再依序打開 `Extensions/ilabihodffolmhgkiecdmgghndacjbca` 和該版本的資料夾，就能找到安裝的檔案。

Chrome 和 Chrome 線上應用程式商店會更動部分檔案，所以安裝的檔案不會和 ZIP 完全相同。正常的差異如下：

- 多了 `_metadata` 資料夾。
- `manifest.json` 的排版可能不同，並可能多出 `key`、`update_url` 和 `differential_fingerprint`。
- `icons` 裡的檔案內容不同。Chrome 安裝時會重新編碼圖示，但圖片看起來一樣。

`manifest.json` 裡的權限和其他所有檔案都應該相同。如果不同，請[回報](SECURITY.md)（英文）。
