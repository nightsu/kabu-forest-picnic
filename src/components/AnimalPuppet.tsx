import { useEffect, useState } from 'react';
import { useRive } from '@rive-app/react-webgl2';
import { favorites, type Animal, type Food } from '../game/model';
import { initRiveRuntime, loadRiveBuffer, waitForFirstRiveFrame } from '../lib/riveLoader';
import rabbit from '../assets/rive/rabbit.riv?url';
import bear from '../assets/rive/bear.riv?url';
import squirrel from '../assets/rive/squirrel.riv?url';

const files = { rabbit, bear, squirrel };
export type PuppetAction =
  | 'onPatHead'
  | 'onPokeBelly'
  | 'onTickleFeet'
  | 'onWave'
  | 'onEatNormal'
  | 'onEatFavorite';
export interface Puppet {
  play: (action: PuppetAction) => void;
  look: (x: number | null, y: number | null) => void;
  snapshot: () => string | undefined;
  captureCenteredCanvas?: () => HTMLCanvasElement | undefined;
}
export type Puppets = Partial<Record<Animal, Puppet>>;
export type Portraits = Partial<Record<Animal, string>>;

function AnimalPuppetCanvas({
  animal,
  buffer,
  selected,
  rain,
  daisy,
  paused,
  puppets,
}: {
  animal: Animal;
  buffer: ArrayBuffer;
  selected: Food | null;
  rain: boolean;
  daisy: boolean;
  paused: boolean;
  puppets: Puppets;
}) {
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const { rive, canvas, RiveComponent } = useRive(
    {
      buffer,
      artboard: animal[0]!.toUpperCase() + animal.slice(1),
      stateMachine: 'MainSM',
      autoplay: true,
      autoBind: true,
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
      expectOpaqueStage: false,
    }).then(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, [loaded, rive, vm, canvas, failed]);

  useEffect(() => {
    if (!loaded || !rive || failed) return;
    if (paused) {
      rive.pause();
      return;
    }
    rive.resizeDrawingSurfaceToCanvas();
    rive.play('MainSM');
    const frame = window.requestAnimationFrame(() => {
      rive.resizeDrawingSurfaceToCanvas();
      rive.play('MainSM');
    });
    return () => window.cancelAnimationFrame(frame);
  }, [loaded, rive, paused, failed]);

  useEffect(() => {
    if (!vm || !canvas || failed) return;
    const x = vm.number('lookX');
    const y = vm.number('lookY');

    const renderCenteredCopy = (): HTMLCanvasElement | undefined => {
      if (!rive) return undefined;
      const prevX = x?.value ?? 0;
      const prevY = y?.value ?? 0;
      const wasPlaying = rive.isPlaying;
      if (x) x.value = 0;
      if (y) y.value = 0;
      try {
        // Rive's drawFrame() is a no-op while an animation frame is already queued;
        // stopRendering() clears frameRequestId so drawFrame() synchronously renders the centered gaze.
        rive.stopRendering();
        rive.drawFrame();
        const copy = document.createElement('canvas');
        copy.width = copy.height = 512;
        const ctx = copy.getContext('2d');
        if (!ctx) return undefined;
        ctx.drawImage(canvas, 0, 0, 512, 512);
        // A portrait needs a visible face and transparent space around the character.
        if (ctx.getImageData(8, 8, 1, 1).data[3] || !ctx.getImageData(256, 270, 1, 1).data[3]) {
          return undefined;
        }
        return copy;
      } catch {
        return undefined;
      } finally {
        if (x) x.value = prevX;
        if (y) y.value = prevY;
        if (wasPlaying) {
          rive.startRendering();
        } else {
          rive.drawFrame();
        }
      }
    };

    puppets[animal] = {
      play: (action) => {
        if (rive && !rive.isPlaying) {
          rive.resizeDrawingSurfaceToCanvas();
          rive.play();
        }
        vm.trigger(action)?.trigger();
        rive?.drawFrame();
      },
      look: (clientX, clientY) => {
        const rect = canvas.getBoundingClientRect();
        const clamp = (value: number) => Math.max(-1, Math.min(1, value));
        if (x) {
          x.value =
            clientX === null ? 0 : clamp((clientX - rect.left - rect.width / 2) / (rect.width / 2));
        }
        if (y) {
          y.value =
            clientY === null
              ? 0
              : clamp((clientY - rect.top - rect.height / 2) / (rect.height / 2));
        }
      },
      snapshot: () => renderCenteredCopy()?.toDataURL('image/png'),
      captureCenteredCanvas: renderCenteredCopy,
    };
    return () => {
      delete puppets[animal];
    };
  }, [animal, vm, canvas, rive, puppets, failed]);

  useEffect(() => {
    if (!vm) return;
    for (const [name, value] of Object.entries({
      isHoldingFood: !!selected,
      isFavoriteFood: selected === favorites[animal],
      isRaining: rain,
      showDaisy: daisy,
    })) {
      const property = vm.boolean(name);
      if (property) property.value = value;
    }
  }, [vm, animal, selected, rain, daisy]);

  return (
    <div className="puppet-canvas" data-ready={ready && !failed} aria-hidden="true">
      <RiveComponent />
    </div>
  );
}

export default function AnimalPuppet({
  animal,
  selected,
  rain,
  daisy,
  paused = false,
  puppets,
}: {
  animal: Animal;
  selected: Food | null;
  rain: boolean;
  daisy: boolean;
  paused?: boolean;
  puppets: Puppets;
}) {
  const [buffer, setBuffer] = useState<ArrayBuffer | null>(null);

  useEffect(() => {
    let active = true;
    void initRiveRuntime()
      .then(() => loadRiveBuffer(files[animal]))
      .then((loaded) => {
        if (active) setBuffer(loaded);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [animal]);

  if (!buffer) return null;
  return (
    <AnimalPuppetCanvas
      animal={animal}
      buffer={buffer}
      selected={selected}
      rain={rain}
      daisy={daisy}
      paused={paused}
      puppets={puppets}
    />
  );
}
