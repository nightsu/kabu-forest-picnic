import { test } from 'vite-plus/test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { FOODS, ANIMALS } from '../src/game/model';
import {
  OwlArt,
  AnimalArt,
  BasketArt,
  OpenBasketBackdropArt,
  BlanketArt,
  DiscoveryArt,
  FoldedBlanketArt,
  FoodArt,
  InvitationCardArt,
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

  const openPeach = renderToStaticMarkup(
    createElement(OpenBasketBackdropArt, { liner: 'peach', empty: false }),
  );
  const openSageEmpty = renderToStaticMarkup(
    createElement(OpenBasketBackdropArt, { liner: 'sage', empty: true }),
  );
  assert.equal(openPeach.includes('<image'), false);
  assert.equal(openSageEmpty.includes('<image'), false);
  assert.notEqual(openPeach, openSageEmpty);
});

test('blanket colors change vector fill palette for peach, sage, and lavender', () => {
  const peach = renderToStaticMarkup(createElement(BlanketArt, { color: 'peach' }));
  const sage = renderToStaticMarkup(createElement(BlanketArt, { color: 'sage' }));
  const lavender = renderToStaticMarkup(createElement(BlanketArt, { color: 'lavender' }));
  assert.notEqual(peach, sage);
  assert.notEqual(sage, lavender);
  assert.equal(peach.includes('<image'), false);
});

test('serving plate, owl, weather, journey icons, and animal fallbacks contain zero raster images', () => {
  const plate = renderToStaticMarkup(createElement(ServingArt, { foods: ['apple', 'water'] }));
  assert.equal(plate.includes('<image'), false);
  assert.ok(plate.includes('data-plate-food="apple"'));
  assert.ok(plate.includes('data-plate-food="water"'));

  for (const phase of [0, 1, 2, 3]) {
    const icon = renderToStaticMarkup(createElement(JourneyArt, { phase }));
    assert.equal(icon.includes('<image'), false, `JourneyArt phase ${phase} has no raster image`);
  }
  for (const animal of ANIMALS) {
    const fallback = renderToStaticMarkup(createElement(AnimalArt, { animal, happy: true }));
    assert.equal(fallback.includes('<image'), false);
  }
  assert.equal(renderToStaticMarkup(createElement(OwlArt)).includes('<image'), false);
  assert.equal(
    renderToStaticMarkup(createElement(WeatherArt, { weather: 'rain' })).includes('<image'),
    false,
  );
  assert.equal(renderToStaticMarkup(createElement(InvitationCardArt)).includes('<image'), false);
  const foldedPeach = renderToStaticMarkup(createElement(FoldedBlanketArt, { color: 'peach' }));
  const foldedSage = renderToStaticMarkup(createElement(FoldedBlanketArt, { color: 'sage' }));
  assert.notEqual(foldedPeach, foldedSage);
  assert.equal(foldedPeach.includes('<image'), false);

  const unseenButterfly = renderToStaticMarkup(
    createElement(DiscoveryArt, { item: 'butterfly', found: false }),
  );
  const seenButterfly = renderToStaticMarkup(
    createElement(DiscoveryArt, { item: 'butterfly', found: true }),
  );
  assert.ok(unseenButterfly.includes('cue-wing-peek'));
  assert.equal(seenButterfly.includes('cue-wing-peek'), false);

  const unseenFrog = renderToStaticMarkup(
    createElement(DiscoveryArt, { item: 'frog', found: false }),
  );
  assert.ok(unseenFrog.includes('cue-ripple'));

  const unseenOwl = renderToStaticMarkup(
    createElement(DiscoveryArt, { item: 'owl', found: false }),
  );
  assert.ok(unseenOwl.includes('cue-owl-eyes'));
});
