/** Filtro sopra il PNG: setTint (non flat fill) + alpha leggero. */
export type ObstacleAuraSpec = {
  tint: number;
  alphaPeak: number;
  alphaLo: number;
  pulseMs: number;
  /** Phaser.BlendModes; G usa MULTIPLY per non coprire il tile. */
  blendMode?: number;
};

export const COVER_SCALE_PULSE_KEYS = new Set(["B", "C", "D", "J", "L", "R", "X"]);

/** Casse obiettivo: pulse zoom più marcato (B/C/D in game-manager). */
export const COVER_CHEST_PULSE_KEYS = new Set(["B", "C", "D"]);

const PULSE_MS = 1320;
const ALPHA_PEAK = 0.055;
const ALPHA_LO = 0.022;

/** 2 = Phaser.BlendModes.MULTIPLY */
const MULTIPLY = 2;

const filter = (
  tint: number,
  pulseMs = PULSE_MS,
  alpha?: {peak: number; lo: number},
  blendMode?: number,
): ObstacleAuraSpec => ({
  tint,
  alphaPeak: alpha?.peak ?? ALPHA_PEAK,
  alphaLo: alpha?.lo ?? ALPHA_LO,
  pulseMs,
  blendMode,
});

/** Solo questi hanno velatura colorata (filtro). */
const FILTER_TINT: Record<string, number> = {
  G: 0xe2d8ff,
  H: 0xc41e3a,
  H_1: 0xd4d4d4,
  I: 0x6ec5e8,
};

export const obstacleAuraSpecForArtKey = (key: string | null): ObstacleAuraSpec | null => {
  if (!key || key === "V" || key.startsWith("Z_")) return null;

  const tint = FILTER_TINT[key];

  if (tint === undefined) return null;

  if (key === "G") {
    return filter(tint, 1600, {peak: 0.006, lo: 0.003}, MULTIPLY);
  }

  /** Magma caldo: velatura più chiara; H_1 (raffreddato) resta sul grigio standard. */
  if (key === "H") {
    return filter(0xff8a8a, PULSE_MS, {peak: 0.032, lo: 0.014});
  }

  return filter(tint, PULSE_MS);
};