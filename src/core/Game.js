import * as THREE from 'three';
import { AudioManager } from './AudioManager.js';
import { SaveManager } from './SaveManager.js';
import { CameraController } from './CameraController.js';
import { PlayerController } from './PlayerController.js';
import { StoryManager } from './StoryManager.js';
import { UIManager } from '../ui/UIManager.js';
import { EndingScreen } from '../ui/EndingScreen.js';
import { InventorySystem } from '../systems/InventorySystem.js';
import { DetectiveNotebook } from '../systems/DetectiveNotebook.js';
import { EvidenceBoard } from '../systems/EvidenceBoard.js';
import { PuzzleSystem } from '../systems/PuzzleSystem.js';
import { MansionBuilder } from '../world/MansionBuilder.js';
import { RoomManager } from '../world/RoomManager.js';
import { InteractionSystem } from '../world/InteractionSystem.js';
import { CLUES, DEDUCTIONS } from '../data/CluesData.js';
import { PUZZLES } from '../data/PuzzlesData.js';
import { INTRO_TEXT } from '../data/StoryData.js';

export class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.isPlaying = false;
    this.isPaused = false;
    this.clock = new THREE.Clock();
    this._lastHintVisible = null;

    this.settings = SaveManager.loadSettings();
    this.audio = new AudioManager();
    this.ui = new UIManager();
    this.story = new StoryManager(this.ui, this.audio);

    this.initRendererAndScene();
    this.initSystems();
    this.bindUIEvents();
    this.applySettings();

    this.animate();
  }

  initRendererAndScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x06070b);
    this.scene.fog = new THREE.FogExp2(0x090b10, 0.042);

    this.camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 60);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: this.settings.quality !== 'low',
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    // Soft ambient fill + directional moonlight
    this.ambientLight = new THREE.AmbientLight(0x2d3548, 0.55);
    this.scene.add(this.ambientLight);

    this.moonLight = new THREE.DirectionalLight(0x6c8bb8, 0.45);
    this.moonLight.position.set(-15, 22, 12);
    this.scene.add(this.moonLight);

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  initSystems() {
    this.cameraCtrl = new CameraController(this.camera, this.canvas);
    this.playerCtrl = new PlayerController(this.camera, this.cameraCtrl, this.audio);
    this.roomMgr = new RoomManager(this.ui);
    this.interactSys = new InteractionSystem(this.camera);

    this.inventory = new InventorySystem(this.ui, this.audio);
    this.notebook = new DetectiveNotebook(this.ui, this.audio);
    this.board = new EvidenceBoard(this.notebook, this.ui, this.audio, (deduction) => {
      this.story.triggerAtmosphericEvent('thunder');
      this.autoSave();
    });
    this.puzzles = new PuzzleSystem(this.inventory, this.notebook, this.audio, this.ui, (puzzle) => {
      this.onPuzzleSolved(puzzle);
    });

    this.mansion = new MansionBuilder(this.scene, this.interactSys, {
      onDoorInteract: (door) => this.handleDoorInteract(door),
      onClueInteract: (clueId, extraItemId) => this.handleClueInteract(clueId, extraItemId),
      onPuzzleInteract: (puzzleId) => this.puzzles.openPuzzle(puzzleId),
      onFinalAltarInteract: () => this.handleFinalAltar()
    });

    const colliders = this.mansion.build();
    this.playerCtrl.setColliders(colliders);
    this.playerCtrl.setPosition(0, 0, 4.2);

    this.cameraCtrl.onLockChange = (locked) => {
      if (!locked && this.isPlaying && !this.ui.isAnyModalOpen() && !this.isPaused) {
        this.pauseGame();
      } else {
        this.syncPointerLockHint();
      }
    };

    this.ui.onModalStateChange = (anyOpen, modalId) => {
      if (anyOpen) {
        this.playerCtrl.resetKeys();
        this.interactSys.clearTarget();
      } else {
        if (modalId === 'puzzle-modal') {
          this.puzzles.clearTimers();
        }
        if (this.isPlaying && !this.isPaused) {
          document.activeElement?.blur?.();
        }
      }
      this.syncPointerLockHint();
    };

    this.ui.onUserCloseModal = () => {
      if (this.isPlaying && !this.isPaused && !this.ui.isAnyModalOpen()) {
        this.cameraCtrl.lock();
      }
    };
  }

  bindUIEvents() {
    const continueBtn = document.getElementById('btn-continue-game');
    if (SaveManager.hasSave()) {
      continueBtn.classList.remove('hidden');
    }

    document.getElementById('btn-new-game').onclick = () => this.startNewGame();
    continueBtn.onclick = () => this.continueSavedGame();
    document.getElementById('btn-settings').onclick = () => this.ui.openModal('settings-modal');
    document.getElementById('btn-controls-menu').onclick = () => this.ui.openModal('controls-modal');

    document.getElementById('btn-skip-intro').onclick = () => {
      document.getElementById('intro-screen').classList.add('hidden');
      this.enterGameplay();
    };

    document.getElementById('btn-resume').onclick = () => this.resumeGame();
    document.getElementById('btn-pause-settings').onclick = () => this.ui.openModal('settings-modal');
    document.getElementById('btn-pause-controls').onclick = () => this.ui.openModal('controls-modal');
    document.getElementById('btn-save-quit').onclick = () => {
      this.autoSave();
      this.returnToMainMenu();
    };

    // HUD buttons
    document.getElementById('btn-notebook').onclick = () => this.openNotebook();
    document.getElementById('btn-board').onclick = () => this.openBoard();
    document.getElementById('btn-inventory').onclick = () => this.openInventory();
    document.getElementById('btn-pause').onclick = () => this.pauseGame();

    // Settings inputs
    const bindRange = (id, key) => {
      const el = document.getElementById(id);
      el.value = this.settings[key];
      el.oninput = () => {
        this.settings[key] = parseFloat(el.value);
        this.applySettings();
      };
    };
    bindRange('setting-master-vol', 'masterVol');
    bindRange('setting-music-vol', 'musicVol');
    bindRange('setting-sfx-vol', 'sfxVol');
    bindRange('setting-sensitivity', 'sensitivity');

    const qualEl = document.getElementById('setting-quality');
    qualEl.value = this.settings.quality;
    qualEl.onchange = () => {
      this.settings.quality = qualEl.value;
      this.applySettings();
    };

    // Canvas click locks pointer during active play
    this.canvas.addEventListener('click', () => {
      if (this.isPlaying && !this.isPaused && !this.ui.isAnyModalOpen()) {
        this.audio.resume();
        this.cameraCtrl.lock();
      }
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape') {
        if (this.ui.isAnyModalOpen()) {
          this.ui.closeAllModals();
        } else if (this.isPlaying) {
          if (this.isPaused) {
            this.resumeGame();
          } else {
            this.pauseGame();
          }
        }
        return;
      }

      if (!this.isPlaying || this.isPaused) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const el = document.activeElement;
      const tag = el?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el?.isContentEditable) {
        return;
      }

      if (e.code === 'KeyE' && !this.ui.isAnyModalOpen()) {
        this.interactSys.trigger();
      } else if (e.code === 'KeyN') {
        this.toggleModal('notebook-modal', () => this.openNotebook());
      } else if (e.code === 'KeyB') {
        this.toggleModal('board-modal', () => this.openBoard());
      } else if (e.code === 'KeyI') {
        this.toggleModal('inventory-modal', () => this.openInventory());
      } else if (e.code === 'KeyH') {
        this.toggleModal('controls-modal', () => this.ui.openModal('controls-modal'));
      }
    });
  }

  syncPointerLockHint() {
    const visible = Boolean(
      this.isPlaying &&
      !this.isPaused &&
      !this.ui.isAnyModalOpen() &&
      !this.cameraCtrl.isLocked
    );
    if (visible !== this._lastHintVisible) {
      this._lastHintVisible = visible;
      this.ui.updatePointerLockHint(visible);
    }
  }

  toggleModal(id, openFn) {
    if (this.ui.openModals.has(id)) {
      this.ui.closeModal(id);
    } else {
      this.ui.closeAllModals();
      openFn();
    }
  }

  applySettings() {
    this.audio.setVolumes({
      master: this.settings.masterVol,
      music: this.settings.musicVol,
      sfx: this.settings.sfxVol
    });
    this.cameraCtrl.setSensitivity(this.settings.sensitivity);

    const pr = this.settings.quality === 'high' ? Math.min(window.devicePixelRatio, 2) : this.settings.quality === 'medium' ? Math.min(window.devicePixelRatio, 1.35) : 1;
    this.renderer.setPixelRatio(pr);
    SaveManager.saveSettings(this.settings);
  }

  resetGameState() {
    this.ui.closeAllModals();
    this.interactSys.clearTarget();
    this.cameraCtrl.reset();
    this.playerCtrl.resetKeys();
    this.playerCtrl.setPosition(0, 0, 4.2);
    this.roomMgr.reset();
    this.notebook.reset();
    this.inventory.reset();
    this.puzzles.reset();
    this.board.reset();
    this.mansion.resetDoors();
    this.story.missionIndex = 0;
    this.ui.updateMission(this.story.getCurrentMission().text);
    this.syncPointerLockHint();
  }

  startNewGame() {
    SaveManager.clearSave();
    this.resetGameState();
    this.audio.resume();
    this.audio.setGameplayActive(false);
    document.getElementById('btn-continue-game').classList.add('hidden');
    document.getElementById('main-menu').classList.add('hidden');
    document.getElementById('intro-narrative').textContent = INTRO_TEXT;
    document.getElementById('intro-screen').classList.remove('hidden');
  }

  continueSavedGame() {
    const data = SaveManager.loadGame();
    if (!data) return this.startNewGame();

    this.resetGameState();
    this.audio.resume();
    document.getElementById('main-menu').classList.add('hidden');

    const pos = data.playerPos;
    if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.y) && Number.isFinite(pos.z)) {
      this.playerCtrl.setPosition(pos.x, pos.y, pos.z);
    }

    this.roomMgr.loadUnlocked(data.unlockedRooms || []);
    this.roomMgr.setCurrentRoom(data.currentRoom || 'main_entrance');
    this.notebook.loadFromArray(data.collectedClues || []);
    this.inventory.loadFromArray(data.inventory || []);
    this.puzzles.loadSolved(data.solvedPuzzles || []);
    this.board.loadDeductions(data.deductions || []);
    this.story.missionIndex = Number.isFinite(data.missionIndex) ? data.missionIndex : 0;
    this.ui.updateMission(this.story.getCurrentMission().text);

    (data.openedDoors || []).forEach((doorId) => {
      if (this.mansion.doorsMap[doorId]) {
        this.mansion.openDoorMesh(this.mansion.doorsMap[doorId], true);
      }
    });

    // Ensure puzzle-unlocked doors are opened/unlocked if their puzzle was saved as solved
    Object.values(this.mansion.doorsMap).forEach((door) => {
      if (door.requiredPuzzle && this.puzzles.isSolved(door.requiredPuzzle)) {
        door.locked = false;
        this.mansion.openDoorMesh(door, true);
        if (door.roomUnlock) this.roomMgr.unlockRoom(door.roomUnlock);
      }
    });

    this.enterGameplay();
    this.ui.showToast('Investigation resumed from last checkpoint.', 'success');
  }

  enterGameplay() {
    this.isPlaying = true;
    this.isPaused = false;
    this.audio.setGameplayActive(true);
    document.activeElement?.blur?.();
    this.ui.showHUD(true);
    this.cameraCtrl.lock();
    this.syncPointerLockHint();
  }

  pauseGame() {
    this.isPaused = true;
    this.audio.setGameplayActive(false);
    this.playerCtrl.resetKeys();
    this.interactSys.clearTarget();
    this.cameraCtrl.unlock();
    document.getElementById('pause-menu').classList.remove('hidden');
    this.syncPointerLockHint();
  }

  resumeGame() {
    this.isPaused = false;
    this.audio.setGameplayActive(true);
    document.activeElement?.blur?.();
    document.getElementById('pause-menu').classList.add('hidden');
    this.cameraCtrl.lock();
    this.syncPointerLockHint();
  }

  returnToMainMenu() {
    this.isPlaying = false;
    this.isPaused = false;
    this.audio.setGameplayActive(false);
    this.playerCtrl.resetKeys();
    this.interactSys.clearTarget();
    this.ui.closeAllModals();
    document.getElementById('pause-menu').classList.add('hidden');
    document.getElementById('intro-screen').classList.add('hidden');
    this.ui.showHUD(false);
    this.cameraCtrl.unlock();
    this.syncPointerLockHint();
    document.getElementById('main-menu').classList.remove('hidden');
    document.getElementById('btn-continue-game').classList.toggle('hidden', !SaveManager.hasSave());
  }

  openNotebook() {
    this.notebook.render({
      unlockedRooms: this.roomMgr.unlockedRooms.size,
      solvedPuzzles: this.puzzles.solvedIds.size,
      deductions: this.board.unlockedDeductions.length
    });
    this.ui.openModal('notebook-modal');
  }

  openBoard() {
    this.ui.openModal('board-modal');
    this.board.render();
  }

  openInventory() {
    this.inventory.render();
    this.ui.openModal('inventory-modal');
  }

  handleDoorInteract(door) {
    if (door.isExit) {
      this.ui.showConfirm({
        title: 'Leave Blackwood Manor?',
        message: 'Step back outside into the storm? Leaving now will end your investigation immediately.',
        confirmText: 'Leave Manor',
        cancelText: 'Keep Investigating',
        onConfirm: () => this.triggerEnding('leave')
      });
      return;
    }

    if (door.isOpen) return;

    if (door.locked) {
      if (door.requiredKey && this.inventory.hasItem(door.requiredKey)) {
        door.locked = false;
        this.audio.playDoorCreak();
        this.mansion.openDoorMesh(door);
        if (door.roomUnlock) this.roomMgr.unlockRoom(door.roomUnlock);
        this.ui.showToast(`Unlocked ${door.label}!`, 'success');
        this.autoSave();
        return;
      }

      if (door.requiredPuzzle && this.puzzles.isSolved(door.requiredPuzzle)) {
        door.locked = false;
        this.audio.playDoorCreak();
        this.mansion.openDoorMesh(door);
        if (door.roomUnlock) this.roomMgr.unlockRoom(door.roomUnlock);
        this.autoSave();
        return;
      }

      this.audio.playLocked();
      this.ui.showToast(`${door.label} is locked.`, 'warning');
      return;
    }

    this.audio.playDoorCreak();
    this.mansion.openDoorMesh(door);
    this.autoSave();
  }

  handleClueInteract(clueId, extraItemId = null) {
    const clue = CLUES[clueId];
    if (!clue) return;

    this.notebook.addClue(clueId);
    if (extraItemId) this.inventory.addItem(extraItemId);
    this.ui.openDocumentReader(clue.title, clue.content);

    if (clueId === 'anonymous_letter') this.story.advanceMission(1);
    if (clueId === 'library_ledger') this.story.advanceMission(3);
    if (clueId === 'master_diary') this.story.advanceMission(4);
    if (clueId === 'alchemy_chalkboard') this.story.advanceMission(5);

    this.autoSave();
  }

  onPuzzleSolved(puzzle) {
    if (puzzle.unlocksRoom) this.roomMgr.unlockRoom(puzzle.unlocksRoom);
    if (puzzle.id === 'gramophone_audio') this.story.advanceMission(2);
    if (puzzle.id === 'library_books') this.story.advanceMission(3);
    if (puzzle.id === 'kitchen_hidden') this.story.advanceMission(4);
    if (puzzle.id === 'basement_passage') {
      const door = this.mansion.doorsMap['door_secret_lab'];
      if (door) {
        door.locked = false;
        this.mansion.openDoorMesh(door);
      }
      this.story.advanceMission(5);
      this.story.triggerAtmosphericEvent('whisper');
    }
    if (puzzle.id === 'lab_symbols') {
      const door = this.mansion.doorsMap['door_underground'];
      if (door) {
        door.locked = false;
        this.mansion.openDoorMesh(door);
      }
      this.story.triggerAtmosphericEvent('thunder');
    }
    this.autoSave();
  }

  handleFinalAltar() {
    const hasSecretReqs =
      this.inventory.hasItem('old_coin_1') &&
      this.inventory.hasItem('old_coin_2') &&
      this.inventory.hasItem('old_coin_3') &&
      this.inventory.hasItem('chronometer_lens') &&
      this.board.unlockedDeductions.length >= DEDUCTIONS.length &&
      this.puzzles.solvedIds.size >= Object.keys(PUZZLES).length;

    if (hasSecretReqs) {
      this.ui.showConfirm({
        title: 'Sanctuary Seal Ready',
        message: 'All three Old Coins, the Crystal Lens, and every Evidence Board deduction align with the Chronometer Core. Activate the Sanctuary Seal now?',
        confirmText: 'Activate Sanctuary Seal',
        cancelText: 'Not Yet',
        onConfirm: () => this.triggerEnding('sanctuary')
      });
    } else {
      this.ui.showConfirm({
        title: 'Chronometer Core',
        message: 'The Chronometer Core hums, though the Sanctuary Seal remains dormant (requires all 3 Old Coins, the Crystal Lens, and all 4 Evidence Board deductions). Secure the Core now for the Truth Ending, or keep investigating?',
        confirmText: 'Secure Core Now',
        cancelText: 'Keep Investigating',
        onConfirm: () => this.triggerEnding('truth')
      });
    }
  }

  triggerEnding(choice) {
    this.isPlaying = false;
    this.isPaused = false;
    this.audio.setGameplayActive(false);
    this.playerCtrl.resetKeys();
    this.interactSys.clearTarget();
    this.ui.showHUD(false);
    this.ui.closeAllModals();
    this.syncPointerLockHint();
    const endingData = this.story.evaluateEnding({
      choice,
      inventory: this.inventory,
      notebook: this.notebook,
      board: this.board,
      puzzles: this.puzzles
    });

    this.audio.playPuzzleSuccess();
    EndingScreen.show(
      endingData,
      {
        clues: this.notebook.collectedIds.size,
        puzzles: this.puzzles.solvedIds.size,
        deductions: this.board.unlockedDeductions.length,
        rooms: this.roomMgr.unlockedRooms.size
      },
      () => this.returnToMainMenu()
    );
  }

  autoSave() {
    const openedDoors = Object.values(this.mansion.doorsMap)
      .filter((d) => d.isOpen)
      .map((d) => d.id);

    SaveManager.saveGame({
      playerPos: {
        x: this.playerCtrl.position.x,
        y: this.playerCtrl.position.y,
        z: this.playerCtrl.position.z
      },
      currentRoom: this.roomMgr.currentRoomId,
      unlockedRooms: this.roomMgr.toArray(),
      collectedClues: this.notebook.toArray(),
      inventory: this.inventory.toArray(),
      solvedPuzzles: this.puzzles.toArray(),
      deductions: this.board.unlockedDeductions,
      missionIndex: this.story.missionIndex,
      openedDoors
    });
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    const dt = Math.min(this.clock.getDelta(), 0.1);
    const elapsed = this.clock.elapsedTime;

    if (this.isPlaying && !this.isPaused && !this.ui.isAnyModalOpen()) {
      this.playerCtrl.update(dt, this.cameraCtrl.isLocked);
      this.roomMgr.updatePlayerRoom(this.playerCtrl.position.x, this.playerCtrl.position.z);
      this.interactSys.update();
    }
    this.syncPointerLockHint();

    this.mansion.updateAtmosphere(elapsed);
    this.renderer.render(this.scene, this.camera);
  }
}
