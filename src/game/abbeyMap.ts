import original from '../../data/abbey_map.json' with { type: 'json' };
import revised from '../../data/abbey_c3.json' with { type: 'json' };
import type { AbbeyMapData, FloorMapData, CluesConfig, GridPoint, SchedulesConfig } from '../types';

export const useC3 = typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get('mapa') !== 'original';
export const map: AbbeyMapData = (useC3 ? revised : original) as AbbeyMapData;
export const bed = useC3 ? revised.anchors.bed : { floor: 1, gx: 1.5, gy: 1.5 };

export function zoneAt(floor: FloorMapData, gx: number, gy: number) {
  // Las zonas más específicas se declaran después de las que las contienen.
  for (let i = floor.zones.length - 1; i >= 0; i--) {
    const z = floor.zones[i];
    if (gx >= z.minGx && gx <= z.maxGx && gy >= z.minGy && gy <= z.maxGy) return z;
  }
}

// Adaptación espacial provisional. Conserva horas, actividades, esperas e identificadores.
export function locateContent(schedules: SchedulesConfig, clues: CluesConfig) {
  if (!useC3) return { schedules, clues };
  const copy = structuredClone({ schedules, clues });
  const targets = new Map<string, GridPoint[]>();
  for (const floor of map.floors) {
    for (const zone of floor.zones) {
      const points: GridPoint[] = [];
      for (let y = zone.minGy; y < zone.maxGy; y++) {
        for (let x = zone.minGx; x < zone.maxGx; x++) {
          if (floor.structureRows[y][x] !== '.' || floor.floorRows[y][x] === '.' ||
              floor.doors.some(d => d.gx === x && d.gy === y)) continue;
          if (zoneAt(floor, x, y) === zone)
            points.push({ gx: x + .5, gy: y + .5 });
        }
      }
      targets.set(zone.id, points);
    }
  }
  const assigned = new Map<string, Map<string, GridPoint>>();
  function locate(room: string, point: GridPoint, sleeping = false) {
    const { floor, gx, gy } = map.teleports[room];
    const points = targets.get(room)!;
    if (sleeping) {
      const beds = points.flatMap(p => [1,-1].map(dx => ({ gx: p.gx + dx, gy: p.gy })));
      const mattress = beds.find(p => map.floors.find(f => f.id === floor)!.structureRows[Math.floor(p.gy)][Math.floor(p.gx)] === 'B');
      return { floor, ...(mattress ?? { gx, gy }) };
    }
    const key = point.gx + ',' + point.gy;
    if (!assigned.has(room)) assigned.set(room, new Map());
    const used = assigned.get(room)!;
    if (!used.has(key)) {
      // Proyectar el destino anterior sobre la nueva sala y buscar suelo libre.
      const source = original.floors.flatMap(f => f.zones).find(z => z.id === room)!;
      const dest = map.floors.find(f => f.id === floor)!.zones.find(z => z.id === room)!;
      const x = dest.minGx + (point.gx - source.minGx) * (dest.maxGx - dest.minGx) / (source.maxGx - source.minGx);
      const y = dest.minGy + (point.gy - source.minGy) * (dest.maxGy - dest.minGy) / (source.maxGy - source.minGy);
      const taken = new Set(used.values());
      const distance = (p: GridPoint) => Math.hypot(p.gx - x, p.gy - y);
      const free = points.filter(p => !taken.has(p));
      used.set(key, (free.length ? free : points).reduce((a,b) => distance(a) <= distance(b) ? a : b));
    }
    return { floor, ...used.get(key) };
  }
  for (const monk of copy.schedules.monks) {
    const sleep = monk.sleepWindow;
    if (sleep) Object.assign(sleep, locate(sleep.room, sleep, true));
    for (const routine of Object.values(monk.schedule))
      for (const wp of routine.waypoints) Object.assign(wp, locate(routine.room, wp));
  }
  // Puestos de trabajo de C3 en coordenadas de losa. Conservar los índices de guardado.
  for (const monk of copy.schedules.monks) {
    for (const [slot, { posts, ...changes }] of Object.entries(schedules.c3?.[monk.id] ?? {})) {
      const routine = Object.assign(monk.schedule[slot], changes);
      posts?.forEach(([x, y, facing], i) => Object.assign(routine.waypoints[i], {
        floor: map.teleports[routine.room].floor, gx: x + .5, gy: y + .5,
        ...(facing === undefined ? {} : { facing, fixedFacing: true })
      }));
    }
  }
  // La sala general de la franja no incluye las visitas que abren accesos.
  for (const { monk, slot, index, ...point } of revised.accessVisits) {
    const routine = copy.schedules.monks.find(m => m.id === monk)!.schedule[slot];
    Object.assign(routine.waypoints[index], point);
  }
  for (const clue of copy.clues.inspectables) {
    const anchor = revised.anchors[clue.id as keyof typeof revised.anchors];
    if (!anchor) throw new Error('Falta el punto de interacción de ' + clue.id);
    Object.assign(clue, anchor);
  }
  return copy;
}

