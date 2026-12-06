import type { GridPoint, ScreenPoint } from '../types';

export const TILE_W = 64;
export const TILE_H = 32;
export const HALF_W = TILE_W / 2;
export const HALF_H = TILE_H / 2;

/**
 * Convierte coordenadas lógicas de rejilla (gx, gy) a coordenadas de pantalla isométrica.
 * El centro de la losa (i, j) está en (i + 0.5, j + 0.5).
 */
export function gridToIso(gx: number, gy: number): ScreenPoint {
  return {
    x: (gx - gy) * HALF_W,
    y: (gx + gy) * HALF_H
  };
}

/**
 * Convierte coordenadas del mundo isométrico (x, y) de vuelta a coordenadas de rejilla (gx, gy).
 */
export function isoToGrid(x: number, y: number): GridPoint {
  const gx = (x / HALF_W + y / HALF_H) * 0.5;
  const gy = (y / HALF_H - x / HALF_W) * 0.5;
  return { gx, gy };
}

/**
 * Calcula una profundidad consistente para Y-sorting.
 * Usa (gx + gy) como clave principal y añade un pequeño sesgo por capa.
 */
export function isoDepth(gx: number, gy: number, layerBias = 0): number {
  return (gx + gy) * 100 + layerBias;
}
