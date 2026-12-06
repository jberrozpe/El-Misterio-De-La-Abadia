import type { FloorId } from '../types';

export type SaveSlotKey = 'auto' | 'slot1' | 'slot2' | 'slot3';

export interface MysterySaveState {
  discoveredIds: string[];
  askedOptionIds: string[];
  resolvedOptionIds: string[];
  caseSolved: boolean;
  solvedBySpeaker: string;
}

export interface GameSaveData {
  version: 1;
  savedAt: number;
  slotLabel: string;
  meta: {
    hourName: string;
    formattedTime: string;
    floorName: string;
    zoneLabel: string;
    cluesCount: number;
    deductionsFound: number;
    deductionsTotal: number;
  };
  player: {
    floor: FloorId;
    gx: number;
    gy: number;
    dir: number;
    lanternOn: boolean;
    rest: number;
  };
  world: {
    slotIndex: number;
    slotElapsed: number;
    autoAdvance: boolean;
    globalSuspicion: number;
    debugLibraryUnlocked: boolean;
  };
  mystery: MysterySaveState;
}

const STORAGE_PREFIX = 'misterio_abadia_save_v1_';

export const MANUAL_SLOTS: { key: SaveSlotKey; label: string }[] = [
  { key: 'slot1', label: 'Ranura I' },
  { key: 'slot2', label: 'Ranura II' },
  { key: 'slot3', label: 'Ranura III' }
];

export const ALL_SAVE_SLOTS: { key: SaveSlotKey; label: string }[] = [
  { key: 'auto', label: 'Autoguardado' },
  ...MANUAL_SLOTS
];

export function writeSaveSlot(key: SaveSlotKey, data: GameSaveData): boolean {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function readSaveSlot(key: SaveSlotKey): GameSaveData | null {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameSaveData;
    if (!parsed || parsed.version !== 1 || !parsed.player || !parsed.world || !parsed.mystery) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function deleteSaveSlot(key: SaveSlotKey): void {
  try {
    localStorage.removeItem(STORAGE_PREFIX + key);
  } catch {
    // ignore storage errors
  }
}

export function getLatestSave(): { key: SaveSlotKey; data: GameSaveData } | null {
  let best: { key: SaveSlotKey; data: GameSaveData } | null = null;
  for (const s of ALL_SAVE_SLOTS) {
    const d = readSaveSlot(s.key);
    if (d && (!best || d.savedAt > best.data.savedAt)) {
      best = { key: s.key, data: d };
    }
  }
  return best;
}

export function formatSaveTimestamp(ts: number): string {
  const d = new Date(ts);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm} · ${hh}:${min}`;
}
