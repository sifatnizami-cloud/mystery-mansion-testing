import { PUZZLES } from '../data/PuzzlesData.js';
import { ITEMS } from '../data/CluesData.js';

export class PuzzleSystem {
  constructor(inventory, notebook, audioManager, uiManager, onPuzzleSolved) {
    this.inventory = inventory;
    this.notebook = notebook;
    this.audio = audioManager;
    this.ui = uiManager;
    this.onPuzzleSolved = onPuzzleSolved;
    this.solvedIds = new Set();
    this.closeTimer = null;
    this.melodyTimers = [];
  }

  clearTimers() {
    if (this.closeTimer) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
    this.clearMelodyTimers();
  }

  clearMelodyTimers() {
    this.melodyTimers.forEach((id) => clearTimeout(id));
    this.melodyTimers = [];
  }

  reset() {
    this.clearTimers();
    this.solvedIds.clear();
  }

  isSolved(id) {
    return this.solvedIds.has(id);
  }

  loadSolved(arr = []) {
    this.solvedIds = new Set(arr);
  }

  toArray() {
    return Array.from(this.solvedIds);
  }

  openPuzzle(puzzleId) {
    const puzzle = PUZZLES[puzzleId];
    if (!puzzle) return;

    if (this.solvedIds.has(puzzleId)) {
      this.ui.showToast('You have already solved this mechanism.');
      return;
    }

    if (puzzle.requiresItem && !this.inventory.hasItem(puzzle.requiresItem)) {
      this.audio.playLocked();
      const itemName = ITEMS[puzzle.requiresItem]?.name || 'a required item';
      this.ui.showToast(`${itemName} is missing from the center slot.`, 'warning');
      return;
    }

    this.clearTimers();

    document.getElementById('puzzle-title').textContent = puzzle.title;
    document.getElementById('puzzle-desc').textContent = puzzle.description;
    const stage = document.getElementById('puzzle-stage');
    const feedback = document.getElementById('puzzle-feedback');
    stage.innerHTML = '';
    feedback.textContent = '';
    feedback.className = 'puzzle-feedback';

    switch (puzzle.type) {
      case 'audio_sequence':
        this.renderAudioPuzzle(puzzle, stage, feedback);
        break;
      case 'book_arrangement':
        this.renderSequencePuzzle(puzzle, stage, feedback, 'books', 'Confirm Order');
        break;
      case 'combination_lock':
        this.renderComboPuzzle(puzzle, stage, feedback);
        break;
      case 'hidden_object':
        this.renderHiddenObjectPuzzle(puzzle, stage, feedback);
        break;
      case 'photo_reconstruction':
        this.renderPhotoPuzzle(puzzle, stage, feedback);
        break;
      case 'password_lock':
        this.renderPasswordPuzzle(puzzle, stage, feedback);
        break;
      case 'secret_passage':
      case 'ancient_symbols':
        this.renderSequencePuzzle(puzzle, stage, feedback, 'options', 'Activate Mechanism');
        break;
    }

    this.ui.openModal('puzzle-modal');
  }

  completePuzzle(puzzle, feedbackEl) {
    if (this.solvedIds.has(puzzle.id)) return;
    this.clearTimers();
    this.solvedIds.add(puzzle.id);
    this.audio.playPuzzleSuccess();
    feedbackEl.textContent = puzzle.successMessage;
    feedbackEl.className = 'puzzle-feedback success';

    // Lock stage controls so player cannot re-trigger completion during close delay
    const stage = document.getElementById('puzzle-stage');
    stage.querySelectorAll('button, input').forEach((el) => {
      el.disabled = true;
    });

    if (puzzle.rewardItem) this.inventory.addItem(puzzle.rewardItem);
    if (puzzle.rewardItems) puzzle.rewardItems.forEach((id) => this.inventory.addItem(id));
    if (puzzle.rewardClue) this.notebook.addClue(puzzle.rewardClue);

    if (this.onPuzzleSolved) this.onPuzzleSolved(puzzle);

    this.closeTimer = setTimeout(() => {
      this.closeTimer = null;
      this.ui.closeModal('puzzle-modal');
    }, 1400);
  }

  renderAudioPuzzle(puzzle, stage, feedback) {
    const toneButtons = new Map();
    const playBtn = document.createElement('button');
    playBtn.className = 'btn-gold';
    playBtn.textContent = '▶ Play Wax Cylinder Melody';
    playBtn.style.marginBottom = '14px';
    playBtn.onclick = () => {
      this.audio.resume();
      this.clearMelodyTimers();
      toneButtons.forEach((b) => b.classList.remove('active'));
      feedback.className = 'puzzle-feedback';
      feedback.textContent = 'Listening to the wax cylinder...';

      puzzle.sequence.forEach((noteId, idx) => {
        const tone = puzzle.tones.find((t) => t.id === noteId);
        const startTimer = setTimeout(() => {
          this.audio.playTone(tone.freq, 0.35, 'triangle', 0.25);
          const targetBtn = toneButtons.get(noteId);
          if (targetBtn) targetBtn.classList.add('active');
          feedback.textContent = `Wax Cylinder Chime ${idx + 1} / ${puzzle.sequence.length}: ${tone.label}`;
          const endTimer = setTimeout(() => {
            if (targetBtn) targetBtn.classList.remove('active');
          }, 320);
          this.melodyTimers.push(endTimer);
        }, idx * 460);
        this.melodyTimers.push(startTimer);
      });
    };
    stage.appendChild(playBtn);

    const grid = document.createElement('div');
    grid.className = 'puzzle-grid';
    grid.style.gridTemplateColumns = 'repeat(2, 1fr)';
    let input = [];

    puzzle.tones.forEach((tone) => {
      const btn = document.createElement('button');
      btn.className = 'puzzle-tile';
      btn.textContent = tone.label;
      toneButtons.set(tone.id, btn);
      btn.onclick = () => {
        this.audio.resume();
        this.audio.playTone(tone.freq, 0.3, 'triangle', 0.25);
        input.push(tone.id);
        feedback.className = 'puzzle-feedback';
        feedback.textContent = `Entered: ${input.join(' - ')}`;
        if (input.length === puzzle.sequence.length) {
          if (input.every((v, i) => v === puzzle.sequence[i])) {
            this.completePuzzle(puzzle, feedback);
          } else {
            this.audio.playPuzzleFail();
            feedback.textContent = 'Incorrect cadence. Listen again and retry.';
            feedback.className = 'puzzle-feedback error';
            input = [];
          }
        }
      };
      grid.appendChild(btn);
    });
    stage.appendChild(grid);
  }

  renderSequencePuzzle(puzzle, stage, feedback, listKey, btnText) {
    const items = puzzle[listKey];
    let selected = [];

    const grid = document.createElement('div');
    grid.className = 'puzzle-grid';
    grid.style.gridTemplateColumns = 'repeat(2, 1fr)';

    const renderButtons = () => {
      grid.innerHTML = '';
      items.forEach((item) => {
        const idx = selected.indexOf(item.id);
        const btn = document.createElement('button');
        btn.className = `puzzle-tile ${idx !== -1 ? 'active' : ''}`;
        btn.textContent = idx !== -1 ? `${idx + 1}. ${item.label}` : item.label;
        btn.onclick = () => {
          if (idx !== -1) {
            selected = selected.filter((id) => id !== item.id);
          } else {
            selected.push(item.id);
          }
          renderButtons();
        };
        grid.appendChild(btn);
      });
    };
    renderButtons();
    stage.appendChild(grid);

    const submit = document.createElement('button');
    submit.className = 'btn-gold';
    submit.textContent = btnText;
    submit.style.marginTop = '14px';
    submit.onclick = () => {
      if (
        selected.length === puzzle.solution.length &&
        selected.every((v, i) => v === puzzle.solution[i])
      ) {
        this.completePuzzle(puzzle, feedback);
      } else {
        this.audio.playPuzzleFail();
        feedback.textContent = 'The mechanism jams. Check your Detective Notebook for the correct order.';
        feedback.className = 'puzzle-feedback error';
        selected = [];
        renderButtons();
      }
    };
    stage.appendChild(submit);
  }

  renderComboPuzzle(puzzle, stage, feedback) {
    const wrap = document.createElement('div');
    wrap.className = 'code-inputs';
    const input = document.createElement('input');
    input.type = 'text';
    input.maxLength = 4;
    input.placeholder = '0000';
    input.className = 'text-code-input';
    wrap.appendChild(input);
    stage.appendChild(wrap);

    const submitCombo = () => {
      if (input.value.trim() === puzzle.solution) {
        this.completePuzzle(puzzle, feedback);
      } else {
        this.audio.playPuzzleFail();
        feedback.textContent = 'Wrong combination. Recall the year Alistair vanished.';
        feedback.className = 'puzzle-feedback error';
      }
    };

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitCombo();
      }
    });

    const btn = document.createElement('button');
    btn.className = 'btn-gold';
    btn.textContent = 'Unlock Drawer';
    btn.onclick = submitCombo;
    stage.appendChild(btn);
    requestAnimationFrame(() => input.focus());
  }

  renderPasswordPuzzle(puzzle, stage, feedback) {
    const wrap = document.createElement('div');
    wrap.className = 'code-inputs';
    const input = document.createElement('input');
    input.type = 'text';
    input.maxLength = 10;
    input.placeholder = 'ENTER WORD';
    input.className = 'text-code-input';
    wrap.appendChild(input);
    stage.appendChild(wrap);

    const submitPassword = () => {
      if (input.value.trim().toUpperCase() === puzzle.solution) {
        this.completePuzzle(puzzle, feedback);
      } else {
        this.audio.playPuzzleFail();
        feedback.textContent = 'Incorrect cipher word. Check the Dining Room place cards.';
        feedback.className = 'puzzle-feedback error';
      }
    };

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitPassword();
      }
    });

    const btn = document.createElement('button');
    btn.className = 'btn-gold';
    btn.textContent = 'Open Trunk';
    btn.onclick = submitPassword;
    stage.appendChild(btn);
    requestAnimationFrame(() => input.focus());
  }

  renderHiddenObjectPuzzle(puzzle, stage, feedback) {
    const grid = document.createElement('div');
    grid.className = 'puzzle-grid';
    grid.style.gridTemplateColumns = 'repeat(3, 1fr)';
    const foundTargets = new Set();
    const totalTargets = puzzle.objects.filter((o) => o.hasTarget).length;

    puzzle.objects.forEach((obj) => {
      const btn = document.createElement('button');
      btn.className = 'puzzle-tile';
      btn.innerHTML = `<div style="font-size:1.6rem;">${obj.icon}</div><div>${obj.label}</div>`;
      btn.onclick = () => {
        btn.classList.add('active');
        btn.disabled = true;
        feedback.textContent = obj.foundText;
        feedback.className = 'puzzle-feedback';
        if (obj.hasTarget) {
          this.audio.playPickup();
          foundTargets.add(obj.id);
          if (foundTargets.size === totalTargets) {
            this.completePuzzle(puzzle, feedback);
          }
        }
      };
      grid.appendChild(btn);
    });
    stage.appendChild(grid);
  }

  renderPhotoPuzzle(puzzle, stage, feedback) {
    let order = [2, 0, 3, 1]; // Scrambled initial state
    let firstSelected = null;

    const grid = document.createElement('div');
    grid.className = 'puzzle-grid';
    grid.style.gridTemplateColumns = 'repeat(2, 1fr)';

    const draw = () => {
      grid.innerHTML = '';
      order.forEach((tileId, posIdx) => {
        const tile = puzzle.tiles.find((t) => t.id === tileId);
        const btn = document.createElement('button');
        btn.className = `puzzle-tile ${firstSelected === posIdx ? 'active' : ''}`;
        btn.textContent = tile.label;
        btn.onclick = () => {
          if (firstSelected === null) {
            firstSelected = posIdx;
            draw();
          } else {
            [order[firstSelected], order[posIdx]] = [order[posIdx], order[firstSelected]];
            firstSelected = null;
            draw();
            if (order.every((val, idx) => val === idx)) {
              this.completePuzzle(puzzle, feedback);
            }
          }
        };
        grid.appendChild(btn);
      });
    };

    draw();
    stage.appendChild(grid);
  }
}
