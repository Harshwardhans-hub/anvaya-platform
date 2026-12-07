const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const hashAnswer = (val) =>
  crypto.createHash('sha256').update(String(val).trim().toUpperCase()).digest('hex');

/**
 * createCaptchaChallenge — Generates a 5-character SVG CAPTCHA and an
 * HMAC-signed JWT token storing the SHA-256 hash of the expected answer.
 */
const createCaptchaChallenge = () => {
  let code = '';
  for (let i = 0; i < 5; i++) {
    code += CHARS[crypto.randomInt(0, CHARS.length)];
  }

  const palette = ['#1D4ED8', '#1E3A8A', '#0891B2', '#0F172A', '#B45309'];
  const charsSvg = code
    .split('')
    .map((ch, idx) => {
      const x = 18 + idx * 28 + crypto.randomInt(-3, 4);
      const y = 32 + crypto.randomInt(-4, 5);
      const rot = crypto.randomInt(-18, 19);
      const fill = palette[idx % palette.length];
      return `<text x="${x}" y="${y}" fill="${fill}" font-family="monospace, sans-serif" font-size="24" font-weight="800" transform="rotate(${rot} ${x} ${y})">${ch}</text>`;
    })
    .join('');

  const linesSvg = Array.from({ length: 4 })
    .map(() => {
      const x1 = crypto.randomInt(0, 40);
      const y1 = crypto.randomInt(5, 43);
      const x2 = crypto.randomInt(120, 165);
      const y2 = crypto.randomInt(5, 43);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#93C5FD" stroke-width="1.4" opacity="0.7" />`;
    })
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="165" height="46" viewBox="0 0 165 46"><rect width="165" height="46" rx="8" fill="#EFF6FF"/>${linesSvg}${charsSvg}</svg>`;

  const captchaToken = jwt.sign(
    { ansHash: hashAnswer(code), purpose: 'captcha' },
    process.env.JWT_SECRET,
    { expiresIn: '5m' }
  );

  return { captchaToken, svg, answer: code };
};

/**
 * verifyCaptchaChallenge — Validates the user's answer against the signed token.
 */
const verifyCaptchaChallenge = (captchaToken, captchaAnswer) => {
  if (!captchaToken || !captchaAnswer || typeof captchaAnswer !== 'string') {
    return false;
  }
  try {
    const decoded = jwt.verify(captchaToken, process.env.JWT_SECRET);
    if (decoded.purpose !== 'captcha' || !decoded.ansHash) {
      return false;
    }
    const expectedBuf = Buffer.from(decoded.ansHash, 'hex');
    const actualBuf = Buffer.from(hashAnswer(captchaAnswer), 'hex');
    if (expectedBuf.length !== actualBuf.length) {
      return false;
    }
    return crypto.timingSafeEqual(expectedBuf, actualBuf);
  } catch {
    return false;
  }
};

module.exports = {
  createCaptchaChallenge,
  verifyCaptchaChallenge,
};
