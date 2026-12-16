import { CLUES, DEDUCTIONS } from '../data/CluesData.js';
import { PUZZLES } from '../data/PuzzlesData.js';
import { ROOM_ZONES } from '../world/rooms/RoomDefinitions.js';

export class DetectiveNotebook {
  constructor(uiManager, audioManager) {
    this.ui = uiManager;
    this.audio = audioManager;
    this.collectedIds = new Set();
    this.currentTab = 'clues';
    this.selectedClueId = null;
    this.lastStats = null;

    document.querySelectorAll('#notebook-modal .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setActiveTab(btn.dataset.tab);
        this.render(this.lastStats);
      });
    });
  }

  setActiveTab(tab) {
    this.currentTab = tab;
    this.selectedClueId = null;
    document.querySelectorAll('#notebook-modal .tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });
  }

  reset() {
    this.collectedIds.clear();
    this.lastStats = null;
    this.setActiveTab('clues');
  }

  addClue(clueId) {
    if (!CLUES[clueId] || this.collectedIds.has(clueId)) return false;
    this.collectedIds.add(clueId);
    this.audio.playPickup();
    this.ui.showToast(`New Clue Recorded: ${CLUES[clueId].title}`, 'success');
    return true;
  }

  hasClue(clueId) {
    return this.collectedIds.has(clueId);
  }

  getCluesByCategory(cat) {
    return Array.from(this.collectedIds)
      .map((id) => CLUES[id])
      .filter((c) => c && c.category === cat);
  }

  loadFromArray(arr = []) {
    this.collectedIds = new Set(arr);
  }

  toArray() {
    return Array.from(this.collectedIds);
  }

  render(stats = null) {
    if (stats) this.lastStats = stats;
    const effectiveStats = stats || this.lastStats;
    const listEl = document.getElementById('notebook-list');
    const detailEl = document.getElementById('notebook-detail');
    listEl.innerHTML = '';

    if (this.currentTab === 'progress') {
      const totalClues = Object.keys(CLUES).length;
      const totalRooms = ROOM_ZONES.length;
      const totalPuzzles = Object.keys(PUZZLES).length;
      const totalDeductions = DEDUCTIONS.length;
      const found = this.collectedIds.size;
      const rooms = effectiveStats ? effectiveStats.unlockedRooms : 1;
      const puzzles = effectiveStats ? effectiveStats.solvedPuzzles : 0;
      const deductions = effectiveStats ? effectiveStats.deductions : 0;

      listEl.innerHTML = `
        <div class="list-card selected">
          <div class="list-card-title">Case Overview</div>
          <div class="list-card-sub">Blackwood Manor (1926)</div>
        </div>
      `;
      detailEl.innerHTML = `
        <h3>Investigation Progress</h3>
        <p><strong>Clues &amp; Documents Found:</strong> ${found} / ${totalClues}</p>
        <p><strong>Rooms Explored / Unlocked:</strong> ${rooms} / ${totalRooms}</p>
        <p><strong>Puzzles Solved:</strong> ${puzzles} / ${totalPuzzles}</p>
        <p><strong>Evidence Board Deductions:</strong> ${deductions} / ${totalDeductions}</p>
        <div class="detail-quote">Use the Evidence Board (B) to connect related clues. Unlocking all ${totalDeductions} deductions and finding all 3 Old Coins reveals the Secret Ending.</div>
      `;
      return;
    }

    const items = this.getCluesByCategory(this.currentTab);
    if (items.length === 0) {
      listEl.innerHTML = '<p style="color:var(--text-muted);">No entries recorded in this section yet.</p>';
      detailEl.innerHTML = '<p style="color:var(--text-muted);">Explore the mansion and press E on glowing documents, frames, and artifacts.</p>';
      return;
    }

    if (!this.selectedClueId || !items.some((i) => i.id === this.selectedClueId)) {
      this.selectedClueId = items[0].id;
    }

    items.forEach((clue) => {
      const card = document.createElement('div');
      card.className = `list-card ${clue.id === this.selectedClueId ? 'selected' : ''}`;
      card.innerHTML = `
        <div class="list-card-title">${clue.title}</div>
        <div class="list-card-sub">${clue.room}</div>
      `;
      card.onclick = () => {
        this.selectedClueId = clue.id;
        this.render(effectiveStats);
      };
      listEl.appendChild(card);
    });

    const active = CLUES[this.selectedClueId];
    if (active) {
      detailEl.innerHTML = `
        <h3>${active.title}</h3>
        <p style="color:var(--border-gold);font-size:0.84rem;margin-bottom:8px;">Found in: ${active.room}</p>
        <p>${active.summary}</p>
        <div class="detail-quote">${active.content}</div>
      `;
    }
  }
}
