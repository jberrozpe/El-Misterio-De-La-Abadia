import type { ActiveDialogueView, AbbeyScene, HudSnapshot } from '../game/AbbeyScene';
import { ALL_MUSIC_TRACKS, ALL_SOUND_EVENTS, type MusicTrackId } from '../game/AudioManager';
import rulesRaw from '../../data/reglas.json';
import type { InspectableClueData, MonasteryRulesConfig } from '../types';
import { renderLiturgicalHourIcon, renderMonkPortrait } from './PortraitRenderer';
import {
  ALL_SAVE_SLOTS,
  MANUAL_SLOTS,
  deleteSaveSlot,
  formatSaveTimestamp,
  getLatestSave,
  readSaveSlot,
  type SaveSlotKey
} from '../game/SaveManager';

export function bindHudAndDebugPanel(scene: AbbeyScene): void {
  const hourNameEl = document.getElementById('hud-hour-name');
  const hourIconCanvas = document.getElementById('hud-hour-icon') as HTMLCanvasElement | null;
  const hourTimeEl = document.getElementById('hud-hour-time');
  const hourDescEl = document.getElementById('hud-hour-desc');
  const progressBarEl = document.getElementById('hud-progress-bar');
  const clockStateEl = document.getElementById('hud-clock-state');
  const zoneBannerEl = document.getElementById('zone-banner');

  const suspicionValueEl = document.getElementById('hud-suspicion-value');
  const suspicionBarEl = document.getElementById('hud-suspicion-bar');
  const pillAccessEl = document.getElementById('pill-access');
  const pillLightEl = document.getElementById('pill-light');
  const pillRestEl = document.getElementById('pill-rest');
  const objectiveTextEl = document.getElementById('hud-objective-text');
  const alertToastEl = document.getElementById('alert-toast');
  const saveStatusEl = document.getElementById('save-status');

  const btnNextHour = document.getElementById('btn-next-hour');
  const btnToggleClock = document.getElementById('btn-toggle-clock');
  const btnToggleLantern = document.getElementById('btn-toggle-lantern');
  const btnOpenNotebook = document.getElementById('btn-open-notebook');
  const btnOpenPause = document.getElementById('btn-open-pause');
  const notebookCountEl = document.getElementById('notebook-count');

  // Pantalla de título, menú de pausa y guardar/cargar
  const titleScreen = document.getElementById('title-screen');
  const btnTitleContinue = document.getElementById('btn-title-continue');
  const titleContinueMeta = document.getElementById('title-continue-meta');
  const btnTitleNew = document.getElementById('btn-title-new');
  const btnTitleLoad = document.getElementById('btn-title-load');
  const btnTitleAudio = document.getElementById('btn-title-audio');

  const pauseModal = document.getElementById('pause-modal');
  const btnPauseResume = document.getElementById('btn-pause-resume');
  const btnPauseResumeX = document.getElementById('btn-pause-resume-x');
  const btnPauseSave = document.getElementById('btn-pause-save');
  const btnPauseLoad = document.getElementById('btn-pause-load');
  const btnPauseTitle = document.getElementById('btn-pause-title');

  const saveLoadModal = document.getElementById('save-load-modal');
  const saveLoadKicker = document.getElementById('saveload-kicker');
  const saveLoadTitle = document.getElementById('saveload-title');
  const saveLoadFeedback = document.getElementById('saveload-feedback');
  const saveLoadSlotsList = document.getElementById('saveload-slots-list');
  const btnCloseSaveLoad = document.getElementById('btn-close-saveload');

  const interactPromptBtn = document.getElementById('interact-prompt');
  const interactLabelEl = document.getElementById('interact-label');

  // Modales de pista, diálogo y cuaderno
  const clueModal = document.getElementById('clue-modal');
  const clueModalKicker = document.getElementById('clue-modal-kicker');
  const clueModalTitle = document.getElementById('clue-modal-title');
  const clueModalDetail = document.getElementById('clue-modal-detail');
  const btnCloseClue = document.getElementById('btn-close-clue');
  const btnClueOk = document.getElementById('btn-clue-ok');
  const btnClueOpenNotebook = document.getElementById('btn-clue-open-notebook');

  const dialogueModal = document.getElementById('dialogue-modal');
  const dialoguePortraitCanvas = document.getElementById('dialogue-portrait') as HTMLCanvasElement | null;
  const dialogueKicker = document.getElementById('dialogue-kicker');
  const dialogueSpeaker = document.getElementById('dialogue-speaker');
  const dialogueText = document.getElementById('dialogue-text');
  const dialogueNote = document.getElementById('dialogue-note');
  const dialogueOptionsEl = document.getElementById('dialogue-options');
  const btnCloseDialogue = document.getElementById('btn-close-dialogue');

  const notebookModal = document.getElementById('notebook-modal');
  const notebookCaseTitle = document.getElementById('notebook-case-title');
  const notebookCaseGoal = document.getElementById('notebook-case-goal');
  const notebookCaseStatus = document.getElementById('notebook-case-status');
  const btnCloseNotebook = document.getElementById('btn-close-notebook');
  const tabClues = document.getElementById('tab-clues');
  const tabDeductions = document.getElementById('tab-deductions');
  const tabRules = document.getElementById('tab-rules');
  const paneClues = document.getElementById('pane-clues');
  const paneDeductions = document.getElementById('pane-deductions');
  const paneRules = document.getElementById('pane-rules');
  const entriesListEl = document.getElementById('notebook-entries-list');
  const pickListEl = document.getElementById('deduction-pick-list');
  const rulesListEl = document.getElementById('monastery-rules-list');
  const slotAEl = document.getElementById('slot-a');
  const slotBEl = document.getElementById('slot-b');
  const deductionProgressEl = document.getElementById('deduction-progress');
  const btnCombine = document.getElementById('btn-combine');
  const combineFeedbackEl = document.getElementById('combine-feedback');

  // Panel de pruebas
  const btnToggleDebug = document.getElementById('btn-toggle-debug');
  const debugPanel = document.getElementById('debug-panel');
  const debugHoursGrid = document.getElementById('debug-hours-grid');

  const chkVision = document.getElementById('chk-vision') as HTMLInputElement | null;
  const chkCollisions = document.getElementById('chk-collisions') as HTMLInputElement | null;
  const chkLabels = document.getElementById('chk-labels') as HTMLInputElement | null;

  const btnMuteAudio = document.getElementById('btn-mute-audio');
  const rngVolume = document.getElementById('rng-volume') as HTMLInputElement | null;
  const lblVolume = document.getElementById('lbl-volume');
  const debugSoundsGrid = document.getElementById('debug-sounds-grid');

  const btnResetPos = document.getElementById('btn-reset-pos');
  const btnResetSuspicion = document.getElementById('btn-reset-suspicion');
  const btnMasterKey = document.getElementById('btn-master-key');
  const btnUnlockClues = document.getElementById('btn-unlock-clues');
  const btnResetCase = document.getElementById('btn-reset-case');

  const btnPaceSlow = document.getElementById('btn-pace-slow');
  const btnPaceFast = document.getElementById('btn-pace-fast');

  const btnFloor0 = document.getElementById('btn-floor-0');
  const btnFloor1 = document.getElementById('btn-floor-1');

  const btnTpCelda = document.getElementById('btn-tp-celda');
  const btnTpDormitorio = document.getElementById('btn-tp-dormitorio');
  const btnTpComedor = document.getElementById('btn-tp-comedor');
  const btnTpCocina = document.getElementById('btn-tp-cocina');
  const btnTpClaustro = document.getElementById('btn-tp-claustro');
  const btnTpScriptorium = document.getElementById('btn-tp-scriptorium');
  const btnTpIglesia = document.getElementById('btn-tp-iglesia');
  const btnTpBotica = document.getElementById('btn-tp-botica');
  const btnTpBiblioteca = document.getElementById('btn-tp-biblioteca');
  const btnTpJardin = document.getElementById('btn-tp-jardin');
  const btnTpHuerto = document.getElementById('btn-tp-huerto');
  const btnTpCaballerizas = document.getElementById('btn-tp-caballerizas');
  const btnTpAlmacenes = document.getElementById('btn-tp-almacenes');
  const btnTpHospederia = document.getElementById('btn-tp-hospederia');
  const btnTpCementerio = document.getElementById('btn-tp-cementerio');
  const btnTpCalabozo = document.getElementById('btn-tp-calabozo');
  const chkUnlockLibrary = document.getElementById('chk-unlock-library') as HTMLInputElement | null;

  // Estado UI del cuaderno, pantalla de título y pausa
  let notebookOpen = false;
  let titleOpen = true;
  let pauseOpen = false;
  let saveLoadMode: 'save' | 'load' | null = null;
  let saveLoadReturnTo: 'title' | 'pause' = 'pause';
  let selectedIds: string[] = [];

  if (notebookCaseTitle) notebookCaseTitle.textContent = scene.mystery.cluesConfig.caseTitle;
  if (notebookCaseGoal) notebookCaseGoal.textContent = scene.mystery.cluesConfig.caseGoal;

  const refreshTitleScreen = () => {
    const latest = getLatestSave();
    if (btnTitleContinue) {
      if (latest) {
        btnTitleContinue.classList.remove('hidden');
        if (titleContinueMeta) {
          const m = latest.data.meta;
          titleContinueMeta.textContent = `${m.hourName} (${m.formattedTime}) · ${m.zoneLabel} · ${m.cluesCount} pistas · ${formatSaveTimestamp(latest.data.savedAt)}`;
        }
        btnTitleNew?.classList.remove('ui-btn-primary');
      } else {
        btnTitleContinue.classList.add('hidden');
        btnTitleNew?.classList.add('ui-btn-primary');
      }
    }
    if (btnTitleAudio) {
      btnTitleAudio.textContent = scene.audio.isMuted()
        ? '🔇 Sonido: Silenciado'
        : '🔊 Sonido: Activo';
    }
  };

  const openTitleScreen = () => {
    closeAllModals();
    titleOpen = true;
    refreshTitleScreen();
    titleScreen?.classList.remove('hidden');
    scene.setModalOpen(true);
    syncContextualMusic();
  };

  const enterGameplayFromTitle = () => {
    selectedIds = [];
    titleOpen = false;
    titleScreen?.classList.add('hidden');
    saveLoadModal?.classList.add('hidden');
    saveLoadMode = null;
    pauseOpen = false;
    pauseModal?.classList.add('hidden');
    scene.setModalOpen(false);
    syncContextualMusic();
  };

  const openPauseMenu = () => {
    if (titleOpen || scene.isEscortInProgress()) return;
    clueModal?.classList.add('hidden');
    if (dialogueModal && !dialogueModal.classList.contains('hidden')) {
      dialogueModal.classList.add('hidden');
      scene.closeDialogue();
    }
    if (scene.isEscortInProgress()) return;
    if (notebookOpen) {
      notebookOpen = false;
      notebookModal?.classList.add('hidden');
    }
    saveLoadModal?.classList.add('hidden');
    saveLoadMode = null;
    pauseOpen = true;
    pauseModal?.classList.remove('hidden');
    scene.setModalOpen(true);
    syncContextualMusic();
  };

  const closePauseMenu = () => {
    pauseOpen = false;
    pauseModal?.classList.add('hidden');
    saveLoadModal?.classList.add('hidden');
    saveLoadMode = null;
    if (!titleOpen) {
      scene.setModalOpen(false);
    }
    syncContextualMusic();
  };

  const renderSaveLoadSlots = () => {
    if (!saveLoadSlotsList || !saveLoadMode) return;
    saveLoadSlotsList.innerHTML = '';
    const slots = saveLoadMode === 'save' ? MANUAL_SLOTS : ALL_SAVE_SLOTS;

    for (const s of slots) {
      const saved = readSaveSlot(s.key);
      const card = document.createElement('div');
      card.className = `save-slot-card${saved ? '' : ' empty'}`;

      const info = document.createElement('div');
      info.className = 'save-slot-info';
      const title = document.createElement('div');
      title.className = 'save-slot-title';
      title.textContent = s.label;
      info.appendChild(title);

      if (saved) {
        const meta = document.createElement('div');
        meta.className = 'save-slot-meta';
        meta.textContent = `${saved.meta.hourName} (${saved.meta.formattedTime}) · ${saved.meta.zoneLabel}`;
        info.appendChild(meta);

        const sub = document.createElement('div');
        sub.className = 'save-slot-sub';
        sub.textContent = `${saved.meta.cluesCount} pistas · ${saved.meta.deductionsFound}/${saved.meta.deductionsTotal} deducciones · ${formatSaveTimestamp(saved.savedAt)}`;
        info.appendChild(sub);
      } else {
        const sub = document.createElement('div');
        sub.className = 'save-slot-sub';
        sub.textContent = 'Ranura vacía';
        info.appendChild(sub);
      }

      const actions = document.createElement('div');
      actions.className = 'save-slot-actions';

      if (saveLoadMode === 'save') {
        const btnSave = document.createElement('button');
        btnSave.type = 'button';
        btnSave.className = 'ui-btn ui-btn-primary';
        btnSave.textContent = saved ? 'Sobrescribir' : 'Guardar aquí';
        btnSave.addEventListener('click', () => {
          const ok = scene.saveToSlot(s.key, true);
          if (saveLoadFeedback) {
            saveLoadFeedback.textContent = ok
              ? `Partida guardada correctamente en ${s.label}.`
              : 'No se pudo guardar en el almacenamiento del navegador.';
            saveLoadFeedback.className = `dialogue-note${ok ? '' : ' danger'}`;
          }
          renderSaveLoadSlots();
          refreshTitleScreen();
        });
        actions.appendChild(btnSave);
      } else {
        const btnLoad = document.createElement('button');
        btnLoad.type = 'button';
        btnLoad.className = 'ui-btn ui-btn-primary';
        btnLoad.textContent = 'Cargar';
        btnLoad.disabled = !saved;
        btnLoad.addEventListener('click', () => {
          if (scene.loadFromSlot(s.key)) {
            enterGameplayFromTitle();
          } else if (saveLoadFeedback) {
            saveLoadFeedback.textContent = 'No se pudo leer la partida. Elige otra ranura.';
            saveLoadFeedback.className = 'dialogue-note danger';
          }
        });
        actions.appendChild(btnLoad);

        if (saved) {
          const btnDel = document.createElement('button');
          btnDel.type = 'button';
          btnDel.className = 'ui-btn save-slot-delete';
          btnDel.textContent = 'Borrar';
          btnDel.addEventListener('click', () => {
            deleteSaveSlot(s.key as SaveSlotKey);
            renderSaveLoadSlots();
            refreshTitleScreen();
          });
          actions.appendChild(btnDel);
        }
      }

      card.appendChild(info);
      card.appendChild(actions);
      saveLoadSlotsList.appendChild(card);
    }
  };

  const openSaveLoadModal = (mode: 'save' | 'load', returnTo: 'title' | 'pause') => {
    saveLoadMode = mode;
    saveLoadReturnTo = returnTo;
    if (saveLoadKicker) {
      saveLoadKicker.textContent = mode === 'save' ? 'GUARDAR PROGRESO' : 'CARGAR PARTIDA';
    }
    if (saveLoadTitle) {
      saveLoadTitle.textContent = mode === 'save' ? 'Elige una ranura de guardado' : 'Elige una partida guardada';
    }
    if (saveLoadFeedback) saveLoadFeedback.className = 'dialogue-note hidden';
    pauseModal?.classList.add('hidden');
    titleScreen?.classList.add('hidden');
    renderSaveLoadSlots();
    saveLoadModal?.classList.remove('hidden');
    scene.setModalOpen(true);
  };

  const closeSaveLoadModal = () => {
    saveLoadModal?.classList.add('hidden');
    saveLoadMode = null;
    if (saveLoadReturnTo === 'title') {
      titleOpen = true;
      refreshTitleScreen();
      titleScreen?.classList.remove('hidden');
    } else {
      pauseOpen = true;
      pauseModal?.classList.remove('hidden');
    }
  };

  const closeAllModals = () => {
    clueModal?.classList.add('hidden');
    if (dialogueModal && !dialogueModal.classList.contains('hidden')) {
      dialogueModal.classList.add('hidden');
      scene.closeDialogue();
    }
    if (notebookOpen) {
      notebookOpen = false;
      notebookModal?.classList.add('hidden');
    }
    if (saveLoadMode) {
      saveLoadMode = null;
      saveLoadModal?.classList.add('hidden');
    }
    if (pauseOpen) {
      pauseOpen = false;
      pauseModal?.classList.add('hidden');
    }
    if (!titleOpen) {
      scene.setModalOpen(false);
    }
  };

  // Enlaces de Pantalla de Título y Menú de Pausa
  btnTitleContinue?.addEventListener('click', () => {
    const latest = getLatestSave();
    if (latest && scene.loadFromSlot(latest.key)) {
      enterGameplayFromTitle();
    } else {
      scene.startNewGame();
      enterGameplayFromTitle();
    }
  });
  btnTitleNew?.addEventListener('click', () => {
    scene.startNewGame();
    enterGameplayFromTitle();
  });
  btnTitleLoad?.addEventListener('click', () => {
    openSaveLoadModal('load', 'title');
  });
  btnTitleAudio?.addEventListener('click', () => {
    scene.audio.setMuted(!scene.audio.isMuted());
    refreshTitleScreen();
    syncAudioControls();
  });

  btnOpenPause?.addEventListener('click', (e) => {
    e.stopPropagation();
    openPauseMenu();
  });
  btnPauseResume?.addEventListener('click', closePauseMenu);
  btnPauseResumeX?.addEventListener('click', closePauseMenu);
  btnPauseSave?.addEventListener('click', () => openSaveLoadModal('save', 'pause'));
  btnPauseLoad?.addEventListener('click', () => openSaveLoadModal('load', 'pause'));
  btnPauseTitle?.addEventListener('click', () => {
    scene.saveToSlot('auto', false);
    openTitleScreen();
  });
  btnCloseSaveLoad?.addEventListener('click', closeSaveLoadModal);

  // Arrancamos mostrando la Pantalla de Título sobre la abadía
  let currentGameplayTrack: MusicTrackId = 'musica_laudes';
  const syncContextualMusic = () => {
    if (titleOpen || pauseOpen || saveLoadMode !== null) {
      scene.audio.playMusic('musica_titulo');
    } else {
      const fade = currentGameplayTrack === 'musica_escolta' ? 0.35 : 1.1;
      scene.audio.playMusic(currentGameplayTrack, fade);
    }
  };

  // Desbloquea la música al primer gesto del usuario (requisito del navegador)
  const unlockOnce = () => {
    scene.audio.unlockAudio();
    syncContextualMusic();
  };
  window.addEventListener('pointerdown', unlockOnce, { once: true });
  window.addEventListener('keydown', unlockOnce, { once: true });

  refreshTitleScreen();
  scene.setModalOpen(true);
  syncContextualMusic();

  const renderNotebook = () => {
    const entries = scene.mystery.getEntries();
    if (notebookCaseStatus) {
      const grandSolved = scene.mystery.isGrandMysterySolved();
      const firstPartSolved = scene.mystery.isFirstPartSolved();
      if (grandSolved) {
        notebookCaseStatus.textContent = 'Resuelto ✓';
        notebookCaseStatus.classList.toggle('paused', false);
      } else if (firstPartSolved) {
        notebookCaseStatus.textContent = 'Fase 2 / 2';
        notebookCaseStatus.classList.toggle('paused', true);
      } else {
        notebookCaseStatus.textContent = 'En curso';
        notebookCaseStatus.classList.toggle('paused', true);
      }
    }

    if (deductionProgressEl) {
      const prog = scene.mystery.getDeductionProgress();
      deductionProgressEl.textContent = `${prog.found}/${prog.total} deducciones`;
    }

    if (entriesListEl) {
      entriesListEl.innerHTML = '';
      if (entries.length === 0) {
        entriesListEl.innerHTML =
          '<div class="empty-notebook">Todavía no has anotado pistas. Examina objetos brillantes (E) o habla con los monjes de día.</div>';
      } else {
        const deductionEntries = entries.filter((e) => e.kind === 'deduccion');
        const evidenceEntries = entries.filter((e) => e.kind !== 'deduccion');

        const appendSection = (title: string, sectionEntries: typeof entries) => {
          if (sectionEntries.length === 0) return;
          const heading = document.createElement('div');
          heading.className = 'notebook-section-title';
          heading.textContent = title;
          entriesListEl.appendChild(heading);

          for (const entry of sectionEntries) {
            const card = document.createElement('div');
            card.className = 'notebook-entry';
            const tagClass =
              entry.kind === 'pista'
                ? 'tag-pista'
                : entry.kind === 'testimonio'
                  ? 'tag-testimonio'
                  : 'tag-deduccion';
            const kindLabel =
              entry.kind === 'pista'
                ? 'Pista'
                : entry.kind === 'testimonio'
                  ? 'Testimonio'
                  : 'Deducción';
            card.innerHTML = `
              <div class="notebook-entry-top">
                <span class="notebook-entry-title">${entry.title}</span>
                <span class="entry-kind-tag ${tagClass}">${kindLabel}</span>
              </div>
              <div class="notebook-entry-summary">${entry.summary}</div>
            `;
            entriesListEl.appendChild(card);
          }
        };

        appendSection('Deducciones confirmadas', deductionEntries);
        appendSection('Pistas y Testimonios', evidenceEntries);
      }
    }

    // Actualiza slots seleccionados
    selectedIds = selectedIds.filter((id) => entries.some((e) => e.id === id));
    const entryA = entries.find((e) => e.id === selectedIds[0]);
    const entryB = entries.find((e) => e.id === selectedIds[1]);
    if (slotAEl) slotAEl.textContent = entryA ? entryA.title : '1. Selecciona una entrada';
    if (slotBEl) slotBEl.textContent = entryB ? entryB.title : '2. Selecciona otra entrada';

    if (pickListEl) {
      pickListEl.innerHTML = '';
      if (entries.length < 2) {
        pickListEl.innerHTML =
          '<div class="empty-notebook">Necesitas al menos 2 pistas o testimonios para formular una deducción.</div>';
      } else {
        for (const entry of entries) {
          const card = document.createElement('div');
          const isSel = selectedIds.includes(entry.id);
          card.className = `notebook-entry selectable${isSel ? ' selected' : ''}`;
          const tagClass =
            entry.kind === 'pista'
              ? 'tag-pista'
              : entry.kind === 'testimonio'
                ? 'tag-testimonio'
                : 'tag-deduccion';
          const kindLabel =
            entry.kind === 'pista'
              ? 'Pista'
              : entry.kind === 'testimonio'
                ? 'Testimonio'
                : 'Deducción';
          card.innerHTML = `
            <div class="notebook-entry-top">
              <span class="notebook-entry-title">${entry.title}</span>
              <span class="entry-kind-tag ${tagClass}">${kindLabel}</span>
            </div>
            <div class="notebook-entry-summary">${entry.summary}</div>
          `;
          card.addEventListener('click', () => {
            if (selectedIds.includes(entry.id)) {
              selectedIds = selectedIds.filter((id) => id !== entry.id);
            } else if (selectedIds.length < 2) {
              selectedIds.push(entry.id);
            } else {
              selectedIds = [selectedIds[1], entry.id];
            }
            renderNotebook();
          });
          pickListEl.appendChild(card);
        }
      }
    }
  };

  const rulesConfig = rulesRaw as MonasteryRulesConfig;
  const renderMonasteryRules = () => {
    if (!rulesListEl) return;
    rulesListEl.innerHTML = '';

    const subtitleEl = document.createElement('div');
    subtitleEl.className = 'rules-subtitle';
    subtitleEl.textContent = rulesConfig.subtitle;
    rulesListEl.appendChild(subtitleEl);

    const artHeading = document.createElement('div');
    artHeading.className = 'notebook-section-title';
    artHeading.textContent = 'Estatutos de la Abadía';
    rulesListEl.appendChild(artHeading);

    for (const art of rulesConfig.articles) {
      const card = document.createElement('div');
      card.className = 'notebook-entry';
      card.innerHTML = `
        <div class="notebook-entry-top">
          <span class="notebook-entry-title">${art.title}</span>
          <span class="entry-kind-tag tag-regla">Regla</span>
        </div>
        <div class="notebook-entry-summary">${art.summary}</div>
      `;
      rulesListEl.appendChild(card);
    }

    const shiftHeading = document.createElement('div');
    shiftHeading.className = 'notebook-section-title';
    shiftHeading.textContent = 'Turnos de descanso nocturno';
    rulesListEl.appendChild(shiftHeading);

    for (const shift of rulesConfig.shifts) {
      const card = document.createElement('div');
      card.className = 'notebook-entry';
      card.innerHTML = `
        <div class="notebook-entry-top">
          <span class="notebook-entry-title">${shift.monkName} · ${shift.roomLabel}</span>
          <span class="entry-kind-tag tag-turno">${shift.windowLabel}</span>
        </div>
        <div class="notebook-entry-summary">${shift.note}</div>
      `;
      rulesListEl.appendChild(card);
    }
  };
  renderMonasteryRules();

  const setNotebookTab = (tab: 'clues' | 'deductions' | 'rules') => {
    tabClues?.classList.toggle('active', tab === 'clues');
    tabDeductions?.classList.toggle('active', tab === 'deductions');
    tabRules?.classList.toggle('active', tab === 'rules');
    paneClues?.classList.toggle('hidden', tab !== 'clues');
    paneDeductions?.classList.toggle('hidden', tab !== 'deductions');
    paneRules?.classList.toggle('hidden', tab !== 'rules');
  };

  const openNotebook = (tab: 'clues' | 'deductions' | 'rules' = 'clues') => {
    if (scene.isEscortInProgress()) return;
    clueModal?.classList.add('hidden');
    if (dialogueModal && !dialogueModal.classList.contains('hidden')) {
      dialogueModal.classList.add('hidden');
      scene.closeDialogue();
    }
    if (scene.isEscortInProgress()) return;
    notebookOpen = true;
    combineFeedbackEl?.classList.add('hidden');
    setNotebookTab(tab);
    renderNotebook();
    notebookModal?.classList.remove('hidden');
    scene.setModalOpen(true);
    scene.audio.play('pagina_pergamino');
  };

  const closeNotebook = () => {
    notebookOpen = false;
    notebookModal?.classList.add('hidden');
    scene.setModalOpen(false);
  };

  const toggleNotebook = () => {
    if (scene.isEscortInProgress()) return;
    if (notebookOpen) {
      closeNotebook();
    } else {
      openNotebook('clues');
    }
  };

  tabClues?.addEventListener('click', () => setNotebookTab('clues'));
  tabDeductions?.addEventListener('click', () => setNotebookTab('deductions'));
  tabRules?.addEventListener('click', () => setNotebookTab('rules'));
  btnOpenNotebook?.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleNotebook();
  });
  btnCloseNotebook?.addEventListener('click', () => closeNotebook());

  btnCombine?.addEventListener('click', () => {
    const res = scene.combineClues(selectedIds[0] ?? '', selectedIds[1] ?? '');
    if (combineFeedbackEl) {
      combineFeedbackEl.textContent = res.message;
      combineFeedbackEl.className = `combine-feedback ${res.ok ? 'ok' : 'fail'}`;
    }
    if (res.ok) {
      selectedIds = [];
    }
    renderNotebook();
  });

  // Listeners de inspección de pistas y diálogos desde la escena
  const showClueModal = (clue: InspectableClueData, isNew: boolean) => {
    if (clueModalKicker) {
      clueModalKicker.textContent = isNew
        ? 'NUEVA PISTA ANOTADA EN EL CUADERNO'
        : 'PISTA YA REGISTRADA EN EL CUADERNO';
    }
    if (clueModalTitle) clueModalTitle.textContent = clue.title;
    if (clueModalDetail) clueModalDetail.textContent = clue.detail;
    clueModal?.classList.remove('hidden');
  };

  const closeClueModal = () => {
    clueModal?.classList.add('hidden');
    scene.setModalOpen(false);
  };

  btnCloseClue?.addEventListener('click', closeClueModal);
  btnClueOk?.addEventListener('click', closeClueModal);
  btnClueOpenNotebook?.addEventListener('click', () => {
    clueModal?.classList.add('hidden');
    openNotebook('deductions');
  });

  const showDialogueModal = (view: ActiveDialogueView) => {
    if (dialoguePortraitCanvas) {
      renderMonkPortrait(dialoguePortraitCanvas, view.monkId);
    }
    if (dialogueKicker) {
      dialogueKicker.textContent = view.nightRiskTriggered
        ? '¡CONVERSACIÓN ARRIESGADA EN ZONA RESTRINGIDA!'
        : 'CONVERSACIÓN';
    }
    if (dialogueSpeaker) dialogueSpeaker.textContent = view.speaker;
    if (dialogueText) dialogueText.textContent = view.greeting;
    if (dialogueNote) {
      if (view.nightRiskTriggered) {
        dialogueNote.textContent =
          'Te han sorprendido en zona restringida: al despedirte te escoltarán a tu celda (+25% de Sospecha).';
        dialogueNote.className = 'dialogue-note danger';
      } else if (view.suspicionBlockedCount > 0) {
        dialogueNote.textContent =
          'Sospecha alta (>75%): este hermano desconfía y evita responder preguntas comprometedoras. Cambia de franja horaria para calmar los ánimos.';
        dialogueNote.className = 'dialogue-note danger';
      } else {
        dialogueNote.className = 'dialogue-note hidden';
      }
    }

    if (dialogueOptionsEl) {
      dialogueOptionsEl.innerHTML = '';
      if (view.options.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'notebook-entry-summary';
        empty.textContent = view.nightRiskTriggered
          ? 'No puedes interrogarle aquí: estás en zona restringida.'
          : 'No hay preguntas disponibles en esta franja horaria.';
        dialogueOptionsEl.appendChild(empty);
      } else {
        for (const opt of view.options) {
          const btn = document.createElement('button');
          btn.type = 'button';
          const alreadyAsked = !opt.resolvesCase && scene.mystery.isOptionAsked(opt.id);
          btn.className = `ui-btn dialogue-opt-btn${opt.resolvesCase ? ' accuse' : ''}${alreadyAsked ? ' asked' : ''}`;
          btn.textContent = alreadyAsked ? `✓ ${opt.label}` : opt.label;
          btn.addEventListener('click', () => {
            const result = scene.chooseDialogueOption(view.monkId, opt.id);
            if (!result) return;
            if (!opt.resolvesCase && !btn.classList.contains('asked')) {
              btn.classList.add('asked');
              btn.textContent = `✓ ${opt.label}`;
            }
            if (dialogueText) dialogueText.textContent = result.response;
            if (dialogueNote) {
              if (result.caseResolved) {
                dialogueNote.textContent =
                  opt.id === 'pri_resolver_final'
                    ? 'Primer caso cerrado. El folio revela una deuda que la orden enterró: esto es solo el comienzo.'
                    : 'Has resuelto la intrusión. Pregunta al Copista qué buscaba en el Scriptorium.';
                dialogueNote.className = 'dialogue-note';
                btn.remove();
              } else if (result.grantedClueTitle) {
                dialogueNote.textContent = `Anotado en el cuaderno: «${result.grantedClueTitle}».`;
                dialogueNote.className = 'dialogue-note';
              } else {
                dialogueNote.className = 'dialogue-note hidden';
              }
            }
          });
          dialogueOptionsEl.appendChild(btn);
        }
      }
    }

    dialogueModal?.classList.remove('hidden');
  };

  btnCloseDialogue?.addEventListener('click', () => {
    dialogueModal?.classList.add('hidden');
    scene.closeDialogue();
  });

  scene.setInteractionListeners(showClueModal, showDialogueModal);

  interactPromptBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.triggerNearbyInteraction();
  });

  // --- Controles de movimiento y panel de pruebas ---
  const syncAbVariantButtons = () => {
    const pace = scene.getClockPace();
    btnPaceSlow?.classList.toggle('active', pace === 'slow');
    btnPaceFast?.classList.toggle('active', pace === 'fast');
  };

  btnPaceSlow?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.setClockPace('slow');
    syncAbVariantButtons();
  });
  btnPaceFast?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.setClockPace('fast');
    syncAbVariantButtons();
  });

  syncAbVariantButtons();

  btnFloor0?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.setFloorDebug(0);
  });
  btnFloor1?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.setFloorDebug(1);
  });

  btnTpCelda?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.teleportTo('celda');
  });
  btnTpDormitorio?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.teleportTo('dormitorio');
  });
  btnTpComedor?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.teleportTo('comedor');
  });
  btnTpCocina?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.teleportTo('cocina');
  });
  btnTpClaustro?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.teleportTo('claustro');
  });
  btnTpScriptorium?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.teleportTo('scriptorium');
  });
  btnTpIglesia?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.teleportTo('iglesia');
  });
  btnTpBotica?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.teleportTo('botica');
  });
  btnTpBiblioteca?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.teleportTo('biblioteca');
  });
  btnTpJardin?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.teleportTo('jardin');
  });
  btnTpHuerto?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.teleportTo('huerto');
  });
  btnTpCaballerizas?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.teleportTo('caballerizas');
  });
  btnTpAlmacenes?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.teleportTo('almacenes');
  });
  btnTpHospederia?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.teleportTo('hospederia');
  });
  btnTpCementerio?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.teleportTo('cementerio');
  });
  btnTpCalabozo?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.teleportTo('calabozo');
  });

  chkUnlockLibrary?.addEventListener('change', () => {
    scene.setLibraryDebugUnlocked(chkUnlockLibrary.checked);
  });

  const hourButtons: HTMLButtonElement[] = [];
  if (debugHoursGrid) {
    debugHoursGrid.innerHTML = '';
    const slots = scene.getLightingSlots();
    slots.forEach((slot, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ui-btn debug-hour-btn';
      btn.textContent = `${slot.name} (${slot.clockLabel})`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        scene.setLiturgicalSlot(idx, true, true);
      });
      debugHoursGrid.appendChild(btn);
      hourButtons.push(btn);
    });
  }

  btnNextHour?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.advanceLiturgicalSlot();
  });

  btnToggleClock?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.toggleAutoAdvance();
  });

  btnToggleLantern?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.toggleLantern();
  });

  const toggleDebugPanel = () => {
    debugPanel?.classList.toggle('collapsed');
  };

  btnToggleDebug?.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleDebugPanel();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'F1') {
      e.preventDefault();
      toggleDebugPanel();
    } else if (e.key === 'Tab') {
      if (titleOpen || pauseOpen || saveLoadMode) return;
      e.preventDefault();
      toggleNotebook();
    } else if (e.key === 'Escape') {
      if (titleOpen) return;
      if (saveLoadMode) {
        closeSaveLoadModal();
      } else if (pauseOpen) {
        closePauseMenu();
      } else if (
        notebookOpen ||
        (clueModal && !clueModal.classList.contains('hidden')) ||
        (dialogueModal && !dialogueModal.classList.contains('hidden'))
      ) {
        closeAllModals();
      } else {
        openPauseMenu();
      }
    }
  });

  chkVision?.addEventListener('change', () => {
    scene.setShowVisionDebug(chkVision.checked);
  });

  chkCollisions?.addEventListener('change', () => {
    scene.setShowCollisions(chkCollisions.checked);
  });

  chkLabels?.addEventListener('change', () => {
    scene.setShowLabels(chkLabels.checked);
  });

  // Controles de audio: volumen, silencio (mute) y prueba individual de cada sonido
  const syncAudioControls = () => {
    const muted = scene.audio.isMuted();
    const volPct = Math.round(scene.audio.getVolume() * 100);
    if (btnMuteAudio) {
      btnMuteAudio.textContent = muted ? '🔇 Silencio' : '🔊 Activo';
      btnMuteAudio.classList.toggle('muted', muted);
    }
    if (rngVolume) rngVolume.value = String(volPct);
    if (lblVolume) lblVolume.textContent = `${volPct}%`;
  };

  btnMuteAudio?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.audio.setMuted(!scene.audio.isMuted());
    syncAudioControls();
  });

  rngVolume?.addEventListener('input', () => {
    const val = Number(rngVolume.value) / 100;
    scene.audio.setVolume(val);
    if (val > 0 && scene.audio.isMuted()) {
      scene.audio.setMuted(false);
    }
    syncAudioControls();
  });

  if (debugSoundsGrid) {
    debugSoundsGrid.innerHTML = '';
    for (const sfx of ALL_SOUND_EVENTS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ui-btn debug-hour-btn';
      btn.textContent = `▶ ${sfx.label}`;
      btn.title = `Probar assets/audio/${sfx.id}.wav`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        scene.audio.play(sfx.id);
      });
      debugSoundsGrid.appendChild(btn);
    }
    for (const track of ALL_MUSIC_TRACKS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ui-btn debug-hour-btn';
      btn.textContent = track.label;
      btn.title = `Probar assets/audio/${track.id}.wav`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        scene.audio.playMusic(track.id);
      });
      debugSoundsGrid.appendChild(btn);
    }
  }

  syncAudioControls();

  btnResetPos?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.resetPlayerPosition();
  });

  btnMasterKey?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.toggleMasterKey();
  });

  btnResetSuspicion?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.resetSuspicion();
  });

  btnUnlockClues?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.unlockAllClues();
    if (notebookOpen) renderNotebook();
  });

  btnResetCase?.addEventListener('click', (e) => {
    e.stopPropagation();
    selectedIds = [];
    scene.resetCase();
    if (notebookOpen) renderNotebook();
  });

  const stopCanvasClick = (el: HTMLElement | null) => {
    el?.addEventListener('pointerdown', (e) => e.stopPropagation());
  };
  stopCanvasClick(document.getElementById('left-hud-stack'));
  stopCanvasClick(document.getElementById('debug-wrapper'));
  stopCanvasClick(interactPromptBtn);
  stopCanvasClick(clueModal);
  stopCanvasClick(dialogueModal);
  stopCanvasClick(notebookModal);
  stopCanvasClick(titleScreen);
  stopCanvasClick(pauseModal);
  stopCanvasClick(saveLoadModal);

  let lastRenderedSlot = -1;
  let lastZone = '';
  let lastLanternState: boolean | null = null;
  let lastSuspicion = -1;
  let lastAccess = '';
  let lastInLight: boolean | null = null;
  let lastRested: boolean | null = null;
  let lastAlertMsg = '';
  let lastSaveStatus: HudSnapshot['saveStatus'] = null;
  let lastMasterKey: boolean | null = null;
  let lastEscort = false;
  let lastInteractKey = '';
  let lastNotebookCount = -1;
  let lastObjectiveHint = '';

  const updateHud = (snap: HudSnapshot) => {
    const hasMasterKey = scene.hasMasterKey();
    if (btnMasterKey && hasMasterKey !== lastMasterKey) {
      lastMasterKey = hasMasterKey;
      btnMasterKey.textContent = hasMasterKey ? '🗝️ Llave maestra: ON' : '🗝️ Llave maestra: OFF';
      btnMasterKey.classList.toggle('active', hasMasterKey);
    }
    if (snap.escortInProgress !== lastEscort) {
      lastEscort = snap.escortInProgress;
      for (const button of [btnNextHour, btnToggleClock, btnToggleLantern, btnOpenNotebook, btnOpenPause]) {
        if (button instanceof HTMLButtonElement) button.disabled = lastEscort;
      }
    }
    if (progressBarEl) {
      progressBarEl.style.width = `${Math.round(snap.progress * 100)}%`;
    }
    if (clockStateEl) {
      clockStateEl.textContent = snap.autoAdvance ? 'Auto' : 'Pausa';
      clockStateEl.classList.toggle('paused', !snap.autoAdvance);
    }
    if (btnToggleClock) {
      btnToggleClock.textContent = snap.autoAdvance ? 'Pausar' : 'Reanudar';
    }
    if (snap.lanternOn !== lastLanternState) {
      lastLanternState = snap.lanternOn;
      if (btnToggleLantern) {
        btnToggleLantern.textContent = snap.lanternOn
          ? '🕯 Guardar candil (F)'
          : '🕯 Sacar candil (F)';
        btnToggleLantern.classList.toggle('active', snap.lanternOn);
      }
    }
    if (snap.notebookCount !== lastNotebookCount) {
      lastNotebookCount = snap.notebookCount;
      if (notebookCountEl) notebookCountEl.textContent = String(snap.notebookCount);
    }
    const zoneText = `${snap.currentFloor === 1 ? '2ª Planta' : 'Planta Baja'} · ${snap.zoneLabel}`;
    if (zoneText !== lastZone) {
      lastZone = zoneText;
      if (zoneBannerEl) zoneBannerEl.textContent = zoneText;
      btnFloor0?.classList.toggle('active', snap.currentFloor === 0);
      btnFloor1?.classList.toggle('active', snap.currentFloor === 1);
    }
    // Selección musical por prioridad: 1) Descubierto/Escolta, 2) Iglesia, 3) Biblioteca, 4) Franja horaria litúrgica
    const isChurchZone = snap.zoneId === 'iglesia';
    const isLibraryZone =
      snap.zoneId === 'biblioteca' || snap.zoneId.startsWith('biblioteca_');
    const slotTrackMap: Record<string, MusicTrackId> = {
      laudes: 'musica_laudes',
      tercia: 'musica_tercia',
      sexta: 'musica_sexta',
      visperas: 'musica_visperas',
      completas: 'musica_completas',
      maitines: 'musica_maitines'
    };
    const nextTrack: MusicTrackId = snap.escortInProgress
      ? 'musica_escolta'
      : isChurchZone
        ? 'musica_sagrada'
        : isLibraryZone
          ? 'musica_biblioteca'
          : slotTrackMap[snap.slot.id] ?? 'musica_laudes';
    if (nextTrack !== currentGameplayTrack) {
      currentGameplayTrack = nextTrack;
      if (!titleOpen && !pauseOpen && saveLoadMode === null) {
        const fade = nextTrack === 'musica_escolta' ? 0.35 : 1.1;
        scene.audio.playMusic(currentGameplayTrack, fade);
      }
    }
    if (hourTimeEl && hourTimeEl.textContent !== snap.formattedTime) {
      hourTimeEl.textContent = snap.formattedTime;
    }
    if (snap.slotIndex !== lastRenderedSlot) {
      lastRenderedSlot = snap.slotIndex;
      if (hourNameEl) hourNameEl.textContent = snap.slot.name;
      if (hourIconCanvas) renderLiturgicalHourIcon(hourIconCanvas, snap.slot.id);
      if (hourDescEl) hourDescEl.textContent = snap.slot.description;
      hourButtons.forEach((btn, idx) => {
        btn.classList.toggle('active', idx === snap.slotIndex);
      });
    }

    if (snap.globalSuspicion !== lastSuspicion) {
      lastSuspicion = snap.globalSuspicion;
      const pct = Math.round(snap.globalSuspicion);
      if (suspicionValueEl) {
        suspicionValueEl.textContent = `${pct}%`;
        suspicionValueEl.classList.toggle('danger', pct > 75);
      }
      if (suspicionBarEl) suspicionBarEl.style.width = `${pct}%`;
    }

    if (snap.zoneAccess !== lastAccess) {
      lastAccess = snap.zoneAccess;
      if (pillAccessEl) {
        const restricted = snap.zoneAccess === 'restricted';
        pillAccessEl.textContent = restricted ? 'Zona restringida' : 'Zona permitida';
        pillAccessEl.className = `stealth-pill ${restricted ? 'pill-restricted' : 'pill-open'}`;
      }
    }

    if (snap.playerInLight !== lastInLight) {
      lastInLight = snap.playerInLight;
      if (pillLightEl) {
        pillLightEl.textContent = snap.playerInLight ? 'En luz' : 'En sombra';
        pillLightEl.className = `stealth-pill ${snap.playerInLight ? 'pill-lit' : 'pill-shadow'}`;
      }
    }

    const isRested = snap.playerRest >= 40;
    if (isRested !== lastRested) {
      lastRested = isRested;
      if (pillRestEl) {
        pillRestEl.textContent = isRested ? 'Descansado' : 'Cansado';
        pillRestEl.className = `stealth-pill ${isRested ? 'pill-rest' : 'pill-tired'}`;
      }
    }

    if (snap.objectiveHint !== lastObjectiveHint) {
      lastObjectiveHint = snap.objectiveHint;
      if (objectiveTextEl) {
        objectiveTextEl.textContent = snap.objectiveHint;
      }
      if (notebookCaseGoal) notebookCaseGoal.textContent = snap.objectiveHint;
    }

    if (saveStatusEl && snap.saveStatus !== lastSaveStatus) {
      lastSaveStatus = snap.saveStatus;
      saveStatusEl.textContent = snap.saveStatus?.message ?? '';
      saveStatusEl.classList.toggle('hidden', !snap.saveStatus);
      saveStatusEl.classList.toggle('danger', snap.saveStatus?.ok === false);
    }

    if (snap.alertMessage !== lastAlertMsg) {
      lastAlertMsg = snap.alertMessage;
      if (alertToastEl) {
        if (snap.alertMessage) {
          alertToastEl.textContent = snap.alertMessage;
          alertToastEl.classList.remove('hidden');
        } else {
          alertToastEl.classList.add('hidden');
        }
      }
    }

    if (chkUnlockLibrary && chkUnlockLibrary.checked !== snap.libraryDebugUnlocked) {
      chkUnlockLibrary.checked = snap.libraryDebugUnlocked;
    }

    const interactKey = snap.nearbyInteraction
      ? `${snap.nearbyInteraction.kind}:${snap.nearbyInteraction.id}:${snap.nearbyInteraction.label}`
      : '';
    if (interactKey !== lastInteractKey) {
      lastInteractKey = interactKey;
      if (interactPromptBtn && interactLabelEl) {
        if (snap.nearbyInteraction) {
          interactLabelEl.textContent = snap.nearbyInteraction.label;
          interactPromptBtn.classList.remove('hidden');
        } else {
          interactPromptBtn.classList.add('hidden');
        }
      }
    }
  };

  scene.setHudListener(updateHud);
}

