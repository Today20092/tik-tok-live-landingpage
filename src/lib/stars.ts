/** Star positions, seeded, so every build draws the same sky. */
export const stars = (count: number, seed: number) => {
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: count }, () => ({
    x: `${(next() * 100).toFixed(1)}%`,
    y: `${(next() * 100).toFixed(1)}%`,
    r: (0.5 + next() ** 3 * 1.1).toFixed(2),
    glow: (0.25 + next() * 0.6).toFixed(2),
  }));
};
