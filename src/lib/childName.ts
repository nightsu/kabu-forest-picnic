export const DEFAULT_CHILD_NAME = '卡布';
export const CHILD_NAME_STORAGE_KEY = 'kabu-picnic:child-name';

const CJK_NAME_RE = /^[\u4e00-\u9fff]{1,4}$/;
const EN_NAME_RE = /^[A-Za-z]{2,12}$/;

export interface NameValidationResult {
  ok: boolean;
  name: string;
  error?: string;
}

export function validateChildNameInput(raw: string): NameValidationResult {
  const name = raw.trim();
  if (!name) {
    return { ok: false, name: '', error: '请输入宝贝的小名，或者点击下方直接用「卡布」玩。' };
  }
  if (!CJK_NAME_RE.test(name) && !EN_NAME_RE.test(name)) {
    return {
      ok: false,
      name,
      error: '请填写 1~4 个汉字，或 2~12 个英文字母哦。',
    };
  }
  return { ok: true, name };
}

export function formatChildText(text: string, childName: string): string {
  if (!childName || childName === DEFAULT_CHILD_NAME) return text;
  return text.replaceAll(DEFAULT_CHILD_NAME, childName);
}

export function loadSavedChildName(): { name: string; needsSetup: boolean } {
  try {
    const raw = localStorage.getItem(CHILD_NAME_STORAGE_KEY);
    if (raw === null) {
      return { name: DEFAULT_CHILD_NAME, needsSetup: true };
    }
    const check = validateChildNameInput(raw);
    return { name: check.ok ? check.name : DEFAULT_CHILD_NAME, needsSetup: false };
  } catch {
    return { name: DEFAULT_CHILD_NAME, needsSetup: false };
  }
}

export function saveChildName(name: string): void {
  try {
    localStorage.setItem(CHILD_NAME_STORAGE_KEY, name);
  } catch {
    /* optional */
  }
}
