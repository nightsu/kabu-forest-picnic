import { test } from 'vite-plus/test';
import assert from 'node:assert/strict';
import { computeCoverRect, captureCenteredStage } from '../src/components/PicnicStageRive';

test('computeCoverRect matches Fit.Cover centering on wide and narrow viewports', () => {
  const wide = computeCoverRect(1440, 520, 1200, 520);
  assert.equal(wide.scale, 1.2);
  assert.equal(wide.offsetX, 0);
  assert.ok(wide.offsetY < 0);

  const narrow = computeCoverRect(390, 520, 1200, 520);
  assert.equal(narrow.scale, 1);
  assert.equal(narrow.offsetY, 0);
  assert.equal(narrow.offsetX, (390 - 1200) / 2);
});

test('captureCenteredStage resets all animal gaze to (0, 0) before drawing and restores after', () => {
  const props = new Map([
    ['rabbitLookX', { value: 0.9 }],
    ['rabbitLookY', { value: 0.8 }],
    ['bearLookX', { value: 0.9 }],
    ['bearLookY', { value: 0.8 }],
    ['squirrelLookX', { value: 0.9 }],
    ['squirrelLookY', { value: 0.8 }],
    ['isPhotoMode', { value: false }],
  ]);
  const snapshots = [];
  const vm = {
    number: (name) => props.get(name),
    boolean: (name) => props.get(name),
  };
  const rive = {
    drawFrame: () => {
      snapshots.push({
        isPhotoMode: props.get('isPhotoMode').value,
        rabbitLookX: props.get('rabbitLookX').value,
        bearLookY: props.get('bearLookY').value,
      });
    },
  };
  const result = captureCenteredStage(vm, rive, () => 'data:image/png;base64,AAA');
  assert.equal(result, 'data:image/png;base64,AAA');
  assert.deepEqual(snapshots[0], { isPhotoMode: true, rabbitLookX: 0, bearLookY: 0 });
  assert.equal(props.get('isPhotoMode').value, false);
});
