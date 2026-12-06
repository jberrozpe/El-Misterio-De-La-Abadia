import type {
  CluesConfig,
  DeductionData,
  DialoguesConfig,
  DialogueOptionData,
  InspectableClueData,
  MonkDialogueData,
  NotebookEntry
} from '../types';

export interface CombineResult {
  ok: boolean;
  alreadyUnlocked?: boolean;
  deduction?: DeductionData;
  message: string;
}

export class MysteryManager {
  public readonly cluesConfig: CluesConfig;
  public readonly dialoguesConfig: DialoguesConfig;

  private discoveredIds = new Set<string>();
  private askedOptionIds = new Set<string>();
  private resolvedOptionIds = new Set<string>();
  private caseSolved = false;
  private solvedBySpeaker = '';

  constructor(cluesConfig: CluesConfig, dialoguesConfig: DialoguesConfig) {
    this.cluesConfig = cluesConfig;
    this.dialoguesConfig = dialoguesConfig;
  }

  public isDiscovered(id: string): boolean {
    return this.discoveredIds.has(id);
  }

  public isCaseSolved(): boolean {
    return this.caseSolved;
  }

  public getSolvedBySpeaker(): string {
    return this.solvedBySpeaker;
  }

  public getDiscoveredCount(): number {
    return this.discoveredIds.size;
  }

  public getInspectables(): InspectableClueData[] {
    return this.cluesConfig.inspectables;
  }

  public discoverClue(id: string): boolean {
    if (this.discoveredIds.has(id)) return false;
    this.discoveredIds.add(id);
    return true;
  }

  public markOptionAsked(optionId: string): void {
    this.askedOptionIds.add(optionId);
  }

  public isOptionAsked(optionId: string): boolean {
    return this.askedOptionIds.has(optionId);
  }

  public getDeductionProgress(): { found: number; total: number } {
    const total = this.cluesConfig.deductions.length;
    let found = 0;
    for (const ded of this.cluesConfig.deductions) {
      if (this.discoveredIds.has(ded.id)) found++;
    }
    return { found, total };
  }

  public getEntries(): NotebookEntry[] {
    const list: NotebookEntry[] = [];

    for (const item of this.cluesConfig.inspectables) {
      if (this.discoveredIds.has(item.id)) {
        list.push({
          id: item.id,
          title: item.title,
          summary: item.summary,
          detail: item.detail,
          kind: 'pista'
        });
      }
    }

    for (const test of this.cluesConfig.testimonies) {
      if (this.discoveredIds.has(test.id)) {
        list.push({
          id: test.id,
          title: test.title,
          summary: test.summary,
          kind: 'testimonio'
        });
      }
    }

    for (const ded of this.cluesConfig.deductions) {
      if (this.discoveredIds.has(ded.id)) {
        list.push({
          id: ded.id,
          title: ded.title,
          summary: ded.summary,
          kind: 'deduccion',
          isFinalProof: ded.isFinalProof
        });
      }
    }

    return list;
  }

  public combineEntries(idA: string, idB: string): CombineResult {
    if (!idA || !idB || idA === idB) {
      return {
        ok: false,
        message: 'Selecciona dos entradas distintas del cuaderno para intentar relacionarlas.'
      };
    }

    for (const ded of this.cluesConfig.deductions) {
      const matches = ded.pairs.some(
        ([a, b]) => (a === idA && b === idB) || (a === idB && b === idA)
      );
      if (!matches) continue;

      if (this.discoveredIds.has(ded.id)) {
        return {
          ok: true,
          alreadyUnlocked: true,
          deduction: ded,
          message: `Ya habías formulado esta deducción: «${ded.title}».`
        };
      }

      this.discoveredIds.add(ded.id);
      return {
        ok: true,
        alreadyUnlocked: false,
        deduction: ded,
        message: `¡Nueva deducción anotada!: «${ded.title}».`
      };
    }

    return {
      ok: false,
      message:
        'Estas dos notas no forman una contradicción o prueba directa. Prueba a combinar una pista física con un testimonio o dos pistas relacionadas.'
    };
  }

  public getMonkDialogue(monkId: string): MonkDialogueData | null {
    return this.dialoguesConfig.monks[monkId] ?? null;
  }

  public getAvailableDialogueOptions(
    monkId: string,
    slotId: string,
    globalSuspicion: number
  ): DialogueOptionData[] {
    const data = this.getMonkDialogue(monkId);
    if (!data) return [];

    return data.options.filter((opt) => {
      if (opt.allowedSlots && !opt.allowedSlots.includes(slotId)) {
        return false;
      }
      if (opt.requiresClue && !this.discoveredIds.has(opt.requiresClue)) {
        return false;
      }
      if (opt.maxSuspicion !== undefined && globalSuspicion > opt.maxSuspicion) {
        return false;
      }
      if (opt.resolvesCase && this.resolvedOptionIds.has(opt.id)) {
        return false;
      }
      if ((opt.id === 'bib_acusar' || opt.id === 'cel_acusar') && this.isFirstPartSolved()) {
        return false;
      }
      return true;
    });
  }

  public countSuspicionBlockedOptions(
    monkId: string,
    slotId: string,
    globalSuspicion: number
  ): number {
    const data = this.getMonkDialogue(monkId);
    if (!data) return 0;

    let blocked = 0;
    for (const opt of data.options) {
      if (opt.allowedSlots && !opt.allowedSlots.includes(slotId)) continue;
      if (opt.requiresClue && !this.discoveredIds.has(opt.requiresClue)) continue;
      if (opt.resolvesCase && this.resolvedOptionIds.has(opt.id)) continue;
      if ((opt.id === 'bib_acusar' || opt.id === 'cel_acusar') && this.isFirstPartSolved()) continue;
      if (opt.maxSuspicion !== undefined && globalSuspicion > opt.maxSuspicion) {
        blocked++;
      }
    }
    return blocked;
  }

  public resolveCase(speaker: string, optionId?: string): void {
    this.caseSolved = true;
    this.solvedBySpeaker = speaker;
    if (optionId) {
      this.resolvedOptionIds.add(optionId);
    }
  }

  public isFirstPartSolved(): boolean {
    return this.resolvedOptionIds.has('bib_acusar') || this.resolvedOptionIds.has('cel_acusar');
  }

  public isGrandMysterySolved(): boolean {
    return this.resolvedOptionIds.has('pri_resolver_final');
  }

  public unlockAllClues(): void {
    for (const item of this.cluesConfig.inspectables) {
      this.discoveredIds.add(item.id);
    }
    for (const test of this.cluesConfig.testimonies) {
      this.discoveredIds.add(test.id);
    }
  }

  public resetCase(): void {
    this.discoveredIds.clear();
    this.askedOptionIds.clear();
    this.resolvedOptionIds.clear();
    this.caseSolved = false;
    this.solvedBySpeaker = '';
  }

  public exportState(): {
    discoveredIds: string[];
    askedOptionIds: string[];
    resolvedOptionIds: string[];
    caseSolved: boolean;
    solvedBySpeaker: string;
  } {
    return {
      discoveredIds: Array.from(this.discoveredIds),
      askedOptionIds: Array.from(this.askedOptionIds),
      resolvedOptionIds: Array.from(this.resolvedOptionIds),
      caseSolved: this.caseSolved,
      solvedBySpeaker: this.solvedBySpeaker
    };
  }

  public importState(state: {
    discoveredIds: string[];
    askedOptionIds: string[];
    resolvedOptionIds: string[];
    caseSolved: boolean;
    solvedBySpeaker: string;
  }): void {
    this.discoveredIds = new Set(state.discoveredIds ?? []);
    this.askedOptionIds = new Set(state.askedOptionIds ?? []);
    this.resolvedOptionIds = new Set(state.resolvedOptionIds ?? []);
    this.caseSolved = Boolean(state.caseSolved);
    this.solvedBySpeaker = state.solvedBySpeaker ?? '';
  }
}
