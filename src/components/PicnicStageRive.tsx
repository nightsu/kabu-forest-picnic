import { useEffect, useImperativeHandle, useState, type RefObject } from 'react';
import { Alignment, Fit, Layout, useRive } from '@rive-app/react-webgl2';
import {
  ANIMALS,
  favorites,
  type Animal,
  type Blanket,
  type Discovery,
  type PicnicState,
} from '../game/model';
import {
  initRiveRuntime,
  loadRiveBuffer,
  preloadRiveAssets,
  waitForFirstRiveFrame,
} from '../lib/riveLoader';
import stageUrl from '../assets/rive/picnic-stage.riv?url';
import rabbitUrl from '../assets/rive/rabbit.riv?url';
import bearUrl from '../assets/rive/bear.riv?url';
import squirrelUrl from '../assets/rive/squirrel.riv?url';
import type { PuppetAction, Puppets } from './AnimalPuppet';

export const RIVE_STAGE_URLS = [stageUrl, rabbitUrl, bearUrl, squirrelUrl] as const;

export function preloadStageRiveAssets(): Promise<void> {
  return preloadRiveAssets(RIVE_STAGE_URLS);
}

export type AnimalAction =
  | 'Wave'
  | 'PatHead'
  | 'PokeBelly'
  | 'TickleFeet'
  | 'EatNormal'
  | 'EatFavorite';

export interface StageController {
  playAnimal: (animal: Animal, action: AnimalAction) => void;
  playDiscovery: (item: Discovery) => void;
  lookAt: (clientX: number | null, clientY: number | null) => void;
  capturePhoto: () => string | undefined;
  setPaused: (paused: boolean) => void;
}

const BLANKET_INDEX: Record<Blanket, number> = {
  peach: 0,
  sage: 1,
  lavender: 2,
};

const DISCOVERY_TRIGGER: Record<Discovery, string> = {
  butterfly: 'onPlayButterfly',
  frog: 'onPlayFrog',
  owl: 'onPlayAcorn',
};

const ANIMAL_LOOK_PROPS = [
  ['rabbitLookX', 'rabbitLookY'],
  ['bearLookX', 'bearLookY'],
  ['squirrelLookX', 'squirrelLookY'],
] as const;

interface MinimalVm {
  number: (name: string) => { value: number } | null | undefined;
  boolean: (name: string) => { value: boolean } | null | undefined;
}

interface MinimalRive {
  drawFrame: () => void;
  stopRendering?: () => void;
  startRendering?: () => void;
  isPlaying?: boolean;
}

export function computeCoverRect(
  containerW: number,
  containerH: number,
  artW = 1200,
  artH = 520,
): { scale: number; offsetX: number; offsetY: number } {
  const scale = Math.max(containerW / artW, containerH / artH);
  return {
    scale,
    offsetX: (containerW - artW * scale) / 2,
    offsetY: (containerH - artH * scale) / 2,
  };
}

export function captureCenteredStage(
  vm: MinimalVm | null | undefined,
  rive: MinimalRive | null | undefined,
  encode: () => string | undefined,
): string | undefined {
  if (!vm || !rive) return undefined;
  const savedLooks: Array<[{ value: number }, number]> = [];
  for (const [xName, yName] of ANIMAL_LOOK_PROPS) {
    const xProp = vm.number(xName);
    const yProp = vm.number(yName);
    if (xProp) {
      savedLooks.push([xProp, xProp.value]);
      xProp.value = 0;
    }
    if (yProp) {
      savedLooks.push([yProp, yProp.value]);
      yProp.value = 0;
    }
  }
  const photoMode = vm.boolean('isPhotoMode');
  const prevPhotoMode = photoMode?.value ?? false;
  const wasPlaying = Boolean(rive.isPlaying);
  if (photoMode) photoMode.value = true;
  try {
    rive.stopRendering?.();
    rive.drawFrame();
    return encode();
  } finally {
    if (photoMode) photoMode.value = prevPhotoMode;
    for (const [prop, value] of savedLooks) prop.value = value;
    if (wasPlaying && rive.startRendering) {
      rive.startRendering();
    } else {
      rive.drawFrame();
    }
  }
}

function PicnicStageCanvas({
  buffer,
  state,
  daisy,
  paused,
  reducedMotion,
  puppets,
  controllerRef,
}: {
  buffer: ArrayBuffer;
  state: PicnicState;
  daisy: boolean;
  paused: boolean;
  reducedMotion: boolean;
  puppets: Puppets;
  controllerRef: RefObject<StageController | null>;
}) {
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const { rive, canvas, RiveComponent } = useRive(
    {
      buffer,
      artboard: 'PicnicStage',
      stateMachine: 'StageSM',
      autoplay: !reducedMotion,
      autoBind: true,
      layout: new Layout({
        fit: Fit.Cover,
        alignment: Alignment.Center,
      }),
      onLoad: () => setLoaded(true),
      onLoadError: () => setFailed(true),
    },
    { useOffscreenRenderer: true },
  );

  const vm = loaded ? rive?.viewModelInstance : undefined;

  useEffect(() => {
    if (!loaded || !rive || !vm || failed) return;
    let active = true;
    void waitForFirstRiveFrame(rive, requestAnimationFrame, {
      canvas,
      expectOpaqueStage: true,
    }).then(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, [loaded, rive, vm, canvas, failed]);

  useEffect(() => {
    if (!vm || failed) return;
    const setNum = (name: string, value: number) => {
      const prop = vm.number(name);
      if (prop) prop.value = value;
    };
    const setBool = (name: string, value: boolean) => {
      const prop = vm.boolean(name);
      if (prop) prop.value = value;
    };

    const favoriteIndex = state.selected
      ? ANIMALS.findIndex((animal) => favorites[animal] === state.selected)
      : -1;

    setNum('phase', state.phase);
    setBool('isRaining', state.weather === 'rain');
    setNum('blanketIndex', BLANKET_INDEX[state.blanket]);
    setBool('isHoldingFood', Boolean(state.selected));
    setNum('favoriteAnimal', favoriteIndex);
    setBool('showDaisy', daisy);
    setBool('butterflyFound', state.discoveries.includes('butterfly'));
    setBool('frogFound', state.discoveries.includes('frog'));
    setBool('acornFound', state.discoveries.includes('owl'));
    setBool('acornGifted', false);

    if (reducedMotion) {
      rive?.drawFrame();
    }
  }, [vm, rive, state, daisy, failed, reducedMotion]);

  useEffect(() => {
    if (!loaded || !rive || failed) return;
    const updateResponsiveLayout = () => {
      const host = canvas?.parentElement;
      if (!host) return;
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const ratio = rect.width / rect.height;
      rive.layout = new Layout({
        fit: Fit.Cover,
        alignment: ratio < 1.5 ? Alignment.BottomCenter : Alignment.Center,
      });
      rive.resizeDrawingSurfaceToCanvas();
      if (paused || reducedMotion) {
        rive.drawFrame();
      }
    };
    updateResponsiveLayout();
    const host = canvas?.parentElement;
    let observer: ResizeObserver | undefined;
    if (host && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        updateResponsiveLayout();
      });
      observer.observe(host);
    }
    if (paused || reducedMotion) {
      rive.pause();
      rive.drawFrame();
      return () => {
        observer?.disconnect();
      };
    }
    rive.play();
    const frame = window.requestAnimationFrame(() => {
      updateResponsiveLayout();
      if (!rive.isPlaying) rive.play();
    });
    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [loaded, rive, canvas, paused, reducedMotion, failed]);

  useImperativeHandle(
    controllerRef,
    () => ({
      playAnimal: (animal, action) => {
        puppets[animal]?.play(`on${action}` as PuppetAction);
      },
      playDiscovery: (item) => {
        if (!vm || failed) return;
        vm.trigger(DISCOVERY_TRIGGER[item])?.trigger();
      },
      lookAt: (clientX, clientY) => {
        for (const puppet of Object.values(puppets)) {
          puppet.look(clientX, clientY);
        }
      },
      capturePhoto: () => {
        if (!rive || !vm || !canvas || failed) return undefined;
        return captureCenteredStage(vm, rive, () => {
          const prevLayout = rive.layout;
          try {
            // Render with Fit.Contain + Center and extract the exact 1200x520 artboard
            // region so exported photos never stretch or crop regardless of screen ratio.
            // stopRendering() clears the frameRequestId scheduled by captureCenteredStage's
            // initial drawFrame() so our layout change flushes synchronously.
            rive.layout = new Layout({ fit: Fit.Contain, alignment: Alignment.Center });
            rive.stopRendering?.();
            rive.drawFrame();
            const copy = document.createElement('canvas');
            copy.width = 1200;
            copy.height = 520;
            const ctx = copy.getContext('2d');
            if (!ctx) return undefined;
            const cw = canvas.width;
            const ch = canvas.height;
            const artRatio = 1200 / 520;
            let sx = 0;
            let sy = 0;
            let sw = cw;
            let sh = ch;
            if (cw > 0 && ch > 0) {
              if (cw / ch <= artRatio) {
                sh = cw / artRatio;
                sy = (ch - sh) / 2;
              } else {
                sw = ch * artRatio;
                sx = (cw - sw) / 2;
              }
            }
            ctx.drawImage(canvas, sx, sy, sw, sh, 0, 0, 1200, 520);
            // Composite the three centered animal puppets on top of the stage background.
            const slots: Record<Animal, { x: number; y: number; w: number; h: number }> = {
              rabbit: { x: 325, y: 146, w: 235, h: 235 },
              bear: { x: 483, y: 146, w: 235, h: 235 },
              squirrel: { x: 641, y: 146, w: 235, h: 235 },
            };
            for (const animal of ANIMALS) {
              const puppetCanvas = puppets[animal]?.captureCenteredCanvas?.();
              if (puppetCanvas) {
                const slot = slots[animal];
                ctx.drawImage(puppetCanvas, slot.x, slot.y, slot.w, slot.h);
              }
            }
            return copy.toDataURL('image/png');
          } catch {
            return undefined;
          } finally {
            rive.layout = prevLayout;
            rive.stopRendering?.();
            rive.drawFrame();
          }
        });
      },
      setPaused: (nextPaused) => {
        if (!rive || failed) return;
        if (nextPaused) rive.pause();
        else if (!reducedMotion) rive.play();
      },
    }),
    [rive, vm, canvas, failed, puppets, reducedMotion],
  );

  if (failed) return null;

  return (
    <div className="stage-canvas" data-ready={ready} aria-hidden="true">
      <RiveComponent />
    </div>
  );
}

export function PicnicStageRive({
  state,
  daisy = false,
  paused = false,
  reducedMotion = false,
  puppets,
  controllerRef,
}: {
  state: PicnicState;
  daisy?: boolean;
  paused?: boolean;
  reducedMotion?: boolean;
  puppets: Puppets;
  controllerRef: RefObject<StageController | null>;
}) {
  const [buffer, setBuffer] = useState<ArrayBuffer | null>(null);

  useEffect(() => {
    let active = true;
    void initRiveRuntime()
      .then(() => loadRiveBuffer(stageUrl))
      .then((loaded) => {
        if (active) setBuffer(loaded);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  if (!buffer) return null;
  return (
    <PicnicStageCanvas
      buffer={buffer}
      state={state}
      daisy={daisy}
      paused={paused}
      reducedMotion={reducedMotion}
      puppets={puppets}
      controllerRef={controllerRef}
    />
  );
}
