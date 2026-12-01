import { StrictMode, useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useReducedMotion } from 'motion/react';
import {
  Alignment,
  Fit,
  Layout,
  useRive,
  useViewModel,
  useViewModelInstance,
  useViewModelInstanceBoolean,
  useViewModelInstanceNumber,
  useViewModelInstanceTrigger,
} from '@rive-app/react-webgl2';
import { forestUrl } from '../src/assets/plush/artwork';
import { AnimalArt, BlanketArt, FoodArt, type AnimalGesture } from '../src/components/PlushArt';
import type { Food } from '../src/game/model';
import './rive-rabbit.css';

const DEFAULT_RIV_URL = '/art/rive/rabbit/build/rabbit.riv';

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
  onReady,
  onTapRegion,
}: {
  buffer: ArrayBuffer;
  controls: RabbitControls;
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
        if (!canvas) return null;
        try {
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
      aria-label="互动毛绒小兔（点头部摸头、点肚子戳一戳，或选食物喂它）"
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

function RiveRabbitSandbox() {
  const reducedMotion = useReducedMotion();
  const [rivBuffer, setRivBuffer] = useState<ArrayBuffer | null>(null);
  const [rivSourceLabel, setRivSourceLabel] = useState<string>('检查本地 build/rabbit.riv 中…');
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [isRaining, setIsRaining] = useState(false);
  const [showDaisy, setShowDaisy] = useState(true);
  const [showCompare, setShowCompare] = useState(true);
  const [statusMessage, setStatusMessage] = useState(
    '移动鼠标或选一种食物，看看小兔的眼神和耳朵！',
  );
  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(null);

  // Legacy sprite comparison state
  const [legacyPlay, setLegacyPlay] = useState<{ gesture: AnimalGesture; count: number } | null>(
    null,
  );

  // Smoothed lookX / lookY tracking target
  const targetLook = useRef({ x: 0, y: 0 });
  const currentLook = useRef({ x: 0, y: 0 });
  const [look, setLook] = useState({ x: 0, y: 0 });
  const rabbitHandle = useRef<RabbitHandle | null>(null);

  const loadDefaultRiv = useCallback(async () => {
    setLoadError(null);
    try {
      const response = await fetch(`${DEFAULT_RIV_URL}?t=${Date.now()}`);
      if (!response.ok) {
        setRivBuffer(null);
        setRivSourceLabel('尚未编译 build/rabbit.riv');
        return;
      }
      const buffer = await response.arrayBuffer();
      if (!hasRiveHeader(buffer)) {
        setRivBuffer(null);
        setRivSourceLabel('尚未编译 build/rabbit.riv');
        return;
      }
      setRivBuffer(buffer);
      setRivSourceLabel(`已加载 ${DEFAULT_RIV_URL} (${(buffer.byteLength / 1024).toFixed(1)} KB)`);
    } catch {
      setRivBuffer(null);
      setRivSourceLabel('尚未编译 build/rabbit.riv');
    }
  }, []);

  useEffect(() => {
    void loadDefaultRiv();
  }, [loadDefaultRiv]);

  // Smooth spring/lerp loop for natural eye & head follow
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
    setRivBuffer(buffer);
    setRivSourceLabel(`本地文件 ${file.name} (${(buffer.byteLength / 1024).toFixed(1)} KB)`);
  }

  function triggerLegacy(gesture: AnimalGesture) {
    setLegacyPlay((prev) => ({ gesture, count: (prev?.count ?? 0) + 1 }));
  }

  function fireAction(kind: 'wave' | 'patHead' | 'pokeBelly' | 'eatNormal' | 'eatFavorite') {
    const h = rabbitHandle.current;
    if (kind === 'wave') {
      h?.wave();
      triggerLegacy('greet');
      setStatusMessage('小兔举起粉色肉垫挥挥手：你好呀，卡布！');
    } else if (kind === 'patHead') {
      h?.patHead();
      triggerLegacy('greet');
      setStatusMessage('摸摸头！两只毛绒长耳朵软软地弯下来蹭一蹭～');
    } else if (kind === 'pokeBelly') {
      h?.pokeBelly();
      triggerLegacy('greet');
      setStatusMessage('戳戳小肚子！像塞满棉花一样弹了一下，哈哈好痒！');
    } else if (kind === 'eatFavorite') {
      h?.eatFavorite();
      triggerLegacy('eat');
      setSelectedFood(null);
      setStatusMessage('吃到最爱的胡萝卜啦！星星眼 + 开心原地小蹦！');
    } else {
      h?.eatNormal();
      triggerLegacy('eat');
      setSelectedFood(null);
      setStatusMessage('捧起双手啊呜啊呜吃东西，真香呀！');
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
    const url = rabbitHandle.current?.snapshot() ?? null;
    if (url) {
      setSnapshotUrl(url);
      setStatusMessage('已截取一帧透明 WebGL2 画面，可直接嵌入纪念照！');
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

  return (
    <main className="rive-sandbox">
      <header className="sandbox-header">
        <p className="eyebrow">卡布的森林野餐 · Rive 位图网格垂直切片（feat/rive-rabbit-slice）</p>
        <h1>毛绒小兔：Rive WebGL2 实时骨骼 + 状态机沙盒</h1>
        <p className="subtitle">
          移动鼠标看伪 2.5D 转头与眼神追踪；点头部摸头压耳、点肚子弹性回弹、选胡萝卜触发星星眼惊喜。
        </p>
      </header>

      <div
        className={`stage-shell ${showCompare ? 'with-compare' : ''} ${isRaining ? 'raining' : ''}`}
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

        {rivBuffer ? (
          <div className="actor-slot">
            <RabbitRiveCanvas
              key={rivSourceLabel}
              buffer={rivBuffer}
              controls={controls}
              onReady={(h) => {
                rabbitHandle.current = h;
              }}
              onTapRegion={handleTapRegion}
            />
            <span className="slot-tag">Rive WebGL2（3 节耳骨网格 + Joystick + AnimalVM）</span>
          </div>
        ) : (
          <div className="missing-riv-card">
            <h2>还差最后一步：生成 build/rabbit.riv</h2>
            <p>
              RML 工程已在 <code>art/rive/rabbit/scene.rml</code> 编好并验证通过（0 错误，约 104
              KB）。因为 Rive CLI 写入 <code>.riv</code> 需要先登录账号，请在终端执行：
            </p>
            <pre>{`rive login\nnpm run rive:rabbit`}</pre>
            <p>
              也可以先直接运行 <code>npm run rive:preview</code> 弹出原生实时预览窗，或把手动导出的{' '}
              <code>.riv</code> 文件拖进此区域。
            </p>
            {loadError && <p style={{ color: '#b44237', fontWeight: 600 }}>{loadError}</p>}
            <div className="upload-row">
              <button type="button" className="btn" onClick={() => void loadDefaultRiv()}>
                重新检测 build/rabbit.riv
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

        {showCompare && (
          <div className="compare-slot">
            <AnimalArt key={legacyPlay?.count ?? 0} animal="rabbit" gesture={legacyPlay?.gesture} />
            <span className="slot-tag">原版 4 帧切图对照</span>
          </div>
        )}
      </div>

      <div className="status-bar" role="status">
        <span>{statusMessage}</span>
        <span className="telemetry">
          {rivSourceLabel} | look=({look.x.toFixed(2)}, {look.y.toFixed(2)})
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
                      setStatusMessage('拿起胡萝卜啦！小兔耳朵激动地抖起来了，快点点小兔喂给它！');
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
          <h2>2. 直接触发角色动作（同步对比左侧 Rive 与右侧原版）</h2>
          <div className="button-row">
            <button type="button" className="btn" onClick={() => fireAction('patHead')}>
              摸摸头（双耳弯曲）
            </button>
            <button type="button" className="btn" onClick={() => fireAction('pokeBelly')}>
              戳肚子（棉花回弹）
            </button>
            <button type="button" className="btn" onClick={() => fireAction('wave')}>
              挥挥手（肉垫爪）
            </button>
            <button type="button" className="btn" onClick={() => fireAction('eatFavorite')}>
              吃胡萝卜（星星眼跳）
            </button>
            <button type="button" className="btn btn-soft" onClick={() => fireAction('eatNormal')}>
              吃普通食物
            </button>
          </div>
        </section>

        <section className="panel">
          <h2>3. 状态开关 & 纪念照截帧验证</h2>
          <div className="button-row">
            <button
              type="button"
              className={`btn btn-soft ${showDaisy ? 'active' : ''}`}
              onClick={() => setShowDaisy((v) => !v)}
            >
              🌼 戴小雏菊：{showDaisy ? '开' : '关'}
            </button>
            <button
              type="button"
              className={`btn btn-soft ${isRaining ? 'active' : ''}`}
              onClick={() => setIsRaining((v) => !v)}
            >
              🌧️ 下雨情绪：{isRaining ? '雨天' : '晴天'}
            </button>
            <button
              type="button"
              className={`btn btn-soft ${showCompare ? 'active' : ''}`}
              onClick={() => setShowCompare((v) => !v)}
            >
              👀 对照原版切图：{showCompare ? '开' : '关'}
            </button>
            <button type="button" className="btn btn-soft" onClick={handleCaptureSnapshot}>
              📷 截透明 PNG 帧
            </button>
          </div>

          {snapshotUrl && (
            <div className="snapshot-preview">
              <img src={snapshotUrl} alt="Rive WebGL2 截取帧" />
              <div>
                <strong>WebGL2 透明静帧导出成功</strong>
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
