import type { Animal } from './model';
import type { PuppetAction } from '../components/AnimalPuppet';

export type PhotoFrameId = 'classic' | 'blossom' | 'meadow' | 'starry';
export type StickerKind = 'star' | 'heart' | 'flower' | 'rainbow' | 'crown';

export interface GenericPlacedSticker<T extends string = StickerKind> {
  id: number;
  kind: T;
  x: number;
  y: number;
  rotate: number;
  scale: number;
}

export type PlacedSticker = GenericPlacedSticker<StickerKind>;

export interface PhotoFrameStyle {
  id: PhotoFrameId;
  label: string;
  cardBg: string;
  cardBorder: string;
  tapeColor: string;
  swatch: string;
  accent: string;
}

export const PHOTO_FRAMES: readonly PhotoFrameStyle[] = [
  {
    id: 'classic',
    label: '暖暖米白相纸',
    cardBg: '#fffdf5',
    cardBorder: '#ebe6d3',
    tapeColor: '#e7d9b9',
    swatch: '#fff7e2',
    accent: '#c8be9f',
  },
  {
    id: 'blossom',
    label: '蜜桃波点相纸',
    cardBg: '#fff4ef',
    cardBorder: '#f3cfc2',
    tapeColor: '#f2b8a6',
    swatch: '#f6cdc0',
    accent: '#e99888',
  },
  {
    id: 'meadow',
    label: '森林小叶相纸',
    cardBg: '#f3f9f0',
    cardBorder: '#c5dec2',
    tapeColor: '#b5d6b0',
    swatch: '#cde3c8',
    accent: '#7aa978',
  },
  {
    id: 'starry',
    label: '奶油星空相纸',
    cardBg: '#f6f3fd',
    cardBorder: '#d7cde9',
    tapeColor: '#cbc0e6',
    swatch: '#dcd4f2',
    accent: '#a292cc',
  },
] as const;

export const STICKER_KINDS: readonly { kind: StickerKind; label: string }[] = [
  { kind: 'star', label: '小星星贴纸' },
  { kind: 'heart', label: '小爱心贴纸' },
  { kind: 'flower', label: '小花朵贴纸' },
  { kind: 'rainbow', label: '小彩虹贴纸' },
  { kind: 'crown', label: '小皇冠贴纸' },
] as const;

export const MAX_STICKERS = 12;

export const PHOTO_POSE_PRESETS: readonly {
  id: string;
  label: string;
  actions: Record<Animal, PuppetAction>;
}[] = [
  {
    id: 'wave',
    label: '挥挥手打招呼',
    actions: { rabbit: 'onWave', bear: 'onWave', squirrel: 'onWave' },
  },
  {
    id: 'special',
    label: '各自最得意的可爱动作',
    actions: { rabbit: 'onSpecial', bear: 'onSpecial', squirrel: 'onSpecial' },
  },
  {
    id: 'celebrate',
    label: '超级开心欢呼',
    actions: { rabbit: 'onEatFavorite', bear: 'onEatFavorite', squirrel: 'onEatFavorite' },
  },
  {
    id: 'playful',
    label: '俏皮歪头小姿势',
    actions: { rabbit: 'onPatHead', bear: 'onWave', squirrel: 'onSpecial' },
  },
] as const;

/** Safe decorative spots around the photo sky, margins, and corners (1200x840 SVG space). */
const AUTO_STICKER_SLOTS: readonly { x: number; y: number; rotate: number; scale: number }[] = [
  { x: 145, y: 118, rotate: -12, scale: 1.05 },
  { x: 1058, y: 114, rotate: 14, scale: 1.02 },
  { x: 112, y: 525, rotate: -8, scale: 0.96 },
  { x: 1090, y: 520, rotate: 10, scale: 0.96 },
  { x: 255, y: 92, rotate: 8, scale: 0.92 },
  { x: 945, y: 94, rotate: -10, scale: 0.92 },
  { x: 195, y: 710, rotate: -14, scale: 1.04 },
  { x: 1005, y: 706, rotate: 12, scale: 1.04 },
  { x: 95, y: 315, rotate: -15, scale: 0.9 },
  { x: 1106, y: 315, rotate: 15, scale: 0.9 },
  { x: 355, y: 752, rotate: 6, scale: 0.88 },
  { x: 845, y: 752, rotate: -7, scale: 0.88 },
];

export function getPhotoFrameStyle(id: PhotoFrameId): PhotoFrameStyle {
  return PHOTO_FRAMES.find((item) => item.id === id) ?? PHOTO_FRAMES[0]!;
}

export function appendSticker<T extends string = StickerKind>(
  current: readonly GenericPlacedSticker<T>[],
  next: Omit<GenericPlacedSticker<T>, 'id'>,
  id: number,
): GenericPlacedSticker<T>[] {
  const placed: GenericPlacedSticker<T> = { ...next, id };
  if (current.length < MAX_STICKERS) return [...current, placed];
  return [...current.slice(1), placed];
}

export function pickAutoStickerSlot(index: number): {
  x: number;
  y: number;
  rotate: number;
  scale: number;
} {
  const slot = AUTO_STICKER_SLOTS[index % AUTO_STICKER_SLOTS.length]!;
  const jitterX = ((index * 17) % 19) - 9;
  const jitterY = ((index * 13) % 15) - 7;
  return {
    x: slot.x + jitterX,
    y: slot.y + jitterY,
    rotate: slot.rotate,
    scale: slot.scale,
  };
}
