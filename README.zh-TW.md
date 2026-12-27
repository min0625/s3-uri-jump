# S3 URI Jump

[English](README.md) | 繁體中文

一個很小的 Chrome 擴充功能。在網址列貼上 `s3://` 路徑、按 Enter，就會直接開啟 Amazon S3 主控台裡對應的 bucket、資料夾或檔案。

裡面沒有任何 JavaScript，只有一份 manifest、三條轉址規則和圖示。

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

1. 下載或 clone 這個 repo。
2. 開啟 `chrome://extensions`，打開「開發人員模式」。
3. 點「載入未封裝項目」，選擇 `extension` 資料夾。

需要 Chrome 118 以上版本，且預設搜尋引擎為 Google、Bing 或 DuckDuckGo。

工具列圖示點了不會有反應，所以不需要固定在工具列上。

## 運作原理

Chrome 不認得 `s3://`，所以會把它當成搜尋字串。這個擴充功能使用 Chrome 的 [`declarativeNetRequest`](https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest) API，在搜尋送出瀏覽器之前就改導向 S3 主控台。規則內容請見 [`extension/rules.json`](extension/rules.json)。

## 權限

安裝時，Chrome 會警告這個擴充功能可以：

> 讀取及變更你在duckduckgo.com、www.bing.com和www.google.com的資料

- **為什麼需要：** Chrome 規定要有這項權限，擴充功能才能轉址這些網站的搜尋。
- **用在哪裡：** 只用來轉址。擴充功能裡沒有任何能讀取或變更網頁的程式碼，可以到 [`extension`](extension) 資料夾查看。
- **不包含什麼：** 其他任何網站，包括 Gmail（`mail.google.com`）和 Google 雲端硬碟（`drive.google.com`）。

詳見[隱私權政策](PRIVACY.md)（英文）。

## 已知限制

- **結尾沒有 `/` 的資料夾路徑**會被當成檔案開啟，因為單看路徑分不出是哪一種。在結尾加上 `/` 就會開啟資料夾。
- **bucket 在其他 region** 時，主控台可能會先短暫顯示錯誤，再自動切換到正確的 region。
- **帶引號的路徑和 access point ARN**（`"s3://..."`、`s3://arn:...`）不會轉址，會變成一般搜尋，因此搜尋引擎會收到這些內容。
- **以 S3 路徑開頭、後面又接其他文字的搜尋**也會被轉址，因為檔名可以包含空格。
- 不支援 **AWS 中國區和 AWS GovCloud (US)** 的主控台。

## 疑難排解

**跳出其他軟體，或 Chrome 詢問是否要開啟其他軟體。** WinSCP、FileZilla Pro 等檔案傳輸軟體可能會登記成 `s3://` 連結的開啟程式。請先按 <kbd>Ctrl</kbd>+<kbd>K</kbd> 再貼上，強制使用搜尋；或到系統設定更改 `S3` 連結的預設應用程式。

**停在搜尋結果頁。** 可能有其他會封鎖或改寫搜尋的擴充功能優先生效。請先停用它再試一次。

**主控台有開啟，但顯示錯誤。** 這表示轉址成功。如果路徑是資料夾，請在結尾加上 `/` 再試一次；如果不是，請確認登入的 AWS 帳號正確、你有權限檢視該檔案，以及公司是否規定要連上公司 VPN。

## 打包上架到 Chrome 線上應用程式商店

`manifest.json` 必須在 ZIP 的最外層。請在 repo 根目錄執行：

```powershell
# Windows PowerShell
Compress-Archive -Path extension\*, LICENSE, NOTICE -DestinationPath s3-uri-jump.zip -Force
```

```sh
# macOS 或 Linux
(cd extension && zip -r ../s3-uri-jump.zip .) && zip s3-uri-jump.zip LICENSE NOTICE
```

商店文案和圖片放在 [`store/`](store)。

## 測試

測試會在 Chromium 載入擴充功能，檢查每種搜尋會被轉到哪裡。需要 Node.js 22 以上版本，不需要 AWS 帳號。

```sh
npm ci
npx playwright install chromium
npm test
```

每個 pull request 都會由 GitHub Actions 在 Linux 和 Windows 上打包並測試，每次執行結果都會附上 ZIP。

## 授權

Copyright 2026 The s3-uri-jump Authors。採用 [Apache License 2.0](LICENSE) 授權。

本專案與 Amazon Web Services 無關，也未獲其認可或贊助。AWS 和 Amazon S3 是 Amazon.com, Inc. 或其關係企業的商標。
