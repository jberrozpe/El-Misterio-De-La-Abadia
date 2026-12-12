import type { GridPoint } from '../types';

/** Recorre todas las losas tocadas entre dos puntos, incluyendo ambos lados de una esquina. */
export function hasInteractionReach(
  from: GridPoint,
  to: GridPoint,
  radius: number,
  isSolid: (x: number, y: number) => boolean,
  allowSolidTarget = false
): boolean {
  const dx = to.gx - from.gx;
  const dy = to.gy - from.gy;
  if (Math.hypot(dx, dy) >= radius) return false;

  let x = Math.floor(from.gx);
  let y = Math.floor(from.gy);
  const endX = Math.floor(to.gx);
  const endY = Math.floor(to.gy);
  const stepX = Math.sign(dx);
  const stepY = Math.sign(dy);
  const intervalX = stepX ? 1 / Math.abs(dx) : Infinity;
  const intervalY = stepY ? 1 / Math.abs(dy) : Infinity;
  let crossX = stepX ? (x + (stepX > 0 ? 1 : 0) - from.gx) / dx : Infinity;
  let crossY = stepY ? (y + (stepY > 0 ? 1 : 0) - from.gy) / dy : Infinity;

  while (x !== endX || y !== endY) {
    const nextX = x === endX ? Infinity : crossX;
    const nextY = y === endY ? Infinity : crossY;
    if (Math.abs(nextX - nextY) < 1e-8) {
      if (isSolid(x + stepX, y) || isSolid(x, y + stepY)) return false;
      x += stepX;
      y += stepY;
      crossX += intervalX;
      crossY += intervalY;
    } else if (nextX < nextY) {
      x += stepX;
      crossX += intervalX;
    } else {
      y += stepY;
      crossY += intervalY;
    }
    if (isSolid(x, y) && !(allowSolidTarget && x === endX && y === endY)) return false;
  }
  return allowSolidTarget || !isSolid(endX, endY);
}
