import { test } from 'vite-plus/test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { initialState, update } from '../src/game/model';
import {
  appendSticker,
  getPhotoFrameStyle,
  MAX_STICKERS,
  PHOTO_FRAMES,
  PHOTO_POSE_PRESETS,
  pickAutoStickerSlot,
} from '../src/game/memoryDecor';
import { MemoryCard } from '../src/components/MemoryCard';

test('appendSticker respects MAX_STICKERS ring cap and pickAutoStickerSlot stays in card bounds', () => {
  let list = appendSticker([], { kind: 'star', x: 100, y: 100, rotate: 0, scale: 1 }, 1);
  for (let i = 2; i <= MAX_STICKERS + 3; i++) {
    const slot = pickAutoStickerSlot(i - 1);
    assert.ok(slot.x > 0 && slot.x < 1200, 'Sticker X inside 1200 card width');
    assert.ok(slot.y > 0 && slot.y < 840, 'Sticker Y inside 840 card height');
    list = appendSticker(list, { kind: 'heart', ...slot }, i);
  }
  assert.equal(list.length, MAX_STICKERS);
  assert.equal(list[0]?.id, 4);
  assert.equal(list.at(-1)?.id, MAX_STICKERS + 3);
});

test('photo frames and pose presets provide complete metadata', () => {
  assert.equal(PHOTO_FRAMES.length, 4);
  assert.equal(getPhotoFrameStyle('starry').id, 'starry');
  assert.ok(PHOTO_POSE_PRESETS.length >= 4);
  for (const preset of PHOTO_POSE_PRESETS) {
    assert.ok(preset.actions.rabbit && preset.actions.bear && preset.actions.squirrel);
  }
});

test('MemoryCard renders custom frame, stickers, rainbow, and favorites seal cleanly', () => {
  let state = update(initialState(), { type: 'PACK', food: 'carrot' });
  state = update(state, { type: 'PACK', food: 'strawberry' });
  state = update(state, { type: 'PACK', food: 'banana' });
  state = update(state, { type: 'NEXT' });
  state = update(state, { type: 'NEXT' });
  state = update(state, { type: 'SELECT', food: 'carrot' });
  state = update(state, { type: 'FEED', animal: 'rabbit' });
  state = update(state, { type: 'SELECT', food: 'strawberry' });
  state = update(state, { type: 'FEED', animal: 'bear' });
  state = update(state, { type: 'SELECT', food: 'banana' });
  state = update(state, { type: 'FEED', animal: 'squirrel' });
  state = update(state, { type: 'NEXT' });

  const markup = renderToStaticMarkup(
    createElement(MemoryCard, {
      state,
      date: '2026.12.08',
      frame: 'meadow',
      showRainbow: true,
      posePreset: 2,
      stickers: [
        { id: 1, kind: 'crown', x: 600, y: 120, rotate: -5, scale: 1 },
        { id: 2, kind: 'rainbow', x: 140, y: 110, rotate: 8, scale: 1 },
      ],
    }),
  );

  assert.ok(markup.includes('data-frame="meadow"'));
  assert.ok(markup.includes('data-pose-preset="2"'));
  assert.ok(markup.includes('data-memory-rainbow="true"'));
  assert.ok(markup.includes('data-memory-seal="favorites"'));
  assert.ok(markup.includes('data-memory-sticker="crown"'));
  assert.ok(markup.includes('data-memory-sticker="rainbow"'));
});
