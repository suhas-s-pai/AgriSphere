import './env.js';

const VALID_CHALLENGES = new Set(['look_left', 'look_right']);

function isPlaceholderSecret(val) {
  if (!val || typeof val !== 'string') return true;
  const trimmed = val.trim();
  return (
    !trimmed ||
    trimmed === 'undefined' ||
    trimmed.startsWith('replace-with-') ||
    trimmed.includes('your-')
  );
}

export function getFaceAuthConfig() {
  const encryptionKeyHex = (process.env.DESCRIPTOR_ENCRYPTION_KEY || '').trim();
  const tokenSecret = (process.env.FACE_TOKEN_SECRET || '').trim();

  const tokenTtlRaw = Number(process.env.FACE_TOKEN_TTL_SECONDS || 90);
  const tokenTtlSeconds = Number.isFinite(tokenTtlRaw)
    ? Math.min(Math.max(Math.round(tokenTtlRaw), 30), 300)
    : 90;

  const thresholdRaw = Number(process.env.FACE_MATCH_THRESHOLD || 0.45);
  const matchThreshold = Number.isFinite(thresholdRaw) && thresholdRaw > 0.1 && thresholdRaw < 1.2
    ? thresholdRaw
    : 0.45;

  const poolRaw = (process.env.CHALLENGE_POOL || 'look_left,look_right')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => VALID_CHALLENGES.has(s));
  const challengePool = poolRaw.length > 0 ? poolRaw : ['look_left', 'look_right'];

  const challengeTtlRaw = Number(process.env.CHALLENGE_TTL_SECONDS || 120);
  const challengeTtlSeconds = Number.isFinite(challengeTtlRaw)
    ? Math.min(Math.max(Math.round(challengeTtlRaw), 30), 300)
    : 120;

  const hasValidEncryptionKey =
    !isPlaceholderSecret(encryptionKeyHex) && /^[0-9a-fA-F]{64}$/.test(encryptionKeyHex);
  const hasValidTokenSecret = !isPlaceholderSecret(tokenSecret) && tokenSecret.length >= 16;

  return {
    isConfigured: hasValidEncryptionKey && hasValidTokenSecret,
    hasValidEncryptionKey,
    hasValidTokenSecret,
    encryptionKeyHex,
    tokenSecret,
    tokenTtlSeconds,
    sessionTtlSeconds: 14400, // 4 hours per authenticated browser session
    matchThreshold,
    challengePool,
    challengeCount: 1,
    challengeTtlSeconds,
    modelVersion: 'vladmandic-face-api-resnet34-128d',
  };
}

export function validateFaceAuthStartupConfig() {
  const cfg = getFaceAuthConfig();
  if (!cfg.isConfigured) {
    console.warn(
      '⚠️ Face Authentication is NOT configured (missing valid 64-hex DESCRIPTOR_ENCRYPTION_KEY or FACE_TOKEN_SECRET). Biometric endpoints will fail closed (503) until configured.'
    );
  } else {
    console.log(
      `✅ Face Authentication security configured (threshold=${cfg.matchThreshold}, tokenTTL=${cfg.tokenTtlSeconds}s, challengeTTL=${cfg.challengeTtlSeconds}s).`
    );
  }
  return cfg;
}
