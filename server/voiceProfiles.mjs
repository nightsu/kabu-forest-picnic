export const DEFAULT_CHILD_NAME = '卡布';

/**
 * Shared MiniMax role voice profiles used by both offline static generation
 * and the online personalized TTS server.
 */
export function createRoleProfiles(env = process.env) {
  return {
    narrator: {
      voice_id: env.MINIMAX_VOICE_NARRATOR || 'Chinese (Mandarin)_Gentle_Senior',
      speed: 0.94,
      pitch: 0,
      emotion: 'happy',
    },
    rabbit: {
      voice_id: env.MINIMAX_VOICE_RABBIT || 'lovely_girl',
      speed: 1.0,
      pitch: 1,
      emotion: 'happy',
    },
    bear: {
      voice_id: env.MINIMAX_VOICE_BEAR || 'Chinese (Mandarin)_Cute_Spirit',
      speed: 0.94,
      pitch: -1,
      emotion: 'happy',
    },
    squirrel: {
      voice_id: env.MINIMAX_VOICE_SQUIRREL || 'qiaopi_mengmei',
      speed: 1.04,
      pitch: 1,
      emotion: 'happy',
    },
    owl: {
      voice_id: env.MINIMAX_VOICE_OWL || 'clever_boy',
      speed: 0.95,
      pitch: 0,
      emotion: 'happy',
    },
    butterfly: {
      voice_id: env.MINIMAX_VOICE_BUTTERFLY || 'Chinese (Mandarin)_Crisp_Girl',
      speed: 0.98,
      pitch: 0,
      emotion: 'happy',
    },
    frog: {
      voice_id: env.MINIMAX_VOICE_FROG || 'cute_boy',
      speed: 1.02,
      pitch: -1,
      emotion: 'happy',
    },
  };
}

export function isValidMp3Buffer(bytes) {
  if (!bytes || bytes.length < 512) return false;
  return (
    bytes.subarray(0, 3).toString() === 'ID3' || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)
  );
}
