import rules from '../../data/reglas.json';
import type { AbbeyScene } from '../game/AbbeyScene';
import type { NotebookEntry } from '../types';
import { createPlanUso } from './PlanUso';
import { createPlanFabrica } from './PlanFabrica';

const TRIAL_PLAN_ID = 'ensayo_plano_fabrica_antiguo';

type NotebookTab = 'clues' | 'deductions' | 'objectives' | 'inventory' | 'rules';

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K, className: string, text?: string
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

function entryHeading(entry: NotebookEntry): HTMLElement {
  const heading = element('span', 'notebook-entry-top');
  const [label, style] = entry.kind === 'pista' ? ['Pista física', 'tag-pista'] :
    entry.kind === 'testimonio' ? ['Testimonio', 'tag-testimonio'] :
      entry.isFinalProof ? ['Prueba concluyente', 'tag-prueba'] : ['Hipótesis', 'tag-deduccion'];
  heading.append(
    element('span', 'notebook-entry-title', entry.title),
    element('span', `entry-kind-tag ${style}`, label)
  );
  return heading;
}

export function bindNotebook(scene: AbbeyScene, requestClose: () => void) {
  const modal = document.getElementById('notebook-modal')!;
  const find = <T extends HTMLElement = HTMLElement>(id: string) => modal.querySelector<T>(`#${id}`)!;
  const tabs = [...modal.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const panels = [...modal.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
  const entryList = find('notebook-entries-list');
  const pickList = find('deduction-pick-list');
  const detail = find('notebook-entry-detail');
  const slots = [find<HTMLButtonElement>('slot-a'), find<HTMLButtonElement>('slot-b')];
  const combine = find<HTMLButtonElement>('btn-combine');
  const feedback = find('combine-feedback');
  let entries: NotebookEntry[] = [];
  let selected: string[] = [];
  let inspectedId: string | null = null;
  let returnFocus: HTMLElement | null = null;
  let trialPlanShown = false;

  const isOpen = () => !modal.classList.contains('hidden');

  const showTab = (name: NotebookTab) => {
    for (const tab of tabs) {
      const active = tab.id === `tab-${name}`;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    }
    for (const panel of panels) panel.hidden = panel.id !== `pane-${name}`;
    find<HTMLButtonElement>(`tab-${name}`).focus();
  };

  const showFeedback = (message: string, ok: boolean) => {
    feedback.textContent = message;
    feedback.className = `combine-feedback ${ok ? 'ok' : 'fail'}`;
  };

  const syncSelection = () => {
    for (const row of pickList.querySelectorAll<HTMLButtonElement>('button[data-entry]')) {
      const position = selected.indexOf(row.dataset.entry!);
      row.classList.toggle('selected', position >= 0);
      row.setAttribute('aria-pressed', String(position >= 0));
      row.querySelector('.entry-selection')!.textContent = position >= 0 ? `Seleccionada · ${position + 1}` : '';
    }
    slots.forEach((slot, index) => {
      const entry = entries.find(({ id }) => id === selected[index]);
      slot.textContent = entry ? `${index + 1}. ${entry.title} ×` : `Entrada ${index + 1} vacía`;
      slot.disabled = !entry;
      slot.setAttribute('aria-label', entry ? `Retirar ${entry.title}` : slot.textContent);
    });
    combine.disabled = selected.length !== 2;
  };

  const select = (id: string, toggle = true) => {
    if (selected.includes(id)) {
      if (toggle) selected = selected.filter((item) => item !== id);
    } else if (selected.length >= 2) {
      showFeedback('La mesa está llena. Retira una entrada para colocar otra.', false);
      return;
    } else {
      selected.push(id);
    }
    feedback.classList.add('hidden');
    syncSelection();
  };

  const rowFor = (id: string) => [...pickList.querySelectorAll<HTMLButtonElement>('button[data-entry]')]
    .find((button) => button.dataset.entry === id);

  const showDetail = (id: string | null) => {
    inspectedId = id;
    for (const button of entryList.querySelectorAll('button[data-entry]')) {
      button.setAttribute('aria-expanded', String((button as HTMLButtonElement).dataset.entry === id));
    }
    if (id === TRIAL_PLAN_ID) {
      // Documento de prueba de A.6.7: no es una pista, no se combina ni se guarda.
      detail.hidden = false;
      detail.replaceChildren();
      const heading = element('span', 'notebook-entry-top');
      heading.append(
        element('span', 'notebook-entry-title', 'Plano de fábrica antiguo'),
        element('span', 'entry-kind-tag tag-deduccion', 'Ensayo A.6.7')
      );
      detail.append(
        heading,
        element('p', 'notebook-entry-summary',
          'Documento de prueba. Mismo contorno de 18 × 18, misma escalera mayor al este y mismo muro sur que el plano de uso; añade el tramo que baja desde el extremo sur de la segunda altura hasta una estancia abovedada en el nivel −1.'),
        element('p', 'notebook-entry-summary',
          'Sólo se expone con el estado de ensayo armado o desde F1. Mirarlo no abre el acceso ni cambia estado. Su procedencia y forma de obtención siguen abiertas para D.')
      );
      const planHost = element('div', 'notebook-plan-host');
      planHost.append(createPlanFabrica());
      detail.append(planHost);
      detail.scrollIntoView({ block: 'nearest' });
      return;
    }
    const entry = entries.find((item) => item.id === id);
    detail.replaceChildren();
    detail.hidden = !entry;
    if (!entry) return;
    const prepare = element('button', 'ui-btn', 'Llevar a la mesa');
    prepare.type = 'button';
    prepare.addEventListener('click', () => {
      showTab('deductions');
      select(entry.id, false);
      rowFor(entry.id)?.focus();
    });
    detail.append(entryHeading(entry), element('p', 'notebook-entry-summary', entry.detail ?? entry.summary));
    if (entry.id === 'mapa_biblioteca') {
      const planHost = element('div', 'notebook-plan-host');
      planHost.append(createPlanUso());
      detail.append(planHost);
    }
    detail.append(prepare);
    detail.scrollIntoView({ block: 'nearest' });
  };

  const renderEntries = () => {
    entryList.replaceChildren();
    pickList.replaceChildren();
    if (entries.length === 0) {
      entryList.append(element('p', 'empty-notebook', 'Examina objetos con E o habla con los monjes de día para tomar notas.'));
      pickList.append(element('p', 'empty-notebook', 'Todavía no hay entradas para combinar.'));
    } else {
      const sections = [
        { title: 'Pistas y testimonios', items: entries.filter((entry) => entry.kind !== 'deduccion') },
        { title: 'Deducciones anotadas', items: entries.filter((entry) => entry.kind === 'deduccion') }
      ];
      for (const { title, items } of sections) {
        if (items.length) entryList.append(element('h3', 'notebook-section-title', title));
        for (const entry of items) {
          const note = element('button', 'notebook-entry notebook-row selectable');
          note.type = 'button';
          note.dataset.entry = entry.id;
          note.setAttribute('aria-controls', detail.id);
          note.append(entryHeading(entry));
          note.addEventListener('click', () => showDetail(inspectedId === entry.id ? null : entry.id));
          entryList.append(note);

          const pick = element('button', 'notebook-entry notebook-row selectable');
          pick.type = 'button';
          pick.dataset.entry = entry.id;
          pick.append(entryHeading(entry), element('span', 'notebook-entry-summary', entry.summary),
            element('span', 'entry-selection'));
          pick.addEventListener('click', () => select(entry.id));
          pickList.append(pick);
        }
      }
    }
    if (scene.isTrialPlanVisible() || trialPlanShown) {
      entryList.append(element('h3', 'notebook-section-title', 'Documento de ensayo · A.6.7'));
      const note = element('button', 'notebook-entry notebook-row selectable');
      note.type = 'button';
      note.dataset.entry = TRIAL_PLAN_ID;
      note.setAttribute('aria-controls', detail.id);
      note.setAttribute('aria-expanded', String(inspectedId === TRIAL_PLAN_ID));
      const top = element('span', 'notebook-entry-top');
      top.append(
        element('span', 'notebook-entry-title', 'Plano de fábrica antiguo'),
        element('span', 'entry-kind-tag tag-deduccion', 'Documento de prueba')
      );
      note.append(top, element('span', 'notebook-entry-summary',
        'El tramo omitido bajo el muro sur. Sólo visible en ensayo; no abre nada.'));
      note.addEventListener('click', () => showDetail(inspectedId === TRIAL_PLAN_ID ? null : TRIAL_PLAN_ID));
      entryList.append(note);
    }
  };

  const renderInventory = () => {
    const { keys, objects } = scene.getInventory();
    const keyList = find('notebook-key-list');
    const objectList = find('notebook-object-list');
    const card = (name: string, description: string) => {
      const item = element('div', 'notebook-entry');
      item.append(element('h4', 'notebook-entry-title', name), element('p', 'notebook-entry-summary', description));
      return item;
    };
    keyList.replaceChildren(...(keys.length ? keys.map((key) => card(key.name,
      key.accesses.length ? key.accesses.join(' · ') : 'Acceso aún sin identificar.')) :
      [element('p', 'empty-notebook', 'Todavía no tienes llaves.')]));
    objectList.replaceChildren(...(objects.length ? objects.map((item) => card(item.name, item.detail)) :
      [element('p', 'empty-notebook', 'Todavía no has anotado documentos relevantes.')]));
  };

  const renderRules = () => {
    const list = find('monastery-rules-list');
    list.setAttribute('aria-label', rules.title);
    const card = (title: string, description: string) => {
      const item = element('div', 'notebook-entry');
      item.append(element('h4', 'notebook-entry-title', title), element('p', 'notebook-entry-summary', description));
      return item;
    };
    list.replaceChildren(
      element('h3', 'notebook-section-title', 'Estatutos de la abadía'),
      ...rules.articles.map((rule) => card(rule.title, rule.summary)),
      element('h3', 'notebook-section-title', 'Turnos de descanso nocturno'),
      ...scene.getRestSchedule().map((shift) => card(`${shift.name} · ${shift.window}`, shift.place))
    );
  };

  const render = () => {
    entries = scene.mystery.getEntries();
    selected = selected.filter((id) => entries.some((entry) => entry.id === id));
    const journal = scene.getInvestigationJournal();
    find('notebook-case-title').textContent = journal.title;
    find('notebook-case-status').textContent = scene.mystery.isGrandMysterySolved() ? 'Resuelto ✓' : 'En curso';
    find('notebook-case-goal').textContent = journal.objective?.title ?? '';
    find('notebook-guidance').textContent = journal.objective?.guidance ?? '';
    const historyList = find('notebook-history-list');
    historyList.replaceChildren(...journal.history.map((item) => element('li', '', item)));
    find('notebook-history-empty').hidden = journal.history.length > 0;
    renderEntries();
    showDetail(inspectedId);
    syncSelection();
    renderInventory();
    renderRules();
  };

  combine.addEventListener('click', () => {
    if (selected.length !== 2) return;
    const result = scene.combineClues(selected[0], selected[1]);
    if (result.ok) {
      selected = [];
      render();
    }
    showFeedback(result.message, result.ok);
    feedback.focus();
  });

  slots.forEach((slot, index) => slot.addEventListener('click', () => {
    const id = selected[index];
    if (!id) return;
    select(id);
    rowFor(id)?.focus();
  }));
  for (const tab of tabs) {
    tab.addEventListener('click', () => showTab(tab.id.slice(4) as NotebookTab));
  }
  find('btn-close-notebook').addEventListener('click', requestClose);

  modal.addEventListener('keydown', (event) => {
    const target = event.target as HTMLElement;
    if (event.key === 'Tab') {
      const focusable = [...modal.querySelectorAll<HTMLElement>('button:not(:disabled), [tabindex="0"]')]
        .filter((node) => node.tabIndex >= 0 && node.getClientRects().length > 0);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if ((event.shiftKey && target === first) || (!event.shiftKey && target === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
      event.stopPropagation();
      return;
    }
    if (target.getAttribute('role') === 'tab') {
      const index = tabs.indexOf(target as HTMLButtonElement);
      const count = tabs.length;
      const next = event.key === 'ArrowLeft' ? (index - 1 + count) % count :
        event.key === 'ArrowRight' ? (index + 1) % count :
          event.key === 'Home' ? 0 : event.key === 'End' ? count - 1 : -1;
      if (next >= 0) {
        event.preventDefault();
        showTab(tabs[next].id.slice(4) as NotebookTab);
      } else if (event.key === 'ArrowDown') {
        const panel = panels.find((item) => !item.hidden);
        const first = panel?.matches('[tabindex="0"]') ? panel :
          panel?.querySelector<HTMLElement>('.notebook-row, [tabindex="0"]');
        if (first) {
          event.preventDefault();
          first.focus();
        }
      }
    } else if (target.classList.contains('notebook-row')) {
      const rows = [...target.parentElement!.querySelectorAll<HTMLButtonElement>('button.notebook-row')];
      const index = rows.indexOf(target as HTMLButtonElement);
      const next = event.key === 'ArrowDown' ? Math.min(rows.length - 1, index + 1) :
        event.key === 'ArrowUp' ? index - 1 : event.key === 'Home' ? 0 :
          event.key === 'End' ? rows.length - 1 : null;
      if (next !== null) {
        event.preventDefault();
        (next < 0 ? tabs.find((tab) => tab.tabIndex === 0) : rows[next])?.focus();
      }
    }
  });

  return {
    isOpen,
    render,
    open(tab: NotebookTab, options?: { trialPlan?: boolean }) {
      returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      trialPlanShown = options?.trialPlan === true;
      modal.classList.remove('hidden');
      feedback.classList.add('hidden');
      render();
      showTab(tab);
    },
    close(restoreFocus = true) {
      modal.classList.add('hidden');
      trialPlanShown = false;
      if (restoreFocus) {
        if (returnFocus && returnFocus !== document.body && returnFocus.getClientRects().length > 0) returnFocus.focus();
        else document.getElementById('btn-open-notebook')?.focus();
      }
      returnFocus = null;
    },
    reset() {
      selected = [];
      inspectedId = null;
      feedback.classList.add('hidden');
    }
  };
}
