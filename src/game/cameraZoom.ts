import type { GameplayConfig } from '../types';

export const zoomPreferenceKey = 'misterio_abadia_camera_level';

export function readZoomLevel(): number {
  try {
    const value = localStorage.getItem(zoomPreferenceKey);
    if (value === '0' || value === '2') return Number(value);
  } catch {
    // Modo privado sin almacenamiento.
  }
  return 1;
}

export function cameraZoom(width: number, height: number, level: number, config: GameplayConfig['camera']): number {
  // Limitar también la anchura en monitores panorámicos y conservar tres pasos distintos.
  let scale = Math.max(1, Math.ceil(width / config.maxViewWidth));
  for (let i = 0; i <= level; i++) {
    scale = Math.max(scale, Math.round(height / config.viewHeights[i]));
    if (i < level) scale++;
  }
  return scale;
}
