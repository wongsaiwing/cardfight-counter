# CardFight Counter

一個俾 **Cardfight!! Vanguard DivineZ** 玩家用嘅 iOS 計數 App（React Native + Expo），
專為 **DZ-TBP02「Persona 30th Anniversary」** 牌組設計：

- ⚡ **Energy 能量計**：追蹤 Energy Generator 嘅 0–10 能量
- 🃏 **Token 計數器**：追蹤塔羅 Token 同其他自訂 counter（22 張大阿爾克那預設）

## 介面（iPhone 17 Pro / Pro Max 優化）

**左側垂直 Tab 列**（96pt 固定寬，唔會同內容區重疊），兩個 Tab，**預設係能量頁**：

- ⚡ **能量 Tab（預設）**：深色底、能量數字置中，**右邊就係上（＋）下（−）80pt 大掣**；頂部係先後攻徽章＋撤銷／新對局
- 🃏 **Token Tab**：塔羅 Token 列表（22 張大阿爾克那預設＋自訂），＋／− ／移除
- **手機友好按鈕**：所有觸控目標 ≥ 48pt（能量 ＋/− 72pt、主操作 68pt 高、Token 行 52pt 掣）
- **iPhone 上鎖定橫向**（`app.json` orientation: landscape）——打牌時手機平放喺枱面
- **瀏覽器預覽**：自動套用 **iPhone 17 Pro 橫向解像度（2556 × 1179 物理像素）** 預覽框——視窗幾大都好，App 都係以呢個尺寸置中顯示（視窗太細就按比例縮細）
- 自動避開 Dynamic Island 安全區；**黑白單色主題**（純黑底、白字、灰色層次，重點按鈕白底黑字），大字體、大按鈕

實測截圖：[能量 Tab](screenshots/energy-tab.png) ｜ [Token Tab](screenshots/tokens-tab.png)

> 改完 `app.json`（例如 orientation）後，iPhone 上要喺 Expo Go **搖一搖 → Reload**（或完全關閉重開）先生效。

## 功能

### 能量計（單人）

跟足官方規則（[cf-vanguard.com](https://cf-vanguard.com/howto/new_system_vgd/)）：

| 操作 | 按鈕 | 規則 |
|---|---|---|
| 後攻開局 | 新對局 → 選「後攻」 | 第一次 Ride 時 +3 |
| 卡效加減 | 右欄 `＋` / `−` 大掣 | 所有 Energy Charge / Energy Blast |
| 出錯復原 | `↺ 撤銷` | 保留最近 50 步狀態，可逐步還原 |

能量規則（上限 10）：後攻開局 +3；其餘加減用右邊「＋」／「−」。
支付 7 能量抽 1 就撳「−」七下。App 不計算回合。

### Token 計數

- 預設 22 張大阿爾克那（愚者、魔術師、女教皇…），撳一下即加入
- 自訂名稱 Token（例如 `Arsène`、`Pixie`）
- 每個 counter 獨立 ＋/−，上限 999、下限 0
- 所有狀態會自動保存，重開 App 唔會流失

## 喺 iPhone 試玩（唔使 Mac）

1. 安裝 [Node.js](https://nodejs.org/)（≥ 22.13）同 [pnpm](https://pnpm.io/)（≥ 11）
2. iPhone 裝 **Expo Go**（App Store 免費）
3. 手機同電腦連接**同一個 Wi-Fi**

```bash
pnpm install
pnpm start
```

4. 用 iPhone 相機掃描終端機嘅 QR Code → 自動喺 Expo Go 開 App

> 每次改完代碼，Expo Go 會即時重新載入（Fast Refresh）。

## 喺電腦瀏覽器預覽（Web）

開發期間想快啲睇效果，唔使拎電話：

```bash
pnpm web        # 或者 pnpm start 之後撳 w
```

瀏覽器會自動打開（通常係 http://localhost:8081，**以終端機實際印出嘅 URL 為準**），直接顯示個 App（同手機版一樣嘅介面）。
注意：正式使用仍然以 iPhone（Expo Go）為準。

## H5 除錯（PC 瀏覽器）

1. `pnpm web` 開咗之後，喺 Chrome／Edge 撳 **F12** 開 DevTools：
   - **Console**：睇 log 同錯誤；Fast Refresh 改代碼即時更新
   - **Sources**：直接設 breakpoint（dev 模式有 source map，可以逐步除錯 TS 原始碼）
   - **Network**：睇 bundle 請求
2. 撳 **Ctrl+Shift+M**（裝置工具列）模擬 iPhone 尺寸，睇手機版面效果
3. 裝 **React DevTools** Chrome 擴充功能，可以睇元件樹同 state
4. **App 入面嘅錯誤**會以 LogBox 紅色覆蓋層顯示喺頁面上，㩒入去有詳細堆疊

> 想 debug iPhone Expo Go 上嘅 App（而唔係 H5）：喺 `pnpm start` 個終端機撳 **`j`**，
> 會喺 PC 瀏覽器開 Hermes debugger（Chrome DevTools 介面），可以即時斷點除錯手機上嘅 JS。

### 常見問題：bundle 解析失敗（Unable to resolve module）

如果瀏覽器顯示「Unable to resolve module …/expo-router/entry」，代表你開緊嘅係
**一個喺 `pnpm install`／node_modules 更新之前已經行緊嘅舊 server**。解決方法：

1. 搵到嗰個行緊 `pnpm start`／`pnpm web` 嘅終端機視窗，撳 **Ctrl+C** 停咗佢
2. 重新 `pnpm web`（用終端機印出嘅 URL，唔好硬記 8081）

## 測試同檢查

```bash
pnpm test        # Jest 單元測試（46 個測試）
pnpm typecheck   # TypeScript 嚴格模式檢查
pnpm lint        # ESLint（expo 設定）
npx expo-doctor  # 依賴/設定健康檢查
```

## 自動部署

公開網址係 **https://www.swwdomain.hk/cf-counter/**。

Push 去 `main` 會跑 GitHub Actions（`.github/workflows/deploy-web.yml`）：安裝依賴、跑 `pnpm test`、`pnpm lint` 同 `pnpm typecheck`、再 `pnpm expo export -p web`。Export 成功之後先用 rsync over SSH 將 `dist/` 入面嘅檔案同步去 VPS 嘅 `/var/www/swwdomain/cf-counter/`（`--delete` 清走舊資產）。`app.json` 嘅 `experiments.baseUrl` 係 `/cf-counter`，所以靜態資產 URL 會帶呢個前綴。

Pull request 只跑檢查同 export，唔會部署。喺 `main` 手動跑 workflow（`workflow_dispatch`）亦會部署。

SSH 只用 GitHub Actions secrets：`VPS_HOST`、`VPS_USER`、`VPS_SSH_KEY`、`VPS_SSH_KNOWN_HOSTS`。密鑰唔入庫。部署只替換 `/var/www/swwdomain/cf-counter/` 入面嘅檔案，唔會改 Nginx，亦唔會郁 `/` 同 `/uat/`。

本機 `pnpm web` 仍然係開發伺服器，唔係呢個公開路徑。

## 專案結構

```
src/
  app/                  # Expo Router 路由
    _layout.tsx         # 根佈局 + 狀態 Provider
    index.tsx           # 主畫面（左側 Tab 列 + 內容區）
  screens/              # 畫面（EnergyScreen、TokensPanel）
  components/           # 展示元件（CounterButton、TokenRow）
  domain/               # 純邏輯（energy 規則、token 管理、塔羅預設）——全部有單元測試
  state/                # Context 狀態層 + AsyncStorage 持久化
__tests__/              # Jest 測試
```

## 日後上 App Store

現階段係自用。想正式上架 iOS 時，用雲端 build（唔使 Mac）：

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform ios
```

詳見 [Expo 文件](https://docs.expo.dev/build/introduction/)。

## 版權備註

Cardfight!! Vanguard 係 ©Bushiroad 嘅產品；Persona 系列係 ©ATLUS / ©SEGA 嘅產品。
本 App 係粉絲自用工具，同以上公司冇任何關係，亦唔包含任何官方卡圖素材。
