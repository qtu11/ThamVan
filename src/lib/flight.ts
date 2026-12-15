export type Position = { x: number; y: number; height: number };
export type Bounds = { width: number; top: number; bottom: number };
export const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
export function constrain(point: Position, box: Bounds): Position {
  const height = Math.min(point.height, box.bottom - box.top, box.width - 16);
  return {
    height,
    x: clamp(point.x, height * 0.45 + 6, box.width - height * 0.45 - 6),
    y: clamp(point.y, box.top + height * 0.5, box.bottom - height * 0.5),
  };
}
export function landing(box: Bounds, left: boolean, level: number, height: number) {
  return constrain(
    {
      x: left ? height * 0.46 + 7 : box.width - height * 0.46 - 7,
      y: box.top + (box.bottom - box.top) * level,
      height,
    },
    box,
  );
}
// Signed scroll velocity controls vertical lag. Speed controls perspective
// in both directions, including the deceleration after the wheel stops.
export function inFlight(target: Position, speed: number, strength: number, box: Bounds) {
  const depth = Math.min(1, Math.abs(speed) / 1.65) * strength;
  return constrain(
    {
      x: target.x + (target.x < box.width / 2 ? 1 : -1) * depth * Math.min(46, box.width * 0.056),
      y: target.y - Math.sign(speed) * depth * Math.min(140, (box.bottom - box.top) * 0.23),
      height: target.height * (1 - depth * 0.32),
    },
    box,
  );
}
