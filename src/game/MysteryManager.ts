import type {
  CluesConfig,
  DeductionData,
  DialoguesConfig,
  DialogueOptionData,
  InspectableClueData,
  MonkDialogueData,
  NarrativeRequirements,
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

  private meetsRequirements(item: NarrativeRequirements): boolean {
    return (
      (!item.requiresClues || item.requiresClues.every((id) => this.discoveredIds.has(id))) &&
      (!item.requiresAnyResolution || item.requiresAnyResolution.some((id) => this.resolvedOptionIds.has(id)))
    );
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
          summary: ded.revisedBy && this.isDiscovered(ded.revisedBy) && ded.revision ? ded.revision : ded.summary,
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

      if (!this.discoveredIds.has(idA) || !this.discoveredIds.has(idB) || !this.meetsRequirements(ded)) {
        return { ok: false, message: ded.requirementsHint ?? 'Todavía te faltan pruebas para unir estas pistas.' };
      }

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

    return data.options.filter((opt) =>
      this.isOptionEligible(opt, slotId) &&
      (opt.maxSuspicion === undefined || globalSuspicion <= opt.maxSuspicion)
    );
  }

  private hasEvidence(deduction: DeductionData): boolean {
    return this.meetsRequirements(deduction) &&
      deduction.pairs.some(([a, b]) => this.isDiscovered(a) && this.isDiscovered(b));
  }

  private canPresent(option: DialogueOptionData): boolean {
    const proof = this.cluesConfig.deductions.find((ded) => ded.id === option.requiresClue);
    return !!proof?.isFinalProof && this.isDiscovered(proof.id) &&
      this.hasEvidence(proof) && this.meetsRequirements(option);
  }

  private isOptionEligible(opt: DialogueOptionData, slotId: string): boolean {
    return !(opt.untilClue && this.isDiscovered(opt.untilClue)) &&
      !(opt.untilIntrusion && this.isFirstPartSolved()) &&
      !(opt.untilDelivery && this.isGrandMysterySolved()) &&
      (!opt.resolvesCase || this.canPresent(opt)) && this.meetsRequirements(opt) &&
      (!opt.allowedSlots || opt.allowedSlots.includes(slotId)) &&
      (!opt.requiresClue || this.discoveredIds.has(opt.requiresClue)) &&
      !this.resolvedOptionIds.has(opt.id) &&
      !((opt.id === 'bib_acusar' || opt.id === 'cel_acusar') && this.isFirstPartSolved());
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
      if (!this.isOptionEligible(opt, slotId)) continue;
      if (opt.maxSuspicion !== undefined && globalSuspicion > opt.maxSuspicion) {
        blocked++;
      }
    }
    return blocked;
  }

  public resolveCase(speaker: string, optionId: string): boolean {
    const dialogue = Object.values(this.dialoguesConfig.monks).find((data) => data.speaker === speaker);
    const option = dialogue?.options.find((opt) => opt.id === optionId);
    if (!option?.resolvesCase || !this.canPresent(option) || this.resolvedOptionIds.has(optionId)) return false;
    this.caseSolved = true;
    this.solvedBySpeaker = speaker;
    this.resolvedOptionIds.add(optionId);
    return true;
  }

  public isFirstPartSolved(): boolean {
    return this.resolvedOptionIds.has('bib_acusar') || this.resolvedOptionIds.has('cel_acusar');
  }

  public isGrandMysterySolved(): boolean {
    return this.resolvedOptionIds.has('pri_resolver_final');
  }

  public unlockAllClues(includeTestimonies = true): void {
    for (const item of this.cluesConfig.inspectables) {
      this.discoveredIds.add(item.id);
    }
    if (!includeTestimonies) return;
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
    this.resetCase();
    const saved = new Set(state.discoveredIds);
    for (const clue of this.cluesConfig.inspectables) {
      if (saved.has(clue.id)) this.discoveredIds.add(clue.id);
    }

    // Una ficha antigua podía representar varias respuestas. Solo la pregunta identifica cuál se oyó.
    this.askedOptionIds = new Set(state.askedOptionIds);
    const dialogues = Object.values(this.dialoguesConfig.monks);
    for (const { options } of dialogues) {
      for (const option of options) {
        if (option.grantsClue && this.isOptionAsked(option.id)) this.discoveredIds.add(option.grantsClue);
      }
    }

    // Reconstruir en orden de dependencia, aunque el guardado enumere M2 antes que M1.
    const resolutions = new Set(state.resolvedOptionIds);
    let previousSize;
    do {
      previousSize = this.discoveredIds.size + this.resolvedOptionIds.size;
      for (const ded of this.cluesConfig.deductions) {
        if (saved.has(ded.id) && this.hasEvidence(ded)) this.discoveredIds.add(ded.id);
      }
      for (const { speaker, options } of dialogues) {
        for (const option of options) {
          if (resolutions.has(option.id)) this.resolveCase(speaker, option.id);
        }
      }
    } while (previousSize !== this.discoveredIds.size + this.resolvedOptionIds.size);

    // Si la antigua prueba no se sostiene, conservar su línea de investigación cuando sea posible.
    for (const ded of this.cluesConfig.deductions) {
      if (ded.revisedBy && saved.has(ded.revisedBy) && !this.isDiscovered(ded.revisedBy) && this.hasEvidence(ded)) {
        this.discoveredIds.add(ded.id);
      }
    }
  }
}
