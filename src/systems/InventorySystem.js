import { ITEMS } from '../data/CluesData.js';

export class InventorySystem {
  constructor(uiManager, audioManager) {
    this.ui = uiManager;
    this.audio = audioManager;
    this.items = new Set();
    this.selectedId = null;
  }

  reset() {
    this.items.clear();
    this.selectedId = null;
  }

  addItem(itemId) {
    if (!ITEMS[itemId] || this.items.has(itemId)) return false;
    this.items.add(itemId);
    this.audio.playPickup();
    this.ui.showToast(`Acquired: ${ITEMS[itemId].name}`, 'success');
    return true;
  }

  hasItem(itemId) {
    return this.items.has(itemId);
  }

  getAllItems() {
    return Array.from(this.items).map((id) => ITEMS[id]).filter(Boolean);
  }

  loadFromArray(arr = []) {
    this.items = new Set(arr);
  }

  toArray() {
    return Array.from(this.items);
  }

  render() {
    const grid = document.getElementById('inventory-grid');
    const detail = document.getElementById('inventory-detail');
    const list = this.getAllItems();

    grid.innerHTML = '';
    if (list.length === 0) {
      grid.innerHTML = '<p style="color:var(--text-muted);grid-column:1/-1;">Your satchel is empty.</p>';
      detail.innerHTML = '<p style="color:var(--text-muted);">Collect keys, coins, and special objects inside the mansion.</p>';
      return;
    }

    if (!this.selectedId || !this.items.has(this.selectedId)) {
      this.selectedId = list[0].id;
    }

    list.forEach((item) => {
      const slot = document.createElement('div');
      slot.className = `inv-slot ${item.id === this.selectedId ? 'selected' : ''}`;
      slot.innerHTML = `<div class="inv-icon">${item.icon}</div><div class="inv-name">${item.name}</div>`;
      slot.onclick = () => {
        this.selectedId = item.id;
        this.render();
      };
      grid.appendChild(slot);
    });

    const active = ITEMS[this.selectedId];
    if (active) {
      detail.innerHTML = `
        <h3>${active.icon} ${active.name}</h3>
        <p>${active.description}</p>
      `;
    }
  }
}
