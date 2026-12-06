import { describe, it, expect } from 'vite-plus/test';
import { DEFAULT_CHILD_NAME, formatChildText, validateChildNameInput } from '../src/lib/childName';
import { PERSONALIZED_LINE_IDS, resolvePersonalizedVoiceUrl } from '../src/lib/voiceApi';

describe('child name helpers and personalized voice URL resolution', () => {
  it('validates Chinese and English nicknames', () => {
    expect(validateChildNameInput('  豆豆  ')).toEqual({ ok: true, name: '豆豆' });
    expect(validateChildNameInput('Ethan')).toEqual({ ok: true, name: 'Ethan' });
    expect(validateChildNameInput('')).toMatchObject({ ok: false });
    expect(validateChildNameInput('豆豆123')).toMatchObject({ ok: false });
  });

  it('formats visible text with the child name while keeping default unchanged', () => {
    expect(formatChildText('卡布，要出发去野餐啦！', DEFAULT_CHILD_NAME)).toBe(
      '卡布，要出发去野餐啦！',
    );
    expect(formatChildText('卡布，要出发去野餐啦！', '豆豆')).toBe('豆豆，要出发去野餐啦！');
  });

  it('only routes lines containing the child name to the backend TTS API', () => {
    expect(PERSONALIZED_LINE_IDS.has('chapter-0')).toBe(true);
    expect(PERSONALIZED_LINE_IDS.has('pack-apple')).toBe(false);

    expect(resolvePersonalizedVoiceUrl('chapter-0', DEFAULT_CHILD_NAME, '')).toBeNull();
    expect(resolvePersonalizedVoiceUrl('pack-apple', '豆豆', '')).toBeNull();
    expect(resolvePersonalizedVoiceUrl('chapter-0', '豆豆', '')).toBe(
      '/api/voice/clip?name=%E8%B1%86%E8%B1%86&id=chapter-0',
    );
    expect(resolvePersonalizedVoiceUrl('chapter-0', '豆豆', 'https://ethan-snacks.top')).toBe(
      'https://ethan-snacks.top/api/voice/clip?name=%E8%B1%86%E8%B1%86&id=chapter-0',
    );
  });
});
