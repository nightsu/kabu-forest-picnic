# 卡布的森林野餐

一个温柔的亲子网页小游戏。装好野餐篮，去森林里遇见蝴蝶、小青蛙和树洞里的小猫头鹰，和小兔、小熊、小松鼠一起分享食物，再留下一张正视镜头的野餐纪念照。

**在线游玩：<https://nightsu.github.io/kabu-forest-picnic/>**

## 玩法

1. **装好篮子**：从六样食物和饮品（苹果、香蕉、面包、草莓、胡萝卜、水壶）中选择喜欢的，点一下装入，再点一下取出。
2. **走进森林**：点花丛、池塘和树洞，遇见蝴蝶、小青蛙和小猫头鹰。蝴蝶的双翅独立扑动沿大弧线飞回；小青蛙蹲下蓄力后高跳落水；小猫头鹰从树洞探出头扑棱着翅膀停上树桩。再次点击可以重播。探索是可选的，不要求全部找到。
3. **一起野餐**：
   - 点点野餐篮，在 3/4 斜俯视敞开野餐篮里选食物，再点小兔、小熊或小松鼠即可分享，吃到各自最爱的食物（小兔→胡萝卜、小熊→草莓、小松鼠→香蕉）会触发特别开心的庆祝动画与专属配音；选中后不想喂了也可以点篮子上方的手持气泡放回；
   - 不选食物时，点击小动物的不同身体部位会触发不同动画与各自独立声线的角色回应：**摸头/摸耳朵**眯眼享受、**戳肚子**软萌摇晃、**挠脚底**抖脚咯咯大笑、**点小手**招手打招呼；
   - 发现的蝴蝶、小青蛙和小猫头鹰会来到野餐草坪一起陪伴；点击天空的太阳/雨云可以切换晴雨天气，下雨时草地右侧会撑起弯杆大遮雨伞，小动物们躲在伞檐下继续野餐。
4. **留下回忆**：分享至少一样食物后，系统会自动让三只小动物正视镜头并生成、下载 `1800 × 1260` 的 PNG 纪念照，保留当前天气、野餐餐盘内容与探索伙伴。可以回去再坐一会儿或重新出发。

没有分数、倒计时、失败惩罚、广告、登录或分析追踪。面向尚未识字的孩子：以图画按钮与分角色中文配音为主导，支持桌面端、手机竖屏全宽大舞台与手机横屏全屏绘本模式，并尊重系统的“减少动态效果”设置。

## 技术栈

- **React 19 + TypeScript**（`strict`、`noUncheckedIndexedAccess`）
- **Vite+**：开发、构建、格式化、Oxlint、Vitest
- **Rive（`@rive-app/react-webgl2`）+ 纯内联矢量 SVG**：
  - 统一矢量舞台（`picnic-stage.riv`）与三只矢量角色（`rabbit.riv`、`bear.riv`、`squirrel.riv`），零外部 `.webp` 切图；
  - 启动预加载 WASM 与 `.riv` 缓存、柔和呼吸加载幕布、跨阶段 Canvas 保活（无黑闪）、前景遮雨伞檐分层（保证长耳朵自然收在伞檐后）。
- **Motion**：按钮触感、场景过渡与交互反馈
- **MiniMax Speech (`speech-2.8-hd`)**：76 条本地静态多角色中文 MP3（旁白、小兔、小熊、小松鼠、小猫头鹰、蝴蝶、小青蛙各自独立音色），离线随站点部署，游玩时不调用任何在线语音接口
- **Playwright**：多视口（桌面、平板、手机竖屏、手机横屏）端到端、探索动画与真实音频解码验收

## 本地开发

需要 Node.js 22+ / 24 LTS 和 npm（如需修改 `.rml` 重新编译 `.riv`，另需安装 `rive` CLI）。

```sh
npm ci
npm run dev
```

打开 <http://127.0.0.1:5173>。

```sh
npm run check        # 格式、lint 与 TypeScript 检查
npm test             # 单元测试（游戏状态、存档、Rive 加载器、SVG 矢量、纪念照与音频）
npm run audio:check  # 严格校验全部 76 个 MP3 配音文件头
npm run build        # 音频校验、类型检查与生产构建，输出 dist/
npm run preview      # 生产构建预览，端口 4174
npm run rive:verify  # 校验全部 4 个 Rive 矢量工程
```

### 浏览器验收

先启动服务（开发服 `5173` 或生产预览 `4174`），再运行 Playwright 验收：

```sh
npx playwright install chromium
npm run test:e2e                                        # 完整流程、响应式（含 844x390 横屏）、PNG 导出
npm run test:discovery                                  # 蝴蝶、青蛙、猫头鹰动画轨迹与边缘检测
BASE_URL=http://127.0.0.1:4174 npm run test:audio       # 真实 MP3 播放、打断、静音与断网降级
```

如果本机已有 Chrome，可加上 `BROWSER_CHANNEL=chrome`。验收截图和导出的 PNG 保存在被 Git 忽略的 `test-results/`。

## 目录结构

```text
art/rive/
  picnic-stage/         # 统一野餐主舞台 Rive 源文件（天空、云、山丘、野餐垫、侧立弯杆伞、雨景）
  rabbit-vector/        # 小兔矢量 Rive 源文件（视线追踪、摸头、戳肚、挠脚底、挥手、吃食物）
  bear-vector/          # 小熊矢量 Rive 源文件
  squirrel-vector/      # 小松鼠矢量 Rive 源文件
scripts/
  generate-voices.mjs   # MiniMax 国内版 t2a_v2 多角色配音生成与 ffmpeg 响度统一脚本
  verify-audio.mjs      # MP3 完整性校验
  deploy.mjs            # 手动发布 dist/ 到 gh-pages 分支
src/
  assets/
    audio/*.mp3         # 72 条固定中文角色配音（-19 LUFS 单声道 MP3）
    rive/*.riv          # 编译后的 4 个矢量 Rive 资源
    recordings.ts       # 按需加载的 MP3 URL 映射
  game/
    model.ts            # 纯 TypeScript 状态机、reducer 与本地存档校验
    content.ts          # 角色名、食物名、章节文案与主题色
    voiceLines.json     # 72 条配音清单（含 role 角色标注与第一人称台词）
  hooks/
    usePicnic.ts        # 状态持久化（localStorage 不可用时平滑降级）
    useAudio.ts         # 音频开关、单通道配音与 Web Audio 提示音
  components/
    PicnicStageRive.tsx # 统一 Rive 舞台、跨阶段保活与正视镜头快照合成
    AnimalPuppet.tsx    # 小动物 Rive 实例、视线跟随与防黑闪首帧控制
    PicnicScene.tsx     # 交互舞台、4 部位触控区、探索点、伴游与前景伞檐
    SvgArtwork.tsx      # 食物、野餐篮、餐盘、小猫头鹰、蝴蝶、青蛙、前景伞檐等纯内联 SVG
    DiscoveryFriend.tsx # 探索与野餐伴游动画封装
    FoodTray.tsx        # 打包与分享食物托盘
    Progress.tsx        # 顶部图画进度条
    MemoryCard.tsx      # 纪念照预览与导出共用的 SVG 排版
  lib/
    riveLoader.ts       # WASM 与 .riv 预加载缓存及首帧检测
    VoicePlayer.ts      # 单通道 MP3 播放、打断与静默降级
    exportMemory.tsx    # 按需加载的 1800x1260 本地 PNG 导出
  App.tsx               # 组装流程、多部位台词反馈与导航
```

## 配音生产（MiniMax 国内版）

全部 72 条配音由 `scripts/generate-voices.mjs` 调用 MiniMax 国内版（`https://api.minimax.cn/v1/t2a_v2`，模型 `speech-2.8-hd`）分角色生成，并经 `ffmpeg` 统一至 `-19 LUFS`、44.1kHz 单声道 MP3，API Key 仅在本机生成时通过环境变量传入，绝不写入代码或仓库：

```sh
# 预览待生成条目与角色音色映射（不调用接口）
npm run audio:plan

# 仅补齐缺失条目
MINIMAX_API_KEY="sk-api-你的Key" npm run audio:generate

# 全量重录全部 72 条（内置 RPM 节流与断点续跑 --from=<id>）
MINIMAX_API_KEY="sk-api-你的Key" npm run audio:generate:all

# 仅重录指定条目（例如蝴蝶与青蛙）
MINIMAX_API_KEY="sk-api-你的Key" node scripts/generate-voices.mjs --generate --force --only=discover-butterfly,discover-frog

# 校验所有 MP3 文件头
npm run audio:check
```

## 部署

构建产物为纯静态文件（`base: './'`），可部署在域名根目录或 GitHub Pages 子路径。

- **GitHub Actions 自动发布（推荐）**：`.github/workflows/pages.yml` 在 PR 和推送 `main` 时自动执行 `check`、`test`、`build` 及全部浏览器验收（`test:e2e`、`test:discovery`、`test:audio`）；`main` 全部通过后自动发布 `dist/` 到 GitHub Pages。
- **本机手动发布到 `gh-pages`**：运行 `npm run deploy`（自动跑完 `check`、`test`、`audio:check`、`build` 后推送到 `gh-pages` 分支）。

## License

MIT
