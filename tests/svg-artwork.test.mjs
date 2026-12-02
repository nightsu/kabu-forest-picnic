import { test } from 'vite-plus/test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { FOODS, ANIMALS } from '../src/game/model';
import {
  AcornArt,
  AnimalArt,
  BasketArt,
  BlanketArt,
  FoodArt,
  WeatherArt,
} from '../src/components/SvgArtwork';
import { ServingArt } from '../src/components/ServingArt';
import { JourneyArt } from '../src/components/JourneyArt';

test('all six foods and basket render pure inline SVG without external bitmap images', () => {
  for (const food of FOODS) {
    const html = renderToStaticMarkup(createElement(FoodArt, { food }));
    assert.ok(html.startsWith('<svg'), `${food} renders an svg`);
    assert.equal(html.includes('<image'), false, `${food} uses inline vectors without <image>`);
  }
  const basket = renderToStaticMarkup(createElement(BasketArt, { foods: ['apple', 'bread'] }));
  assert.equal(basket.includes('<image'), false);
  assert.equal((basket.match(/class="basket-item"/g) ?? []).length, 2);
});

test('blanket colors change vector fill palette for peach, sage, and lavender', () => {
  const peach = renderToStaticMarkup(createElement(BlanketArt, { color: 'peach' }));
  const sage = renderToStaticMarkup(createElement(BlanketArt, { color: 'sage' }));
  const lavender = renderToStaticMarkup(createElement(BlanketArt, { color: 'lavender' }));
  assert.notEqual(peach, sage);
  assert.notEqual(sage, lavender);
  assert.equal(peach.includes('<image'), false);
});

test('serving plate, acorn, weather, journey icons, and animal fallbacks contain zero raster images', () => {
  const plate = renderToStaticMarkup(
    createElement(ServingArt, { foods: ['apple', 'water'], acorn: true }),
  );
  assert.equal(plate.includes('<image'), false);
  assert.ok(plate.includes('data-plate-food="apple"'));
  assert.ok(plate.includes('data-plate-food="water"'));
  assert.ok(plate.includes('data-plate-acorn="true"'));

  for (const phase of [0, 1, 2, 3]) {
    const icon = renderToStaticMarkup(createElement(JourneyArt, { phase }));
    assert.equal(icon.includes('<image'), false, `JourneyArt phase ${phase} has no raster image`);
  }
  for (const animal of ANIMALS) {
    const fallback = renderToStaticMarkup(createElement(AnimalArt, { animal, happy: true }));
    assert.equal(fallback.includes('<image'), false);
  }
  assert.equal(renderToStaticMarkup(createElement(AcornArt)).includes('<image'), false);
  assert.equal(
    renderToStaticMarkup(createElement(WeatherArt, { weather: 'rain' })).includes('<image'),
    false,
  );
});
