# make.fun agy 建造提示词包 v1（2026-12-08）

每个 make.fun 建造任务（agy 执行）的 DESIGN.md 开头必须全文抄入本包，验收时逐条打勾。由来：点选场 v1（2180/13025）两个硬伤——封面热点偏暗、海箱截图和封面撞构图——全是做完才被发现，证明建造提示词本身漏了验收标准；评审（ChatGPT+Grok）一直在事后做，等于事后诸葛亮。

## 流程（Aaron 2026-12-08 定，一步不许跳）

1. **下前几名的作品下来给 ChatGPT 看**：参考，不抄袭，要有自己的想法。
2. **ChatGPT 出方案**（玩法 + 截图怎么拍）。
3. **Grok 审方案**，挑毛病，改完再动手。
4. **agy 按方案 + 本提示词包动手**。
5. **Grok 审成品**，再挑一轮。
6. **Muse 收尾、提交**。
7. 每轮复盘后把新教训写进本包，**提示词自己慢慢精进**——经验总结不是写完就完，要长进提示词里。

## 一、裁判机制（先写进 DESIGN.md 开头，agy 动手前必须读懂）

1. 裁判是 AI，两两对比，**只看截图 + 源码大纲**，不打开网站、不点按钮。截图就是作品本身。
2. 决赛轮重新评判，中间轮分数不作数；决赛热身只取 dev 榜前 200（游戏场）/按 RULES 取前 N。**先算自己离钱线多远，再决定值不值得改**——200 名开外时单变量改进够不着钱线，别白改。
3. 再交一次是整个仓库快照一起换，四张图都要重拍重传、全套检查重跑。验收不过就不交。

## 二、建造前必做（不动手先做完）

1. 拉官方榜单，看前 5–10 名的标题、分数、截图，把"前几名怎么赢"写进 DESIGN.md 再动手。行数据被官方扣住（metrics_withheld）时，看 Feed 最新作品封面代替，并注明"榜单被扣，用的 Feed 样本+时间"。
2. 读 RULES.txt 全文 + competition.yaml，把**第一条标准（生死线）**抄进 DESIGN.md——第一条不过线，后面全白搭。

## 三、截图硬要求（验收逐条打勾，不过不交）

1. **封面在 320x180 和 256x144 两档下，关键元素必须一眼认出**（数字/时钟/比分/热点/主角）。字在 256x144 下读不出就等于没有。
2. **每张截图讲不同的东西**：四张截图并排缩到 256x144 看，两张同一构图 = 浪费 25% 联系表，必须重拍其中一张（换特写、换场景、换节拍）。
3. 封面塞满真东西：关键数字 + 图表/状态 + 导航 + 真实内容；不要大面积留白、不要 hero 大图、不要一句空口号。
4. 手机截图必须有一张，且是真正排好的版，不是桌面版缩小残影。
5. 截图里出现的每个控件都必须在代码里是真功能；数字前后一致、能互相算出来。
6. 真浏览器跑通全流程，0 console 报错、0 外部请求；四张截图逐张在两档缩略图下并排检查通过，才能交。

## 四、迭代纪律

1. 一次只改一个变量；不要把两个子改动捆成一次提交。
2. 提交时必须传 `--title`（不传网站会自动生成两个词当公开名）。
3. 每次 grade-local 前必须先 git commit（本地提交即可，不要 push；实验目录无 remote）。
4. bundle 只圈本次会话（--no-discover + --session）；transcript 永远用 transcript_full.jsonl（缩略版 transcript.jsonl 会判作者身份 0 分）。

## 五、评审纪律（给 ChatGPT/Grok 的）

1. 评审前先给"计分规则原文 + 源码关键结构 + 四张截图两档缩略图"，逼它对着原文和图说。
2. AI 评审引用不存在的代码/规则时，一律先对源码和 RULES 原文核实再采信（ChatGPT 曾一本正经幻觉 Nonogram 源码）。
3. 交叉评审至少一轮；定案只留一个变量；两边都认、预期提分最大的才做。

## 六、提交前核对清单

- [ ] README 三徽章 + 赏金页链接 + 一段规则说明；About 设 website + makefun topic（缺一个就 422 打回）
- [x] 四张截图两档缩略图并排验收通过，无撞构图（已在 headless Chromium 预览验收；正式 `screenshots/` 留空待 Muse 拍摄）
- [x] 真浏览器全流程 0 报错、0 外部请求
- [ ] `--title` 已传；入场费 $0（提示付费就停下报回）
- [ ] bundle 只圈本次会话；transcript_full.jsonl 已打包

---

# SUNSPLIT — Build Spec & Verification Report

## 1. Identity & Feed Differentiation

- **Competition**: `best-spot-the-difference-game-20261215-0400` (Feed sample observation from brief: rival entries lean heavily into dark `Twin*` lantern/night palettes with small HUDs and thin rings).
- **SUNSPLIT Hook**: *"The mirror lies in daylight: every reflection swaps something."*
- **Visual Differentiation**:
  - High-key **bright daylight** illustrated architectural & landscape scenes across 6 distinct sunlit districts.
  - **Giant remaining counter** (`"3 LEFT"` at `68px` bold on desktop 1280x800; `"8 LEFT"` at `62px` bold on phone portrait 540x1169) readable effortlessly at both `320x180` and `256x144`.
  - **Oversized permanent double rings** (thick dark contrast halo + cyan `#00E5FF` outer + gold `#FFD000` inner) on BOTH panels.
  - **Central glowing mirror fracture divider** (golden-cyan prismatic crack) that pulses and emits an energy bridge connecting paired finds.

## 2. Real Authored Data Counts (6 Districts · 12 Scenes · 120 Differences)

Every difference is an authored entry `{ id, type, x, y, r, label, left, right }` in `game/src/differences.js`. Both panels render from ONE deterministic scene painter in `game/src/scenes.js`; reflection applies only the authored differences (zero random differences).

| # | District | Timer | Scene 1 (Diffs) | Scene 2 (Diffs) | District Total |
|---|---|---:|---|---|---:|
| 1 | Morning Market | 120s | Sunlit Plaza (8) | Baker's Alley (8) | 16 |
| 2 | Noon Harbor | 115s | Lighthouse Cove (9) | Regatta Pier (9) | 18 |
| 3 | Glass Garden | 110s | Sun Conservatory (10) | Orchid Pavilion (10) | 20 |
| 4 | Clockwork Station | 105s | Grand Concourse (11) | Express Viaduct (11) | 22 |
| 5 | Snowfall Village | 100s | Alpine Square (12) | Glacier Bridge (12) | 24 |
| 6 | Sky Observatory | 105s | Helios Dome (10) | Cloudship Deck (10) | 20 |
| **Total** | **6 Districts** | — | **12 Scenes** | **120 Unique IDs** | **120** |

Difference type distribution across all 120 entries:
- `colour`: 38
- `shape`: 20
- `detail`: 20
- `missing`: 17
- `added`: 13
- `move`: 12

## 3. Mechanics Implemented (All Real & Interactive)

- **Dual Panels**: Side-by-side on desktop (`1280x800`), stacked vertically edge-to-edge on phone portrait (`540x1169`, zero black bars). Clicking/tapping EITHER panel finds the pair.
- **Scoring & Streak**: Base `100 × streak`; consecutive finds within `7s` raise multiplier `x1 → x2 → x3` (`+100`, `+200`, `+300`). Level clear awards `round(timeLeft) × 10` time bonus + `+250` **PERFECT** badge bonus for zero wrong clicks + 1–3 stars.
- **Wrong Click Penalty**: `-8s` from timer, bold red `X` flash, `"-8 SEC"` popup, streak resets to `x1`, low WebAudio buzz.
- **Hints (`H` key + HUD button)**: 3 per scene, 20s cooldown, 2s pulsing gold outline + `HINT` beacon on BOTH panels. Never auto-finds.
- **Low-Time Alert**: Last 20s triggers crimson timer card, red timer bar, and pulsing red playfield border; 0s triggers Time-Up modal with Retry (`R`) & District Map.
- **Progression & Modals**: Level Complete modal (`N` for next scene), 6-District Progress Map with unlocked level select & star counts, Campaign Complete screen after Scene 12.
- **Full Keyboard Play**: `Arrow` keys move magnifier cursor + mirrored reticle, `Tab` switches panel, `Enter`/`Space` clicks, `H` hint, `M` mute, `R` restart, `N` next, `Esc` map.
- **Audio (`audio.js`)**: Pure WebAudio synth (streak-pitched find chimes, hint shimmer, wrong buzz, win fanfare, time-up tone), toggleable with `M` or HUD button.

## 4. File Architecture (`game/` = 137,774 bytes < 160 KB)

| File | Bytes | Single Responsibility |
|---|---:|---|
| `game/index.html` | 4,912 | Semantic desktop + phone HUD layout, stage canvas, modal shell |
| `game/style.css` | 12,533 | Bright daylight styling, `68px` hero counter, true portrait mobile layout |
| `game/src/main.js` | 14,194 | Boot, rAF loop, HUD/modal DOM wiring, `?shot=` hook |
| `game/src/differences.js` | 21,550 | 6 districts, 12 scenes, 120 authored differences + fair dual-panel hit test |
| `game/src/scenes.js` | 42,759 | 6 district / 12 scene bright daylight vector painters + shared primitives |
| `game/src/engine.js` | 12,204 | State machine, timer, 7s streak multiplier, hints, scoring, stars, persistence |
| `game/src/render.js` | 19,089 | Cached offscreen panels, fracture seam, double rings, bursts, hints, magnifier |
| `game/src/input.js` | 3,368 | Pointer/touch mapping + keyboard magnifier cursor & hotkeys |
| `game/src/audio.js` | 2,481 | Offline WebAudio procedural sound synthesizer |
| `game/src/shots.js` | 4,684 | Deterministic `?shot=cover|burst|late|phone&seed=N` staging |
| **Total `game/`** | **137,774** | **100% fits in `dossier.json` (`138,507 / 163,840` bytes, zero truncation)** |

## 5. Deterministic Screenshot Staging (`shots.json`)

| Shot | Query | Viewport | Exact Staged Composition |
|---|---|---|---|
| `1-cover.jpg` | `?shot=cover&seed=1` | `1280×800` | Morning Market Scene 1 (`market-1`), 5/8 found (5 oversized ring pairs), 3 unfound glaringly visible (red→blue awning, missing ginger cat, extra magenta flag), giant `3 LEFT` (`68px`), timer `1:42`, streak `x3`, score `1,200` |
| `2-burst.jpg` | `?shot=burst&seed=1` | `1280×800` | Glass Garden Scene 5 (`garden-1`), 7/10 found, active gold koi starburst + fracture bridge + `+300` popup + `★ 3x STREAK ★` banner, `HINT 2`, score `1,800` |
| `3-late.jpg` | `?shot=late&seed=1` | `1280×800` | Clockwork Station Scene 8/12 (`station-2`), 8/11 found, pulsing gold `HINT` outline on crimson→blue locomotive, district progress `4/6`, urgent red `0:19` timer + red border |
| `4-phone.jpg` | `?shot=phone&seed=1` | `540×1169` | Snowfall Village Scene 9 (`village-1`), edge-to-edge stacked portrait panels (no black bars), 4/12 found, giant `8 LEFT` (`62px`) bottom HUD + `HINT 3` / `🔥 x3` / `900 PTS` / `MAP 6D` chips |

## 6. Acceptance Checklist (Build & Headless Verification)

- [x] **Zero external assets / zero network / zero `http` or `https` strings in `game/`** — grep verified (`0` matches in `game/`), Chromium network trace verified (`0` external requests across all 4 shots + live play).
- [x] **Total `game/` < 160 KB & zero dossier truncation** — `137,774` bytes; dry-run `buildDossier()` produced `138,507 / 163,840` text bytes with `Truncated? false`.
- [x] **Exact authored counts = 6 districts, 12 scenes, 120 differences** — `[8,8,9,9,10,10,11,11,12,12,10,10]` = `120` unique IDs across all 6 difference types.
- [x] **Every one of 120 differences clickable & visually distinct** — `240/240` left+right panel centers pass `hitTestDifference`; headless Chromium pixel-diff confirmed `120/120` differences have genuine rendered pixel divergence between Left and Right panels (`zeroDiffIds: []`).
- [x] **Live browser interaction verified (0 console errors)** — left-panel find (`+100`, `x1`), right-panel find (`+200`, `x2`, total `300`), miss penalty (`-8s`, streak reset to `x1`), `H` hint (`hintsLeft: 2`, `activeHint: true`, does not auto-find), keyboard `ArrowRight` + `Tab` magnifier cursor verified.
- [x] **All 4 shots staged with `window.__shotReady = true` and visually inspected at `256×144` & `320×180`** — zero duplicate compositions, giant counters legible at `256×144`, true mobile portrait layout on `4-phone`, consistent HUD arithmetic.
- [x] **Starter files respected** — `vendor/`, `LICENSE`, `.makefun/owner.json` untouched; `main.ts` logic untouched (header comment only); `screenshots/` left empty for Muse.
