const CJK_NAME_RE = /^[\u4e00-\u9fff]{1,4}$/;
const EN_NAME_RE = /^[A-Za-z]{2,12}$/;

const DEFAULT_BLOCKED_WORDS = [
  '傻逼',
  '妈的',
  '操你',
  '草泥马',
  '去死',
  '王八蛋',
  '杂种',
  '废物',
  '垃圾',
  '笨蛋',
  '白痴',
  '滚蛋',
  '色情',
  '暴力',
  '赌博',
  '毒品',
  '习近平',
  '毛泽东',
  '共产党',
  '法轮功',
  'fuck',
  'shit',
  'bitch',
  'asshole',
  'dick',
  'porn',
  'admin',
  'system',
  'http',
];

/**
 * Validates and normalizes a child's nickname so the public TTS endpoint
 * cannot be abused as an arbitrary text-to-speech proxy.
 */
export function validateChildName(raw, extraBlocked = []) {
  if (typeof raw !== 'string') {
    return { ok: false, code: 'INVALID_NAME', message: '请输入宝贝的小名。' };
  }
  const name = raw.trim();
  if (!name) {
    return { ok: false, code: 'EMPTY_NAME', message: '请输入宝贝的小名。' };
  }

  const isCjk = CJK_NAME_RE.test(name);
  const isEn = EN_NAME_RE.test(name);
  if (!isCjk && !isEn) {
    return {
      ok: false,
      code: 'INVALID_FORMAT',
      message: '请填写 1~4 个汉字，或 2~12 个英文字母哦。',
    };
  }

  const lower = name.toLowerCase();
  for (const word of [...DEFAULT_BLOCKED_WORDS, ...extraBlocked]) {
    if (!word) continue;
    if (lower.includes(word.toLowerCase())) {
      return {
        ok: false,
        code: 'BLOCKED_NAME',
        message: '换一个更温柔可爱的昵称吧。',
      };
    }
  }

  return {
    ok: true,
    name,
    cacheName: isEn ? lower : name,
  };
}
