import type { GridPoint, StairLink } from '../types';

// Primer tramo de una ruta con el mínimo de cambios de planta.
// El orden declarado decide empates entre tramos paralelos.
export function nextStair(links: StairLink[], from: number, to: number) {
  const queue = links.filter(link => link.fromFloor === from).map(first => ({ first, floor: first.toFloor }));
  const seen = new Set([from]);
  for (const { first, floor } of queue) {
    if (floor === to) return first;
    if (seen.has(floor)) continue;
    seen.add(floor);
    for (const link of links) {
      if (link.fromFloor === floor) queue.push({ first, floor: link.toFloor });
    }
  }
}

interface Node {
  x: number;
  y: number;
  g: number;
  f: number;
  parent: Node | null;
}

const DIRS = [
  { dx: 1, dy: 0, cost: 1 },
  { dx: -1, dy: 0, cost: 1 },
  { dx: 0, dy: 1, cost: 1 },
  { dx: 0, dy: -1, cost: 1 },
  { dx: 1, dy: 1, cost: 1.414 },
  { dx: -1, dy: 1, cost: 1.414 },
  { dx: 1, dy: -1, cost: 1.414 },
  { dx: -1, dy: -1, cost: 1.414 }
];

/**
 * Busca una ruta limpia en rejilla (A* con 8 direcciones y prevención de corte de esquinas).
 * Devuelve puntos en coordenadas continuas (centros de losa) hasta el punto exacto de destino.
 */
export function findGridPath(
  start: GridPoint,
  goal: GridPoint,
  width: number,
  height: number,
  isWalkable: (tx: number, ty: number) => boolean
): GridPoint[] {
  const sx = Math.floor(start.gx);
  const sy = Math.floor(start.gy);
  let gx = Math.floor(goal.gx);
  let gy = Math.floor(goal.gy);
  let finalGoalX = goal.gx;
  let finalGoalY = goal.gy;

  if (gx < 0 || gy < 0 || gx >= width || gy >= height) {
    return [];
  }

  // Si el destino cae sobre un mueble sólido (cama, banco, mesa), redirigir a la casilla transitable adyacente más cercana
  if (!isWalkable(gx, gy)) {
    let bestX = -1;
    let bestY = -1;
    let bestDist = Infinity;
    for (const dir of DIRS) {
      const nx = gx + dir.dx;
      const ny = gy + dir.dy;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      if (!isWalkable(nx, ny)) continue;
      const d = Math.hypot(nx + 0.5 - start.gx, ny + 0.5 - start.gy);
      if (d < bestDist) {
        bestDist = d;
        bestX = nx;
        bestY = ny;
      }
    }
    if (bestX < 0) return [];
    gx = bestX;
    gy = bestY;
    finalGoalX = gx + 0.5;
    finalGoalY = gy + 0.5;
  }

  if (sx === gx && sy === gy) {
    return [{ gx: finalGoalX, gy: finalGoalY }];
  }

  const key = (x: number, y: number) => `${x},${y}`;
  const open: Node[] = [];
  const openMap = new Map<string, Node>();
  const closed = new Set<string>();

  const heuristic = (x: number, y: number) => Math.hypot(gx - x, gy - y);

  const startNode: Node = {
    x: sx,
    y: sy,
    g: 0,
    f: heuristic(sx, sy),
    parent: null
  };
  open.push(startNode);
  openMap.set(key(sx, sy), startNode);

  let found: Node | null = null;

  while (open.length > 0) {
    let bestIdx = 0;
    for (let i = 1; i < open.length; i++) {
      if (open[i].f < open[bestIdx].f) {
        bestIdx = i;
      }
    }

    const current = open.splice(bestIdx, 1)[0];
    const currentKey = key(current.x, current.y);
    openMap.delete(currentKey);
    closed.add(currentKey);

    if (current.x === gx && current.y === gy) {
      found = current;
      break;
    }

    for (const dir of DIRS) {
      const nx = current.x + dir.dx;
      const ny = current.y + dir.dy;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      if (!isWalkable(nx, ny)) continue;

      // Evita atravesar diagonalmente entre dos esquinas sólidas
      if (dir.dx !== 0 && dir.dy !== 0) {
        if (!isWalkable(current.x + dir.dx, current.y) || !isWalkable(current.x, current.y + dir.dy)) {
          continue;
        }
      }

      const nKey = key(nx, ny);
      if (closed.has(nKey)) continue;

      const tentativeG = current.g + dir.cost;
      const existing = openMap.get(nKey);
      if (!existing) {
        const node: Node = {
          x: nx,
          y: ny,
          g: tentativeG,
          f: tentativeG + heuristic(nx, ny),
          parent: current
        };
        open.push(node);
        openMap.set(nKey, node);
      } else if (tentativeG < existing.g) {
        existing.g = tentativeG;
        existing.f = tentativeG + heuristic(nx, ny);
        existing.parent = current;
      }
    }
  }

  if (!found) return [];

  const tilePath: GridPoint[] = [];
  let cursor: Node | null = found;
  while (cursor) {
    tilePath.push({ gx: cursor.x + 0.5, gy: cursor.y + 0.5 });
    cursor = cursor.parent;
  }
  tilePath.reverse();

  // Quita la losa actual donde ya está el jugador y sustituye la última por el punto exacto clicado
  if (tilePath.length > 0) {
    tilePath.shift();
  }
  if (tilePath.length > 0) {
    tilePath[tilePath.length - 1] = { gx: finalGoalX, gy: finalGoalY };
  } else {
    tilePath.push({ gx: finalGoalX, gy: finalGoalY });
  }

  return tilePath;
}
