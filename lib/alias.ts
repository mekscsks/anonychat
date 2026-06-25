const PREFIXES = [
  "Shadow", "Ghost", "Echo", "Drift", "Unknown",
  "Phantom", "Cipher", "Void", "Specter", "Wraith",
  "Static", "Flux", "Ember", "Nova", "Surge",
  "Mist", "Smoke", "Storm", "Glitch", "Signal",
  "Pulse", "Veil", "Blur", "Flaw", "Trace",
  "Whisper", "Flare", "Haze", "Rogue", "Spark",
];

/**
 * Generate a random anonymous alias like "Shadow17" or "Ghost204"
 */
export function generateAlias(): string {
  const prefix = PREFIXES[Math.floor(Math.random() * PREFIXES.length)];
  const num = Math.floor(Math.random() * 900) + 10; // 10–909
  return `${prefix}${num}`;
}
