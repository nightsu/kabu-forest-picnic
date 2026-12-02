import { test } from 'vite-plus/test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { initialState, update } from '../src/game/model';
import { MemoryCard } from '../src/components/MemoryCard';

test('MemoryCard renders unified stagePhoto and inline vector plates without external webp assets', () => {
  let state = update(initialState(), { type: 'PACK', food: 'apple' });
  state = update(state, { type: 'NEXT' });
  state = update(state, { type: 'DISCOVER', item: 'butterfly' });
  state = update(state, { type: 'DISCOVER', item: 'acorn' });
  state = update(state, { type: 'NEXT' });
  state = update(state, { type: 'GIVE_ACORN' });
  state = update(state, { type: 'SELECT', food: 'apple' });
  state = update(state, { type: 'FEED', animal: 'bear' });
  state = update(state, { type: 'NEXT' });

  const fakePhoto = 'data:image/png;base64,iVBORw0KGgo=';
  const markup = renderToStaticMarkup(
    createElement(MemoryCard, { state, date: '2026.12.02', stagePhoto: fakePhoto }),
  );
  assert.ok(markup.includes(`href="${fakePhoto}"`), 'Embeds unified stage screenshot');
  assert.equal(markup.includes('.webp'), false, 'No external webp atlas references');
  assert.ok(markup.includes('data-memory-plate="bear"'));
  assert.ok(markup.includes('data-plate-food="apple"'));
  assert.ok(markup.includes('data-memory-plate="squirrel"'));
  assert.ok(markup.includes('data-plate-acorn="true"'));
});
