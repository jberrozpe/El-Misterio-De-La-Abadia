// A.6.7 · Pasa los enlaces reservados del acceso secreto a enlaces gobernados
// por el mecanismo. No toca plantas, luces, puertas, rutas, horarios ni pistas.
// Idempotente: puede ejecutarse varias veces con el mismo resultado.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const path = fileURLToPath(new URL('../data/abbey_c3.json', import.meta.url));
const c3 = JSON.parse(readFileSync(path, 'utf8').trim());
const previous = c3.sealedLinks ?? c3.gatedLinks ?? [];
if (previous.length !== 2) throw new Error('Se esperaban dos enlaces del acceso secreto');

const expected = {
  torre_escalera_secreta_bajar: [5, 3.5, 16.5, 6, 2.5, 13.5, 'down'],
  torre_escalera_secreta_subir: [6, 2.5, 13.5, 5, 3.5, 16.5, 'up'],
};
const gatedLinks = previous.map((link) => {
  const signature = [link.fromFloor, link.fromGx, link.fromGy, link.toFloor, link.toGx, link.toGy, link.direction];
  if (!expected[link.id] || signature.join(',') !== expected[link.id].join(',')) {
    throw new Error('Enlace inesperado: ' + JSON.stringify(link));
  }
  const { state: _state, ...rest } = link;
  return { ...rest, state: 'gated', requires: 'mecanismo_estante_sur' };
});

delete c3.sealedLinks;
c3.gatedLinks = gatedLinks;
c3.mechanism = {
  id: 'mecanismo_estante_sur',
  stateId: 'folio_y_cifra_interpretados',
  shelf: { floor: 5, gx: 3, gy: 16, anchorGx: 3.5, anchorGy: 16.5 },
  gate: { floor: 6, gx: 5, gy: 13 },
  latch: { floor: 6, gx: 5.42, gy: 12.15 },
};

// Comprobaciones de conservación antes de escribir.
const f5 = c3.floors.find((f) => f.id === 5);
const f6 = c3.floors.find((f) => f.id === 6);
if (f5.structureRows[16][3] !== 'H') throw new Error('El estante sur de (3,16) debe seguir siendo H en los datos');
if (f6.structureRows[13][5] !== 'W') throw new Error('El muro x5 de la Cámara debe conservar su geometría');
if (c3.stairs.length !== 12 || c3.stairs.some((l) => l.fromFloor === 6 || l.toFloor === 6)) {
  throw new Error('stairs debe seguir con 12 enlaces públicos y ninguno hacia la planta 6');
}

const output = JSON.stringify(c3, null, 2) + '\n';
if (readFileSync(path, 'utf8').replace(/\r\n/g, '\n') !== output) writeFileSync(path, output);
console.log('A.6.7 · C3 actualizado: gatedLinks (2), mechanism y stairs intactos (12).');
