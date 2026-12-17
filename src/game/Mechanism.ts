// A.6.7 · Estado del mecanismo del estante sur.
// El estado «folio y cifra interpretados / mecanismo armado» es explícito y
// persistente; no se deriva de M2 ni de ninguna lectura. Las funciones son
// puras para poder probar el ciclo sin depender de la escena.

export interface MechanismState {
  /** Estado de ensayo: folio y cifra interpretados / mecanismo armado. */
  armed: boolean;
  /** La hoja encajada en el muro ya se accionó y la boca está abierta. */
  shelfOpen: boolean;
  /** La cancela de hierro del muro x5 de la Cámara está abierta. */
  gateOpen: boolean;
  /** La cancela quedó abierta desde dentro con el pestillo interior. */
  gateLatched: boolean;
}

export const MECHANISM_CLOSED: Readonly<MechanismState> = Object.freeze({
  armed: false,
  shelfOpen: false,
  gateOpen: false,
  gateLatched: false,
});

export function closedMechanism(): MechanismState {
  return { ...MECHANISM_CLOSED };
}

/** Lee el estado guardado sin confiar en él; lo ausente o incoherente queda cerrado. */
export function normalizeMechanism(raw: unknown): MechanismState {
  if (!raw || typeof raw !== 'object') return closedMechanism();
  const r = raw as Partial<MechanismState>;
  const armed = r.armed === true;
  const shelfOpen = armed && r.shelfOpen === true;
  const gateOpen = shelfOpen && r.gateOpen === true;
  return {
    armed,
    shelfOpen,
    gateOpen,
    gateLatched: gateOpen && r.gateLatched === true,
  };
}

/** Valida una instantánea opcional: si existe debe ser coherente y completa. */
export function validMechanism(raw: unknown): boolean {
  if (raw === undefined) return true;
  if (!raw || typeof raw !== 'object') return false;
  const r = raw as Record<string, unknown>;
  if (![r.armed, r.shelfOpen, r.gateOpen, r.gateLatched].every((value) => typeof value === 'boolean')) return false;
  if (r.shelfOpen && !r.armed) return false;
  if (r.gateOpen && !r.shelfOpen) return false;
  if (r.gateLatched && !r.gateOpen) return false;
  return true;
}

export function armMechanism(state: MechanismState): MechanismState {
  return { ...state, armed: true };
}

/** Desarmar reinicia el sello completo: todo vuelve a estar cerrado. */
export function sealMechanism(): MechanismState {
  return closedMechanism();
}

export function canAccionarEstante(state: MechanismState): boolean {
  return state.armed && !state.shelfOpen;
}

export function accionarEstante(state: MechanismState): MechanismState {
  return canAccionarEstante(state) ? { ...state, shelfOpen: true } : state;
}

/** La cancela se abre desde el descanso de la escalera; aún no queda prendida. */
export function abrirCancelaDesdeDescanso(state: MechanismState): MechanismState {
  if (!state.shelfOpen || state.gateOpen) return state;
  return { ...state, gateOpen: true, gateLatched: false };
}

/** El pestillo interior corre la cancela y la deja prendida para poder salir. */
export function correrPestilloInterior(state: MechanismState): MechanismState {
  if (!state.shelfOpen) return state;
  return { ...state, gateOpen: true, gateLatched: true };
}

/** Al entrar en la Cámara, una cancela no prendida se cierra a espaldas de Álvar. */
export function debeCerrarseCancela(
  state: MechanismState, enLadoCamara: boolean, distanciaACancela: number
): boolean {
  return state.gateOpen && !state.gateLatched && enLadoCamara && distanciaACancela > 0.85;
}

export function cerrarCancela(state: MechanismState): MechanismState {
  return state.gateOpen ? { ...state, gateOpen: false, gateLatched: false } : state;
}

/** Al pisar la caja de la escalera el pestillo deja de estar prendido. */
export function soltarPestilloEnEscalera(state: MechanismState): MechanismState {
  return state.gateLatched ? { ...state, gateLatched: false } : state;
}

/** Los enlaces secretos sólo existen para el jugador mientras la boca está abierta. */
export function enlacesSecretosActivos(state: MechanismState): boolean {
  return state.armed && state.shelfOpen;
}
