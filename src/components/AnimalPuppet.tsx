import { useEffect, useState } from 'react';
import { RuntimeLoader, useRive } from '@rive-app/react-webgl2';
import wasm from '@rive-app/webgl2/rive.wasm?url';
import fallbackWasm from '@rive-app/webgl2/rive_fallback.wasm?url';
import { favorites, type Animal, type Food } from '../game/model';
import rabbit from '../assets/rive/rabbit.riv?url';
import bear from '../assets/rive/bear.riv?url';
import squirrel from '../assets/rive/squirrel.riv?url';

RuntimeLoader.setWasmUrl(wasm);
RuntimeLoader.setWasmFallbackUrl(fallbackWasm);

const files = { rabbit, bear, squirrel };
export type PuppetAction = 'onPatHead' | 'onPokeBelly' | 'onWave' | 'onEatNormal' | 'onEatFavorite';
export interface Puppet {
  play: (action: PuppetAction) => void;
  look: (x: number | null, y: number | null) => void;
  snapshot: () => string | undefined;
}
export type Puppets = Partial<Record<Animal, Puppet>>;
export type Portraits = Partial<Record<Animal, string>>;

export default function AnimalPuppet({
  animal,
  selected,
  rain,
  daisy,
  puppets,
}: {
  animal: Animal;
  selected: Food | null;
  rain: boolean;
  daisy: boolean;
  puppets: Puppets;
}) {
  const [failed, setFailed] = useState(false);
  const { rive, canvas, RiveComponent } = useRive(
    {
      src: files[animal],
      artboard: animal[0]!.toUpperCase() + animal.slice(1),
      stateMachine: 'MainSM',
      autoplay: true,
      autoBind: true,
      onLoadError: () => setFailed(true),
    },
    { useOffscreenRenderer: true },
  );
  const vm = rive?.viewModelInstance;
  useEffect(() => {
    if (!vm || !canvas || failed) return;
    const x = vm.number('lookX'),
      y = vm.number('lookY');
    puppets[animal] = {
      play: (action) => vm.trigger(action)?.trigger(),
      look: (clientX, clientY) => {
        const rect = canvas.getBoundingClientRect();
        const clamp = (value: number) => Math.max(-1, Math.min(1, value));
        if (x)
          x.value =
            clientX === null ? 0 : clamp((clientX - rect.left - rect.width / 2) / (rect.width / 2));
        if (y)
          y.value =
            clientY === null
              ? 0
              : clamp((clientY - rect.top - rect.height / 2) / (rect.height / 2));
      },
      snapshot: () => {
        try {
          rive.drawFrame();
          const copy = document.createElement('canvas');
          copy.width = copy.height = 512;
          const ctx = copy.getContext('2d');
          if (!ctx) return;
          ctx.drawImage(canvas, 0, 0, 512, 512);
          // A portrait needs a visible face and transparent space around the character.
          if (ctx.getImageData(8, 8, 1, 1).data[3] || !ctx.getImageData(256, 270, 1, 1).data[3])
            return;
          return copy.toDataURL('image/png');
        } catch {
          return;
        }
      },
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
    <div className="puppet-canvas" data-ready={!!vm && !failed} aria-hidden="true">
      <RiveComponent />
    </div>
  );
}
