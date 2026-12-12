import type { MysteryManager } from './MysteryManager';

type Phase = 'intruso' | 'folio' | 'closed';

interface EvidenceRequirements {
  all?: string[];
  any?: string[];
}

interface Objective extends EvidenceRequirements {
  id: string;
  title: string;
  guidance: string;
  phase: Phase;
}

export interface JournalConfig {
  titles: Record<Phase, string>;
  steps: Objective[];
  history: (EvidenceRequirements & { id: string; title: string; afterIntrusion?: boolean; closed?: boolean })[];
}

function meetsEvidence(mystery: MysteryManager, requirements: EvidenceRequirements): boolean {
  return (!requirements.all || requirements.all.every((id) => mystery.isDiscovered(id))) &&
    (!requirements.any || requirements.any.some((id) => mystery.isDiscovered(id)));
}

export function getJournalObjective(config: JournalConfig, mystery: MysteryManager): Objective | undefined {
  const phase: Phase = mystery.isGrandMysterySolved() ? 'closed' :
    mystery.isFirstPartSolved() ? 'folio' : 'intruso';
  return config.steps.find((step) => step.phase === phase && meetsEvidence(mystery, step));
}

export function getJournalHistory(config: JournalConfig, mystery: MysteryManager): string[] {
  return config.history.filter((item) =>
    (!item.closed || mystery.isGrandMysterySolved()) &&
    (!item.afterIntrusion || mystery.isFirstPartSolved()) &&
    meetsEvidence(mystery, item)
  ).map((item) => item.title);
}
