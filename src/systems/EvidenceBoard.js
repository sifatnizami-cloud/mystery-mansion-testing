import { CLUES, DEDUCTIONS } from '../data/CluesData.js';

export class EvidenceBoard {
  constructor(notebook, uiManager, audioManager, onDeductionUnlocked) {
    this.notebook = notebook;
    this.ui = uiManager;
    this.audio = audioManager;
    this.onDeductionUnlocked = onDeductionUnlocked;

    this.selectedClues = new Set();
    this.unlockedDeductions = [];

    document.getElementById('btn-clear-selection').addEventListener('click', () => {
      this.selectedClues.clear();
      this.render();
    });

    document.getElementById('btn-connect-clues').addEventListener('click', () => {
      this.attemptConnection();
    });

    window.addEventListener('resize', () => {
      const boardModal = document.getElementById('board-modal');
      if (boardModal && !boardModal.classList.contains('hidden')) {
        this.drawThreads();
      }
    });
  }

  reset() {
    this.selectedClues.clear();
    this.unlockedDeductions = [];
  }

  loadDeductions(arr = []) {
    this.unlockedDeductions = [...arr];
  }

  toggleClueSelection(clueId) {
    if (this.selectedClues.has(clueId)) {
      this.selectedClues.delete(clueId);
    } else {
      if (this.selectedClues.size >= 3) {
        this.ui.showToast('You can select at most 3 clues at once.', 'warning');
        return;
      }
      this.selectedClues.add(clueId);
    }
    this.render();
  }

  attemptConnection() {
    if (this.selectedClues.size < 2) {
      this.ui.showToast('Select at least 2 clues to form a deduction.', 'warning');
      return;
    }

    const selected = Array.from(this.selectedClues);
    const match = DEDUCTIONS.find((ded) => {
      if (this.unlockedDeductions.includes(ded.id)) return false;
      return (
        ded.requiredClues.length === selected.length &&
        ded.requiredClues.every((req) => selected.includes(req))
      );
    });

    if (match) {
      this.unlockedDeductions.push(match.id);
      this.selectedClues.clear();
      this.audio.playPuzzleSuccess();
      this.ui.showToast(`Deduction Unlocked: ${match.title}`, 'success');
      this.render();
      if (this.onDeductionUnlocked) this.onDeductionUnlocked(match);
    } else {
      this.audio.playPuzzleFail();
      this.ui.showToast('Those clues do not form a valid connection yet.', 'warning');
    }
  }

  render() {
    const cardsEl = document.getElementById('board-cards');
    const threadsSvg = document.getElementById('board-threads');
    const selInfo = document.getElementById('board-selection-info');
    const dedCount = document.getElementById('board-deductions-count');

    cardsEl.innerHTML = '';
    threadsSvg.innerHTML = '';

    const collected = Array.from(this.notebook.collectedIds).map((id) => CLUES[id]).filter(Boolean);

    if (collected.length === 0) {
      cardsEl.innerHTML = '<p style="color:var(--text-muted);">No clues collected yet. Explore the mansion first.</p>';
    } else {
      collected.forEach((clue) => {
        const isDeduced = this.unlockedDeductions.some((did) => {
          const d = DEDUCTIONS.find((x) => x.id === did);
          return d && d.requiredClues.includes(clue.id);
        });

        const card = document.createElement('div');
        card.className = `board-card ${this.selectedClues.has(clue.id) ? 'selected' : ''} ${isDeduced ? 'deduced' : ''}`;
        card.dataset.clueId = clue.id;
        card.innerHTML = `
          <h4>${clue.title}</h4>
          <p>${clue.summary}</p>
        `;
        card.onclick = () => this.toggleClueSelection(clue.id);
        cardsEl.appendChild(card);
      });
    }

    // Show unlocked deductions summary cards
    this.unlockedDeductions.forEach((did) => {
      const ded = DEDUCTIONS.find((d) => d.id === did);
      if (!ded) return;
      const dCard = document.createElement('div');
      dCard.className = 'board-card deduced';
      dCard.style.background = '#17231c';
      dCard.innerHTML = `
        <h4>✦ ${ded.title}</h4>
        <p style="color:#d6e5dc;">${ded.rewardText}</p>
      `;
      cardsEl.appendChild(dCard);
    });

    selInfo.textContent = `Selected: ${this.selectedClues.size} clue${this.selectedClues.size === 1 ? '' : 's'}`;
    dedCount.textContent = `Deductions Unlocked: ${this.unlockedDeductions.length} / ${DEDUCTIONS.length}`;

    // Draw SVG threads between deduced clues
    requestAnimationFrame(() => this.drawThreads());
  }

  drawThreads() {
    const ws = document.getElementById('board-workspace');
    const cardsEl = document.getElementById('board-cards');
    const threadsSvg = document.getElementById('board-threads');
    if (!ws || !cardsEl || !threadsSvg) return;

    threadsSvg.innerHTML = '';
    const width = Math.max(ws.clientWidth, ws.scrollWidth);
    const height = Math.max(ws.clientHeight, ws.scrollHeight);
    threadsSvg.style.width = `${width}px`;
    threadsSvg.style.height = `${height}px`;
    threadsSvg.setAttribute('viewBox', `0 0 ${width} ${height}`);

    const wsRect = ws.getBoundingClientRect();
    if (wsRect.width === 0 || wsRect.height === 0) return;

    this.unlockedDeductions.forEach((did) => {
      const ded = DEDUCTIONS.find((d) => d.id === did);
      if (!ded) return;
      const points = ded.requiredClues
        .map((cid) => cardsEl.querySelector(`[data-clue-id="${cid}"]`))
        .filter(Boolean)
        .map((el) => {
          const r = el.getBoundingClientRect();
          return {
            x: r.left - (wsRect.left + ws.clientLeft) + ws.scrollLeft + r.width / 2,
            y: r.top - (wsRect.top + ws.clientTop) + ws.scrollTop + r.height / 2
          };
        });

      for (let i = 0; i < points.length - 1; i++) {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', points[i].x);
        line.setAttribute('y1', points[i].y);
        line.setAttribute('x2', points[i + 1].x);
        line.setAttribute('y2', points[i + 1].y);
        line.setAttribute('stroke', '#c9a24d');
        line.setAttribute('stroke-width', '2');
        line.setAttribute('stroke-dasharray', '5,4');
        threadsSvg.appendChild(line);
      }
    });
  }
}
