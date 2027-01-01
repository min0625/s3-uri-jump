# URI Jump for Amazon S3

[English](README.md) | 繁體中文

一個很小的 Chrome 擴充功能。在網址列貼上 `s3://` 路徑、按 Enter，就會直接開啟 Amazon S3 主控台裡對應的 bucket、資料夾或檔案。

![Chrome 網址列貼上 s3://my-bucket/data/report.csv 的畫面，下方表格列出 bucket、資料夾和檔案的路徑各會開啟 S3 主控台的哪個頁面](store/screenshot-1280x800.png)

裡面沒有任何 JavaScript，只有一份 manifest、三條轉址規則、圖示和一個小小的說明視窗。

## 各種路徑會開啟什麼

| 貼上的內容 | 開啟的頁面 |
| --- | --- |
| `s3://my-bucket` | 該 bucket 的物件清單 |
| `s3://my-bucket/logs/` | `logs/` 資料夾 |
| `s3://my-bucket/data/report.csv` | 該檔案的詳細資料頁 |
| `s3://my-bucket/data/_SUCCESS` | 該檔案的詳細資料頁 |

路徑以 `/` 結尾就當成資料夾，其他一律當成檔案。

`s3a://` 和 `s3n://` 也適用。不需要設定 region，因為開啟的是全域主控台網址 `console.aws.amazon.com/s3/...`。

## 安裝

**[從 Chrome 線上應用程式商店安裝](https://chromewebstore.google.com/detail/ilabihodffolmhgkiecdmgghndacjbca)**

需要 Chrome 118 以上版本，且預設搜尋引擎為 Google、Bing 或 DuckDuckGo。

點工具列圖示只會顯示簡短的用法說明，所以不需要固定在工具列上。

如果想改用原始碼執行，請見 [DEVELOPMENT.md](DEVELOPMENT.md#try-your-changes)（英文）。

## 運作原理

Chrome 不認得 `s3://`，所以會把它當成搜尋字串。這個擴充功能使用 Chrome 的 [`declarativeNetRequest`](https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest) API，在搜尋送出瀏覽器之前就改導向 S3 主控台。規則內容請見 [`extension/rules.json`](extension/rules.json)。

## 權限

安裝時，Chrome 會警告這個擴充功能可以：

```text
讀取及變更你在duckduckgo.com、www.bing.com和www.google.com的資料
```

- **為什麼需要：** Chrome 規定要有這項權限，擴充功能才能轉址這些網站的搜尋。
- **用在哪裡：** 只用來轉址。擴充功能裡沒有任何能讀取或變更網頁的程式碼，可以到 [`extension`](extension) 資料夾查看。
- **不包含什麼：** 其他任何網站，包括 Gmail（`mail.google.com`）和 Google 雲端硬碟（`drive.google.com`）。

詳見[隱私權政策](PRIVACY.md)（英文）。

## 驗證擴充功能

Chrome 不會顯示擴充功能是從哪份原始碼打包的，但你可以自己檢查。需要先安裝 [GitHub CLI](https://cli.github.com/)，並登入任一 GitHub 帳號。請把指令中的 `vX.Y.Z` 換成版本號，例如 `v1.0.0`。

1. 在 `chrome://extensions` 查看擴充功能的版本，再到 [Releases](https://github.com/min0625/s3-uri-jump/releases) 下載該版本的 `s3-uri-jump.zip`。
2. 確認這份 ZIP 就是該 release 發布的檔案：

   ```sh
   gh release verify-asset vX.Y.Z s3-uri-jump.zip --repo min0625/s3-uri-jump
   ```

3. 確認這份 ZIP 是 GitHub Actions 用本專案該版本的原始碼打包的。1.0.0 版發布時還沒有這項紀錄，請略過這一步。

   ```sh
   gh attestation verify s3-uri-jump.zip --repo min0625/s3-uri-jump --signer-workflow min0625/s3-uri-jump/.github/workflows/ci.yml --source-ref refs/tags/vX.Y.Z
   ```

4. 解壓縮 ZIP，和 Chrome 安裝的檔案比對。開啟 `chrome://version`，前往「設定檔路徑」所列的資料夾，再依序打開 `Extensions/ilabihodffolmhgkiecdmgghndacjbca` 和該版本的資料夾，就能找到安裝的檔案。

Chrome 和 Chrome 線上應用程式商店會更動部分檔案，所以安裝的檔案不會和 ZIP 完全相同。正常的差異如下：

- 多了 `_metadata` 資料夾。
- `manifest.json` 的排版可能不同，並可能多出 `key`、`update_url` 和 `differential_fingerprint`。
- `icons` 裡的檔案內容不同。Chrome 安裝時會重新編碼圖示，但圖片看起來一樣。

`manifest.json` 裡的權限和其他所有檔案都應該相同。如果不同，請[回報](SECURITY.md)（英文）。

## 已知限制

- **結尾沒有 `/` 的資料夾路徑**會被當成檔案開啟，因為單看路徑分不出是哪一種。在結尾加上 `/` 就會開啟資料夾。
- **bucket 在其他 region** 時，主控台可能會先短暫顯示錯誤，再自動切換到正確的 region。
- **Directory bucket**（名稱以 `--x-s3` 結尾，用於 S3 Express One Zone）尚未測試，可能無法正確開啟。
- **帶引號的路徑和 access point ARN**（`"s3://..."`、`s3://arn:...`）不會轉址，會變成一般搜尋，因此搜尋引擎會收到這些內容。
- **無痕視窗**預設不會轉址，因為 Chrome 在無痕模式會停用擴充功能。S3 路徑會變成一般搜尋，因此搜尋引擎會收到這些內容。如果要在無痕視窗使用，請到 `chrome://extensions` 開啟這個擴充功能的詳細資料，打開「允許在無痕模式中執行」。
- **路徑後面接的其他文字**（例如 `s3://my-bucket/logs/ access denied`）會被當成檔名的一部分，因為檔名可以包含空格。如果文字直接接在 bucket 名稱後面（例如 `s3://my-bucket access denied`），則會變成一般搜尋，因此搜尋引擎會收到這些內容。
- 不支援 **AWS 中國區和 AWS GovCloud (US)** 的主控台。

## 疑難排解

**安裝時顯示「安全瀏覽強化防護功能不信任這個擴充功能」。** 開啟強化防護時，Chrome 會對新開發人員的擴充功能顯示這則訊息。新開發人員[通常需要幾個月](https://support.google.com/chrome_webstore/answer/2664769?hl=zh-Hant)才能獲得信任。如果要繼續，請點「繼續安裝」。

**跳出其他軟體，或 Chrome 詢問是否要開啟其他軟體。** WinSCP、FileZilla Pro 等檔案傳輸軟體可能會登記成 `s3://` 連結的開啟程式。請先按 <kbd>Ctrl</kbd>+<kbd>K</kbd>（Mac 為 <kbd>⌘</kbd>+<kbd>Option</kbd>+<kbd>F</kbd>）再貼上，強制使用搜尋；或到系統設定更改 `S3` 連結的預設應用程式。如果 Chrome 有開啟搜尋建議，強制使用搜尋時，貼上的路徑也會送到搜尋引擎。

**停在搜尋結果頁。** 請先確認預設搜尋引擎是 Google、Bing 或 DuckDuckGo，而且路徑不屬於[已知限制](#已知限制)列出的情況。如果都沒問題，可能是其他會封鎖或改寫搜尋的擴充功能優先生效，請停用它再試一次。

**主控台有開啟，但顯示錯誤。** 這表示轉址成功。如果路徑是資料夾，請在結尾加上 `/` 再試一次；如果不是，請確認登入的 AWS 帳號正確、你有權限檢視該檔案，以及公司是否規定要連上公司 VPN。

## 開發

測試和打包步驟請見 [DEVELOPMENT.md](DEVELOPMENT.md)（英文）。

## 授權

Copyright 2026 The s3-uri-jump Authors。採用 [Apache License 2.0](LICENSE) 授權。

本專案與 Amazon Web Services 無關，也未獲其認可或贊助。AWS 和 Amazon S3 是 Amazon.com, Inc. 或其關係企業的商標。
