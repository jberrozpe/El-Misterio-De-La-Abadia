import { map, useC3 } from '../game/abbeyMap';
import type { ActiveDialogueView, AbbeyScene, HudSnapshot } from '../game/AbbeyScene';
import { ALL_MUSIC_TRACKS, ALL_SOUND_EVENTS, type MusicTrackId } from '../game/AudioManager';
import type { InspectableClueData } from '../types';
import { bindNotebook } from './NotebookController';
import { createPlanUso } from './PlanUso';
import { createPlanFabrica } from './PlanFabrica';
import { renderLiturgicalHourIcon, renderMonkPortrait } from './PortraitRenderer';
import {
  ALL_SAVE_SLOTS,
  MANUAL_SLOTS,
  deleteSaveSlot,
  formatSaveTimestamp,
  getLatestSave,
  hasStoredSave,
  readSaveSlot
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
  const btnOpenObjectives = document.getElementById('btn-open-objectives');
  const alertToastEl = document.getElementById('alert-toast');
  const saveStatusEl = document.getElementById('save-status');

  const observe = document.getElementById('btn-observe');
  observe?.addEventListener('click', () => scene.waitForBell());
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
  const saveConfirmation = document.querySelector<HTMLDialogElement>('#save-confirm-dialog')!;
  const confirmTitle = document.getElementById('save-confirm-title')!;
  const confirmDescription = document.getElementById('save-confirm-description')!;
  const confirmAction = document.getElementById('save-confirm-action')!;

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
  const notebook = bindNotebook(scene, closeNotebook);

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
  const btnMechanismArm = document.getElementById('btn-mechanism-arm');
  const btnMechanismReset = document.getElementById('btn-mechanism-reset');
  const btnTrialPlan = document.getElementById('btn-trial-plan');
  const debugMechanismStatus = document.getElementById('debug-mechanism-status');


  const original = !useC3;
  const rooms = document.querySelector<HTMLSelectElement>('#debug-room')!;
  for (const floor of map.floors) {
    const group = document.createElement('optgroup');
    group.label = floor.name;
    for (const zone of floor.zones) {
      if (map.teleports[zone.id]) group.append(new Option(zone.label, zone.id));
    }
    rooms.append(group);
  }
  rooms.onchange = () => {
    scene.teleportTo(rooms.value);
    rooms.value = '';
    rooms.blur();
  };
  const switchMap = document.querySelector<HTMLAnchorElement>('#switch-map')!;
  if (original) {
    switchMap.href = '?mapa=c3';
    switchMap.textContent = 'C3 · otras partidas';
  }
  const floorGrid = document.getElementById('debug-floor-grid');
  if (floorGrid) {
    floorGrid.innerHTML = '';
    for (const floor of map.floors) {
      const btn = document.createElement('button');
      btn.id = `btn-floor-${floor.id}`;
      btn.type = 'button';
      btn.className = 'ui-btn debug-hour-btn';
      btn.textContent = floor.shortName ?? floor.name;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        scene.setFloorDebug(floor.id);
      });
      floorGrid.appendChild(btn);
    }
  }

  const btnTpCelda = document.getElementById('btn-tp-celda');
  const btnTpDormitorio = document.getElementById('btn-tp-dormitorio');
  const btnTpComedor = document.getElementById('btn-tp-comedor');
  const btnTpCocina = document.getElementById('btn-tp-cocina');
  const btnTpClaustro = document.getElementById('btn-tp-claustro');
  const btnTpScriptorium = document.getElementById('btn-tp-scriptorium');
  const btnTpIglesia = document.getElementById('btn-tp-iglesia');
  const btnTpBotica = document.getElementById('btn-tp-botica');
  const btnTpArchivo = document.getElementById('btn-tp-archivo');
  const btnTpJardin = document.getElementById('btn-tp-jardin');
  const btnTpHuerto = document.getElementById('btn-tp-huerto');
  const btnTpCaballerizas = document.getElementById('btn-tp-caballerizas');
  const btnTpAlmacenes = document.getElementById('btn-tp-almacenes');
  const btnTpHospederia = document.getElementById('btn-tp-hospederia');
  const btnTpCementerio = document.getElementById('btn-tp-cementerio');
  const btnTpCalabozo = document.getElementById('btn-tp-calabozo');
  const chkUnlockLibrary = document.getElementById('chk-unlock-library') as HTMLInputElement | null;

  // Estado UI del cuaderno, pantalla de título y pausa
  let titleOpen = true;
  let pauseOpen = false;
  let saveLoadMode: 'save' | 'load' | null = null;
  let saveLoadReturnTo: 'title' | 'pause' = 'pause';
  const confirmSaveChange = (title: string, message: string, label: string, execute: () => void) => {
    confirmTitle.textContent = title;
    confirmDescription.textContent = message;
    confirmAction.textContent = label;
    saveConfirmation.returnValue = 'cancel';
    saveConfirmation.addEventListener('close', () => {
      if (saveConfirmation.returnValue === 'confirm') execute();
    }, { once: true });
    saveConfirmation.showModal();
  };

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
        ? 'Sonido silenciado'
        : 'Sonido activo';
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
    notebook.reset();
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
    if (notebook.isOpen()) notebook.close(false);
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
      const occupied = !!saved || hasStoredSave(s.key);
      const card = document.createElement('div');
      card.dataset.slot = s.key;
      card.className = `save-slot-card${occupied ? '' : ' empty'}`;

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
        sub.textContent = occupied ? 'Guardado ilegible' : 'Ranura vacía';
        info.appendChild(sub);
      }

      const actions = document.createElement('div');
      actions.className = 'save-slot-actions';

      if (saveLoadMode === 'save') {
        const btnSave = document.createElement('button');
        btnSave.type = 'button';
        btnSave.className = 'ui-btn ui-btn-primary';
        btnSave.textContent = occupied ? 'Sobrescribir' : 'Guardar aquí';
        const finishSave = (ok: boolean) => {
          if (saveLoadFeedback) {
            saveLoadFeedback.textContent = ok
              ? `Partida guardada correctamente en ${s.label}.`
              : 'No se pudo guardar en el almacenamiento del navegador.';
            saveLoadFeedback.className = `dialogue-note${ok ? '' : ' danger'}`;
          }
          renderSaveLoadSlots();
          refreshTitleScreen();
          saveLoadSlotsList?.querySelector<HTMLButtonElement>(`[data-slot="${s.key}"] button`)?.focus();
        };
        const save = () => {
          if (saveLoadFeedback) saveLoadFeedback.textContent = 'Guardado pendiente hasta terminar la transición.';
          scene.saveToSlot(s.key, true, finishSave);
        };
        btnSave.addEventListener('click', () => {
          if (hasStoredSave(s.key)) {
            confirmSaveChange('¿Sobrescribir partida?', 'El guardado de ' + s.label + ' será sustituido.',
              'Sobrescribir', save);
          } else {
            save();
          }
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

        if (occupied) {
          const btnDel = document.createElement('button');
          btnDel.type = 'button';
          btnDel.className = 'ui-btn save-slot-delete';
          btnDel.textContent = 'Borrar';
          btnDel.addEventListener('click', () => {
            confirmSaveChange('¿Borrar partida?', 'Se borrará el guardado de ' + s.label + '.',
              'Borrar partida', () => {
                const ok = deleteSaveSlot(s.key);
                if (saveLoadFeedback) {
                  saveLoadFeedback.textContent = ok ? 'Guardado borrado.' : 'No se pudo borrar el guardado.';
                  saveLoadFeedback.className = `dialogue-note${ok ? '' : ' danger'}`;
                }
                renderSaveLoadSlots();
                refreshTitleScreen();
                btnCloseSaveLoad?.focus();
              });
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
    btnCloseSaveLoad?.focus();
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
    if (notebook.isOpen()) notebook.close(false);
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
      refreshTitleScreen();
    }
  });
  btnTitleNew?.addEventListener('click', () => {
    const start = () => {
      scene.startNewGame();
      enterGameplayFromTitle();
    };
    if (hasStoredSave('auto')) {
      confirmSaveChange('¿Empezar una partida nueva?', 'La nueva partida sustituirá el autoguardado actual.',
        'Empezar partida nueva', start);
    } else {
      start();
    }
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

  const openNotebook = (tab: 'clues' | 'deductions' | 'objectives' = 'clues', trialPlan = false) => {
    if (titleOpen || pauseOpen || saveLoadMode || scene.isEscortInProgress()) return;
    clueModal?.classList.add('hidden');
    if (dialogueModal && !dialogueModal.classList.contains('hidden')) {
      dialogueModal.classList.add('hidden');
      scene.closeDialogue();
    }
    if (scene.isEscortInProgress()) return;
    scene.setModalOpen(true);
    notebook.open(tab, { trialPlan });
    scene.audio.play('pagina_pergamino');
  };

  function closeNotebook() {
    notebook.close();
    scene.setModalOpen(false);
  }

  btnOpenNotebook?.addEventListener('click', (event) => {
    event.stopPropagation();
    openNotebook();
  });
  btnOpenObjectives?.addEventListener('click', () => openNotebook('objectives'));

  // Listeners de inspección de pistas y diálogos desde la escena
  let clueModalPlan: HTMLElement | null = null;
  const showClueModal = (clue: InspectableClueData, isNew: boolean) => {
    if (clueModalKicker) {
      clueModalKicker.textContent = isNew
        ? 'NUEVA PISTA ANOTADA EN EL CUADERNO'
        : 'PISTA YA REGISTRADA EN EL CUADERNO';
    }
    if (clueModalTitle) clueModalTitle.textContent = clue.title;
    if (clueModalDetail) clueModalDetail.textContent = clue.detail;
    const isPlan = clue.id === 'mapa_biblioteca';
    clueModal?.classList.toggle('plan-open', isPlan);
    clueModal?.classList.remove('trial-plan-open');
    if (!clueModalPlan) {
      clueModalPlan = document.createElement('div');
      clueModalPlan.id = 'clue-modal-plan';
      clueModalPlan.className = 'clue-plan-host';
      clueModalDetail?.after(clueModalPlan);
    }
    clueModalPlan.replaceChildren();
    clueModalPlan.hidden = !isPlan;
    if (isPlan) clueModalPlan.append(createPlanUso());
    clueModal?.classList.remove('hidden');
  };

  const closeClueModal = () => {
    clueModal?.classList.add('hidden');
    clueModal?.classList.remove('trial-plan-open');
    scene.setModalOpen(false);
  };

  // A.6.7 · Documento de prueba desde F1. No toca pistas, estado ni misión.
  const showTrialPlanModal = () => {
    scene.revealTrialPlan();
    if (clueModalKicker) clueModalKicker.textContent = 'DOCUMENTO DE ENSAYO · A.6.7 · NO DISPONIBLE EN M2';
    if (clueModalTitle) clueModalTitle.textContent = 'Plano de fábrica antiguo';
    if (clueModalDetail) {
      clueModalDetail.textContent = 'El mismo contorno de 18 × 18, la escalera mayor al este y el muro sur del plano de uso; añade el tramo que baja desde el extremo sur de la segunda altura hasta la estancia abovedada del nivel −1. Es sólo un documento de prueba: mirarlo no abre nada ni cambia estado.';
    }
    clueModal?.classList.add('plan-open');
    clueModal?.classList.add('trial-plan-open');
    if (!clueModalPlan) {
      clueModalPlan = document.createElement('div');
      clueModalPlan.id = 'clue-modal-plan';
      clueModalPlan.className = 'clue-plan-host';
      clueModalDetail?.after(clueModalPlan);
    }
    clueModalPlan.replaceChildren(createPlanFabrica());
    clueModalPlan.hidden = false;
    clueModal?.classList.remove('hidden');
    scene.setModalOpen(true);
  };

  btnCloseClue?.addEventListener('click', closeClueModal);
  btnClueOk?.addEventListener('click', closeClueModal);
  btnClueOpenNotebook?.addEventListener('click', () => {
    const openPlanNotes = clueModal?.classList.contains('plan-open') ?? false;
    const trialPlanNotes = clueModal?.classList.contains('trial-plan-open') ?? false;
    clueModal?.classList.add('hidden');
    openNotebook(openPlanNotes || trialPlanNotes ? 'clues' : 'deductions', trialPlanNotes);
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
          'Sospecha alta (>75%): este hermano desconfía y evita responder preguntas comprometedoras. Reza en la Iglesia o duerme en tu celda.';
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
          : 'No quedan preguntas por ahora.';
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
            if (dialogueText) dialogueText.textContent = result.response;
            if (dialogueNote) {
              if (result.caseResolved) {
                dialogueNote.textContent = opt.notice ?? '';
                dialogueNote.className = 'dialogue-note';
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
  btnTpArchivo?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.teleportTo('torre_archivo');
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

  const zoomOut = document.querySelector<HTMLButtonElement>('#zoom-out')!;
  const zoomIn = document.querySelector<HTMLButtonElement>('#zoom-in')!;
  const zoomLabel = document.querySelector<HTMLOutputElement>('#zoom-level')!;
  const refreshZoom = () => {
    zoomLabel.value = ['Alejado', 'Normal', 'Cercano'][scene.cameraLevel];
    zoomOut.disabled = scene.cameraLevel === 0;
    zoomIn.disabled = scene.cameraLevel === 2;
  };
  const zoom = (step: number) => {
    scene.changeZoom(step);
    refreshZoom();
  };
  refreshZoom();
  zoomOut.onclick = () => zoom(-1);
  zoomIn.onclick = () => zoom(1);
  let lastWheel = -Infinity;
  document.getElementById('game-container')?.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.metaKey || !e.deltaY || e.timeStamp - lastWheel < 140) return;
    lastWheel = e.timeStamp;
    zoom(-Math.sign(e.deltaY));
  }, { passive: true });

  window.addEventListener('keydown', (e) => {
    if (saveConfirmation.open) return;
    if (!e.ctrlKey && !e.metaKey && !e.altKey && ['+', '-', '−', '='].includes(e.key)) {
      if (!e.repeat && !(e.target instanceof HTMLInputElement)) zoom(e.key === '+' || e.key === '=' ? 1 : -1);
      return;
    }
    if (e.key === 'F1') {
      e.preventDefault();
      toggleDebugPanel();
    } else if (e.key === 'Tab') {
      if (titleOpen || pauseOpen || saveLoadMode || notebook.isOpen() || scene.isEscortInProgress()) return;
      e.preventDefault();
      openNotebook();
    } else if (e.key === 'Escape') {
      if (saveLoadMode) {
        closeSaveLoadModal();
      } else if (titleOpen) {
        return;
      } else if (notebook.isOpen()) {
        e.preventDefault();
        closeNotebook();
      } else if (pauseOpen) {
        closePauseMenu();
      } else if (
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
    if (notebook.isOpen()) notebook.render();
  });

  btnResetCase?.addEventListener('click', (e) => {
    e.stopPropagation();
    notebook.reset();
    scene.resetCase();
    if (notebook.isOpen()) notebook.render();
  });

  // A.6.7 · Bloque discreto de ensayo: armar/desarmar, reiniciar sello y plano de prueba.
  btnMechanismArm?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.setMechanismTrialArmed(!scene.isMechanismArmed());
    if (notebook.isOpen()) notebook.render();
  });
  btnMechanismReset?.addEventListener('click', (e) => {
    e.stopPropagation();
    scene.resetMechanismSeal();
    if (notebook.isOpen()) notebook.render();
  });
  btnTrialPlan?.addEventListener('click', (e) => {
    e.stopPropagation();
    showTrialPlanModal();
  });

  const stopCanvasClick = (el: HTMLElement | null) => {
    el?.addEventListener('pointerdown', (e) => e.stopPropagation());
  };
  stopCanvasClick(document.getElementById('camera-control'));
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
  let lastRest = -1;
  let lastAlertMsg = '';
  let lastSaveStatus: HudSnapshot['saveStatus'] = null;
  let lastMasterKey: boolean | null = null;
  let lastEscort = false;
  let lastInteractKey = '';
  let lastNotebookCount = -1;
  let lastObjectiveHint = '';
  let lastMechanismKey = '';
  let lastClockRunning: boolean | undefined;
  let lastProgress = -1;

  const updateHud = (snap: HudSnapshot) => {
    const hasMasterKey = scene.hasMasterKey();
    if (btnMasterKey && hasMasterKey !== lastMasterKey) {
      lastMasterKey = hasMasterKey;
      btnMasterKey.textContent = hasMasterKey ? '🗝️ Llave maestra: ON' : '🗝️ Llave maestra: OFF';
      btnMasterKey.classList.toggle('active', hasMasterKey);
    }
    if (snap.escortInProgress !== lastEscort) {
      lastEscort = snap.escortInProgress;
      for (const button of [btnNextHour, btnToggleClock, btnToggleLantern, btnOpenNotebook, btnOpenObjectives, btnOpenPause]) {
        if (button instanceof HTMLButtonElement) button.disabled = lastEscort;
      }
    }
    const mechanismKey = `${Boolean(snap.mechanismArmed)}|${Boolean(snap.mechanismShelfOpen)}|${Boolean(snap.mechanismGateOpen)}`;
    if (mechanismKey !== lastMechanismKey) {
      lastMechanismKey = mechanismKey;
      if (btnMechanismArm) {
        btnMechanismArm.textContent = snap.mechanismArmed ? 'Desarmar mecanismo: ON' : 'Armar mecanismo: OFF';
        btnMechanismArm.classList.toggle('active', Boolean(snap.mechanismArmed));
      }
      if (debugMechanismStatus) {
        debugMechanismStatus.textContent =
          `Ensayo: ${snap.mechanismArmed ? 'armado' : 'desarmado'} · boca ${snap.mechanismShelfOpen ? 'abierta' : 'cerrada'} · cancela ${snap.mechanismGateOpen ? 'abierta' : 'cerrada'}.`;
      }
    }
    const progress = Math.round(snap.progress * 100);
    if (progressBarEl && progress !== lastProgress) {
      lastProgress = progress;
      progressBarEl.style.width = `${progress}%`;
    }
    if (snap.autoAdvance !== lastClockRunning) {
      lastClockRunning = snap.autoAdvance;
      if (clockStateEl) {
        clockStateEl.textContent = snap.autoAdvance ? 'Auto' : 'Pausa';
        clockStateEl.classList.toggle('paused', !snap.autoAdvance);
      }
      if (btnToggleClock) btnToggleClock.textContent = snap.autoAdvance ? 'Pausar' : 'Reanudar';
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
    const zoneText = `${snap.currentFloorName} · ${snap.zoneLabel}`;
    if (zoneText !== lastZone) {
      lastZone = zoneText;
      if (zoneBannerEl) zoneBannerEl.textContent = zoneText;
      floorGrid?.querySelectorAll<HTMLButtonElement>('[id^="btn-floor-"]').forEach((button) => {
        button.classList.toggle('active', button.id === `btn-floor-${snap.currentFloor}`);
      });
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

    const action = scene.getWaitAction();
    if (observe && observe.textContent !== action) {
      observe.textContent = action;
      observe.hidden = !action;
    }
    if (pillRestEl && snap.playerRest !== lastRest) {
      lastRest = snap.playerRest;
      const { label, speed } = scene.getFatigue();
      pillRestEl.textContent = `${label} · ${lastRest}${speed < 1 ? ' (−' + Math.round(100 - speed * 100) + '% paso)' : ''}`;
      pillRestEl.title = 'Recupera fuerzas en tu cama. Desde Vísperas dormirás hasta Laudes.';
      pillRestEl.className = `stealth-pill ${speed === 1 ? 'pill-rest' : 'pill-tired'}`;
    }

    if (snap.objectiveHint !== lastObjectiveHint) {
      lastObjectiveHint = snap.objectiveHint;
      if (objectiveTextEl) {
        objectiveTextEl.textContent = snap.objectiveHint;
      }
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

    const choiceHint = snap.nearbyChoiceCount > 1
      ? ` · Q otra (${snap.nearbyChoiceIndex + 1}/${snap.nearbyChoiceCount})`
      : '';
    const interactKey = snap.nearbyInteraction
      ? `${snap.nearbyInteraction.kind}:${snap.nearbyInteraction.id}:${snap.nearbyInteraction.label}:${choiceHint}`
      : '';
    if (interactKey !== lastInteractKey) {
      lastInteractKey = interactKey;
      if (interactPromptBtn && interactLabelEl) {
        if (snap.nearbyInteraction) {
          interactLabelEl.textContent = snap.nearbyInteraction.label + choiceHint;
          interactPromptBtn.title = snap.nearbyChoiceCount > 1
            ? 'Pulsa E para esta acción. Pulsa Q para cambiar de objetivo.'
            : '';
          interactPromptBtn.classList.remove('hidden');
        } else {
          interactPromptBtn.classList.add('hidden');
        }
      }
    }
  };

  scene.setHudListener(updateHud);
}
