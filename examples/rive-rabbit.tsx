import { StrictMode, useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useReducedMotion } from 'motion/react';
import {
  Alignment,
  Fit,
  Layout,
  RuntimeLoader,
  useRive,
  useViewModel,
  useViewModelInstance,
  useViewModelInstanceBoolean,
  useViewModelInstanceNumber,
  useViewModelInstanceTrigger,
} from '@rive-app/react-webgl2';
import wasm from '@rive-app/webgl2/rive.wasm?url';
import fallbackWasm from '@rive-app/webgl2/rive_fallback.wasm?url';
import { forestUrl } from '../src/assets/plush/artwork';
import { AnimalArt, BlanketArt, FoodArt, type AnimalGesture } from '../src/components/PlushArt';
import type { Food } from '../src/game/model';
import './rive-rabbit.css';

RuntimeLoader.setWasmUrl(wasm);
RuntimeLoader.setWasmFallbackUrl(fallbackWasm);

const VECTOR_RIV_URL = '/art/rive/rabbit-vector/build/rabbit-vector.riv';
const RASTER_RIV_URL = '/art/rive/rabbit/build/rabbit.riv';

const SANDBOX_FOODS: { id: Food; label: string; favorite?: boolean }[] = [
  { id: 'carrot', label: '胡萝卜（最爱）', favorite: true },
  { id: 'apple', label: '红苹果' },
  { id: 'strawberry', label: '小草莓' },
  { id: 'bread', label: '软面包' },
];

function hasRiveHeader(buf: ArrayBuffer): boolean {
  if (buf.byteLength < 8) return false;
  const bytes = new Uint8Array(buf, 0, 4);
  return bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x56 && bytes[3] === 0x45;
}

async function fetchRivBuffer(url: string): Promise<ArrayBuffer | null> {
  try {
    const response = await fetch(`${url}?t=${Date.now()}`);
    if (!response.ok) return null;
    const buffer = await response.arrayBuffer();
    return hasRiveHeader(buffer) ? buffer : null;
  } catch {
    return null;
  }
}

interface RabbitControls {
  lookX: number;
  lookY: number;
  isHoldingFood: boolean;
  isFavoriteFood: boolean;
  isRaining: boolean;
  showDaisy: boolean;
}

interface RabbitHandle {
  wave: () => void;
  patHead: () => void;
  pokeBelly: () => void;
  eatNormal: () => void;
  eatFavorite: () => void;
  snapshot: () => string | null;
}

function RabbitRiveCanvas({
  buffer,
  controls,
  label,
  onReady,
  onTapRegion,
}: {
  buffer: ArrayBuffer;
  controls: RabbitControls;
  label: string;
  onReady: (handle: RabbitHandle | null) => void;
  onTapRegion: (region: 'head' | 'belly' | 'side') => void;
}) {
  const { rive, canvas, RiveComponent } = useRive(
    {
      buffer,
      artboard: 'Rabbit',
      stateMachines: 'MainSM',
      autoplay: true,
      autoBind: false,
      layout: new Layout({
        fit: Fit.Contain,
        alignment: Alignment.BottomCenter,
      }),
    },
    {
      useDevicePixelRatio: true,
      shouldResizeCanvasToContainer: true,
      useOffscreenRenderer: true,
    },
  );

  const viewModel = useViewModel(rive, { name: 'AnimalVM' });
  const vmi = useViewModelInstance(viewModel, { rive });

  const { setValue: setLookX } = useViewModelInstanceNumber('lookX', vmi);
  const { setValue: setLookY } = useViewModelInstanceNumber('lookY', vmi);
  const { setValue: setHoldingFood } = useViewModelInstanceBoolean('isHoldingFood', vmi);
  const { setValue: setFavoriteFood } = useViewModelInstanceBoolean('isFavoriteFood', vmi);
  const { setValue: setRaining } = useViewModelInstanceBoolean('isRaining', vmi);
  const { setValue: setShowDaisy } = useViewModelInstanceBoolean('showDaisy', vmi);
  const { trigger: triggerWave } = useViewModelInstanceTrigger('onWave', vmi);
  const { trigger: triggerPatHead } = useViewModelInstanceTrigger('onPatHead', vmi);
  const { trigger: triggerPokeBelly } = useViewModelInstanceTrigger('onPokeBelly', vmi);
  const { trigger: triggerEatNormal } = useViewModelInstanceTrigger('onEatNormal', vmi);
  const { trigger: triggerEatFavorite } = useViewModelInstanceTrigger('onEatFavorite', vmi);

  useEffect(() => {
    setLookX(controls.lookX);
  }, [controls.lookX, setLookX]);

  useEffect(() => {
    setLookY(controls.lookY);
  }, [controls.lookY, setLookY]);

  useEffect(() => {
    setHoldingFood(controls.isHoldingFood);
  }, [controls.isHoldingFood, setHoldingFood]);

  useEffect(() => {
    setFavoriteFood(controls.isFavoriteFood);
  }, [controls.isFavoriteFood, setFavoriteFood]);

  useEffect(() => {
    setRaining(controls.isRaining);
  }, [controls.isRaining, setRaining]);

  useEffect(() => {
    setShowDaisy(controls.showDaisy);
  }, [controls.showDaisy, setShowDaisy]);

  useEffect(() => {
    if (!vmi) {
      onReady(null);
      return;
    }
    onReady({
      wave: triggerWave,
      patHead: triggerPatHead,
      pokeBelly: triggerPokeBelly,
      eatNormal: triggerEatNormal,
      eatFavorite: triggerEatFavorite,
      snapshot: () => {
        if (!canvas || !rive) return null;
        try {
          rive.drawFrame();
          return canvas.toDataURL('image/png');
        } catch {
          return null;
        }
      },
    });
    return () => onReady(null);
  }, [
    vmi,
    canvas,
    rive,
    onReady,
    triggerWave,
    triggerPatHead,
    triggerPokeBelly,
    triggerEatNormal,
    triggerEatFavorite,
  ]);

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width;
    const ny = (event.clientY - rect.top) / rect.height;
    if (ny < 0.62) {
      onTapRegion('head');
    } else if (nx > 0.32 && nx < 0.68) {
      onTapRegion('belly');
    } else {
      onTapRegion('side');
    }
  }

  return (
    <div
      className="rive-stage-box"
      role="button"
      tabIndex={0}
      aria-label={label}
      onPointerDown={handlePointerDown}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onTapRegion('head');
        }
      }}
    >
      <RiveComponent />
    </div>
  );
}

type CompareMode = 'raster-rive' | 'legacy-sprite' | 'off';

function RiveRabbitSandbox() {
  const reducedMotion = useReducedMotion();
  const [vectorBuf, setVectorBuf] = useState<ArrayBuffer | null>(null);
  const [rasterBuf, setRasterBuf] = useState<ArrayBuffer | null>(null);
  const [vectorLabel, setVectorLabel] = useState('加载原生软布艺矢量版中…');
  const [rasterLabel, setRasterLabel] = useState('加载位图毛绒版中…');
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [isRaining, setIsRaining] = useState(false);
  const [showDaisy, setShowDaisy] = useState(true);
  const [compareMode, setCompareMode] = useState<CompareMode>('raster-rive');
  const [statusMessage, setStatusMessage] = useState(
    '同步点一下「挥挥手」或「吃胡萝卜」，直接对比左侧原生矢量软臂 vs 右侧位图贴片！',
  );
  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(null);

  const [legacyPlay, setLegacyPlay] = useState<{ gesture: AnimalGesture; count: number } | null>(
    null,
  );

  const targetLook = useRef({ x: 0, y: 0 });
  const currentLook = useRef({ x: 0, y: 0 });
  const [look, setLook] = useState({ x: 0, y: 0 });
  const vectorHandle = useRef<RabbitHandle | null>(null);
  const rasterHandle = useRef<RabbitHandle | null>(null);

  const loadRivs = useCallback(async () => {
    setLoadError(null);
    const [vec, ras] = await Promise.all([
      fetchRivBuffer(VECTOR_RIV_URL),
      fetchRivBuffer(RASTER_RIV_URL),
    ]);
    setVectorBuf(vec);
    setVectorLabel(
      vec
        ? `原生软布艺矢量 (${(vec.byteLength / 1024).toFixed(1)} KB)`
        : '尚未生成 rabbit-vector.riv',
    );
    setRasterBuf(ras);
    setRasterLabel(
      ras ? `位图毛绒 Rive (${(ras.byteLength / 1024).toFixed(1)} KB)` : '未找到位图版 rabbit.riv',
    );
  }, []);

  useEffect(() => {
    void loadRivs();
  }, [loadRivs]);

  useEffect(() => {
    if (reducedMotion) {
      currentLook.current = { x: 0, y: 0 };
      setLook({ x: 0, y: 0 });
      return;
    }
    let rafId = 0;
    const tick = () => {
      const dx = targetLook.current.x - currentLook.current.x;
      const dy = targetLook.current.y - currentLook.current.y;
      if (Math.abs(dx) > 0.004 || Math.abs(dy) > 0.004) {
        currentLook.current.x += dx * 0.14;
        currentLook.current.y += dy * 0.14;
        setLook({
          x: Number(currentLook.current.x.toFixed(3)),
          y: Number(currentLook.current.y.toFixed(3)),
        });
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  function handleStagePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (reducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    targetLook.current = {
      x: Math.max(-1, Math.min(1, nx * 1.15)),
      y: Math.max(-1, Math.min(1, ny * 1.15)),
    };
  }

  function handleStagePointerLeave() {
    targetLook.current = { x: 0, y: 0 };
  }

  async function handleFileSelect(file: File | undefined) {
    if (!file) return;
    const buffer = await file.arrayBuffer();
    if (!hasRiveHeader(buffer)) {
      setLoadError('这个文件不是有效的 .riv 文件（缺少 RIVE 文件头）。');
      return;
    }
    setLoadError(null);
    setVectorBuf(buffer);
    setVectorLabel(`本地文件 ${file.name} (${(buffer.byteLength / 1024).toFixed(1)} KB)`);
  }

  function triggerLegacy(gesture: AnimalGesture) {
    setLegacyPlay((prev) => ({ gesture, count: (prev?.count ?? 0) + 1 }));
  }

  function fireAction(kind: 'wave' | 'patHead' | 'pokeBelly' | 'eatNormal' | 'eatFavorite') {
    const handles = [vectorHandle.current, rasterHandle.current];
    for (const h of handles) {
      if (!h) continue;
      if (kind === 'wave') h.wave();
      else if (kind === 'patHead') h.patHead();
      else if (kind === 'pokeBelly') h.pokeBelly();
      else if (kind === 'eatFavorite') h.eatFavorite();
      else h.eatNormal();
    }
    if (kind === 'wave') {
      triggerLegacy('greet');
      setStatusMessage('挥挥手！对比看看左侧连续抬臂摇摆 vs 右侧贴图切换。');
    } else if (kind === 'patHead') {
      triggerLegacy('greet');
      setStatusMessage('摸摸头！两只软布艺耳朵连同虚线针脚一起弯下来蹭一蹭～');
    } else if (kind === 'pokeBelly') {
      triggerLegacy('greet');
      setStatusMessage('戳戳小肚子！像塞满棉花一样弹了一下，哈哈好痒！');
    } else if (kind === 'eatFavorite') {
      triggerLegacy('eat');
      setSelectedFood(null);
      setStatusMessage('吃胡萝卜啦！左侧双臂连续捧住胡萝卜啃完，星星眼原地起跳！');
    } else {
      triggerLegacy('eat');
      setSelectedFood(null);
      setStatusMessage('双臂顺滑抬起捧在嘴边啊呜啊呜吃东西！');
    }
  }

  function handleTapRegion(region: 'head' | 'belly' | 'side') {
    if (selectedFood) {
      fireAction(selectedFood === 'carrot' ? 'eatFavorite' : 'eatNormal');
      return;
    }
    if (region === 'head') fireAction('patHead');
    else if (region === 'belly') fireAction('pokeBelly');
    else fireAction('wave');
  }

  function handleCaptureSnapshot() {
    const url = vectorHandle.current?.snapshot() ?? null;
    if (url) {
      setSnapshotUrl(url);
      setStatusMessage('已截取一帧原生矢量小兔透明 PNG，可直接嵌入纪念照！');
    } else {
      setStatusMessage('请先加载 .riv 后再截取静帧。');
    }
  }

  const controls: RabbitControls = {
    lookX: look.x,
    lookY: look.y,
    isHoldingFood: selectedFood !== null,
    isFavoriteFood: selectedFood === 'carrot',
    isRaining,
    showDaisy,
  };

  const hasRightCompare = compareMode !== 'off';

  return (
    <main className="rive-sandbox">
      <header className="sandbox-header">
        <p className="eyebrow">卡布的森林野餐 · Rive 原生软布艺绘本风方案 A 对比沙盒</p>
        <h1>软萌布艺原生矢量 vs 位图毛绒 Rive 实时对比</h1>
        <p className="subtitle">
          左侧为 100% Rive 原生矢量（内羽化棉感 + 虚线针脚 + 连续 2 节骨手臂，仅 30
          KB），右侧可同步对比位图版或原版 4 帧切图。
        </p>
      </header>

      <div
        className={`stage-shell ${hasRightCompare ? 'with-compare' : ''} ${isRaining ? 'raining' : ''}`}
        onPointerMove={handleStagePointerMove}
        onPointerLeave={handleStagePointerLeave}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void handleFileSelect(e.dataTransfer.files[0]);
        }}
      >
        <img className="stage-bg" src={forestUrl} alt="" />
        <BlanketArt className="stage-blanket" />
        {isRaining && <div className="rain-layer" aria-hidden="true" />}

        {vectorBuf ? (
          <div className="actor-slot">
            <RabbitRiveCanvas
              key={vectorLabel}
              buffer={vectorBuf}
              controls={controls}
              label="原生软布艺矢量小兔"
              onReady={(h) => {
                vectorHandle.current = h;
              }}
              onTapRegion={handleTapRegion}
            />
            <span className="slot-tag">✨ {vectorLabel}</span>
          </div>
        ) : (
          <div className="missing-riv-card">
            <h2>未检测到 rabbit-vector.riv</h2>
            <p>请在终端运行以下命令构建本地文件：</p>
            <pre>{`npm run rive:rabbit-vector`}</pre>
            {loadError && <p style={{ color: '#b44237', fontWeight: 600 }}>{loadError}</p>}
            <div className="upload-row">
              <button type="button" className="btn" onClick={() => void loadRivs()}>
                重新检测
              </button>
              <label className="btn btn-soft">
                选择本地 .riv 文件
                <input
                  type="file"
                  accept=".riv"
                  hidden
                  onChange={(e) => void handleFileSelect(e.target.files?.[0])}
                />
              </label>
            </div>
          </div>
        )}

        {compareMode === 'raster-rive' && rasterBuf && (
          <div className="actor-slot">
            <RabbitRiveCanvas
              key={rasterLabel}
              buffer={rasterBuf}
              controls={controls}
              label="位图毛绒 Rive 小兔"
              onReady={(h) => {
                rasterHandle.current = h;
              }}
              onTapRegion={handleTapRegion}
            />
            <span className="slot-tag">{rasterLabel}</span>
          </div>
        )}

        {compareMode === 'legacy-sprite' && (
          <div className="compare-slot">
            <AnimalArt key={legacyPlay?.count ?? 0} animal="rabbit" gesture={legacyPlay?.gesture} />
            <span className="slot-tag">原版 4 帧切图对照</span>
          </div>
        )}
      </div>

      <div className="status-bar" role="status">
        <span>{statusMessage}</span>
        <span className="telemetry">
          {vectorLabel} | look=({look.x.toFixed(2)}, {look.y.toFixed(2)})
        </span>
      </div>

      <div className="controls-grid">
        <section className="panel">
          <h2>1. 拿起食物（观察张嘴期待 + 胡萝卜抖耳）</h2>
          <div className="button-row">
            {SANDBOX_FOODS.map((item) => {
              const active = selectedFood === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`food-pill ${active ? 'selected' : ''}`}
                  onClick={() => {
                    const next = active ? null : item.id;
                    setSelectedFood(next);
                    if (next === 'carrot') {
                      targetLook.current = { x: 0, y: 0.75 };
                      setStatusMessage('拿起胡萝卜啦！小兔耳朵激动地抖起来了，点点小兔喂给它！');
                    } else if (next) {
                      targetLook.current = { x: 0, y: 0.7 };
                      setStatusMessage(`拿起了${item.label}，点点小兔喂给它吃吧！`);
                    } else {
                      targetLook.current = { x: 0, y: 0 };
                      setStatusMessage('先放下食物啦。');
                    }
                  }}
                >
                  <FoodArt food={item.id} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="panel">
          <h2>2. 同步触发动作（重点对比「挥挥手」与「吃胡萝卜」）</h2>
          <div className="button-row">
            <button type="button" className="btn" onClick={() => fireAction('wave')}>
              挥挥手（连续抬臂）
            </button>
            <button type="button" className="btn" onClick={() => fireAction('eatFavorite')}>
              吃胡萝卜（双臂捧啃）
            </button>
            <button type="button" className="btn" onClick={() => fireAction('patHead')}>
              摸摸头（弯耳）
            </button>
            <button type="button" className="btn" onClick={() => fireAction('pokeBelly')}>
              戳肚子（回弹）
            </button>
            <button type="button" className="btn btn-soft" onClick={() => fireAction('eatNormal')}>
              吃普通食物
            </button>
          </div>
        </section>

        <section className="panel">
          <h2>3. 对比模式 & 状态开关</h2>
          <div className="button-row">
            <button
              type="button"
              className={`btn btn-soft ${compareMode === 'raster-rive' ? 'active' : ''}`}
              onClick={() => setCompareMode('raster-rive')}
            >
              对比位图 Rive
            </button>
            <button
              type="button"
              className={`btn btn-soft ${compareMode === 'legacy-sprite' ? 'active' : ''}`}
              onClick={() => setCompareMode('legacy-sprite')}
            >
              对比原版 4 帧
            </button>
            <button
              type="button"
              className={`btn btn-soft ${compareMode === 'off' ? 'active' : ''}`}
              onClick={() => setCompareMode('off')}
            >
              单只预览
            </button>
            <button
              type="button"
              className={`btn btn-soft ${showDaisy ? 'active' : ''}`}
              onClick={() => setShowDaisy((v) => !v)}
            >
              🌼 雏菊：{showDaisy ? '开' : '关'}
            </button>
            <button
              type="button"
              className={`btn btn-soft ${isRaining ? 'active' : ''}`}
              onClick={() => setIsRaining((v) => !v)}
            >
              🌧️ {isRaining ? '雨天' : '晴天'}
            </button>
            <button type="button" className="btn btn-soft" onClick={handleCaptureSnapshot}>
              📷 截透明 PNG
            </button>
          </div>

          {snapshotUrl && (
            <div className="snapshot-preview">
              <img src={snapshotUrl} alt="Rive WebGL2 截取帧" />
              <div>
                <strong>原生矢量透明静帧导出成功</strong>
                <p style={{ margin: '4px 0 0', fontSize: 13 }}>
                  可直接内嵌至 <code>MemoryCard.tsx</code> 生成纪念照。
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RiveRabbitSandbox />
  </StrictMode>,
);
