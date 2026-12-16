export class UIManager {
  constructor() {
    this.openModals = new Set();
    this.onModalStateChange = null;
    this.onUserCloseModal = null;
    this._confirmHandlers = null;

    document.querySelectorAll('.close-modal').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.close;
        if (id) {
          this.closeModal(id);
          if (this.onUserCloseModal) this.onUserCloseModal();
        }
      });
    });

    const okBtn = document.getElementById('btn-confirm-ok');
    const cancelBtn = document.getElementById('btn-confirm-cancel');
    if (okBtn) {
      okBtn.addEventListener('click', () => {
        const handlers = this._confirmHandlers;
        this._confirmHandlers = null;
        this.closeModal('confirm-modal');
        handlers?.onConfirm?.();
      });
    }
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        const handlers = this._confirmHandlers;
        this._confirmHandlers = null;
        this.closeModal('confirm-modal');
        handlers?.onCancel?.();
        if (this.onUserCloseModal) this.onUserCloseModal();
      });
    }
  }

  isAnyModalOpen() {
    return this.openModals.size > 0;
  }

  openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('hidden');
    this.openModals.add(id);
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    if (this.onModalStateChange) this.onModalStateChange(true, id);
  }

  closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('hidden');
    this.openModals.delete(id);
    if (id === 'confirm-modal' && this._confirmHandlers) {
      const handlers = this._confirmHandlers;
      this._confirmHandlers = null;
      handlers?.onCancel?.();
    }
    if (this.onModalStateChange) this.onModalStateChange(this.isAnyModalOpen(), id);
  }

  closeAllModals() {
    Array.from(this.openModals).forEach((id) => this.closeModal(id));
  }

  showConfirm({ title = 'Confirm', message = '', confirmText = 'Confirm', cancelText = 'Cancel', onConfirm = null, onCancel = null }) {
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-message').textContent = message;
    document.getElementById('btn-confirm-ok').textContent = confirmText;
    document.getElementById('btn-confirm-cancel').textContent = cancelText;
    this._confirmHandlers = { onConfirm, onCancel };
    this.openModal('confirm-modal');
  }

  updatePointerLockHint(visible) {
    const el = document.getElementById('pointer-lock-hint');
    if (el) el.classList.toggle('hidden', !visible);
  }

  showHUD(visible) {
    const hud = document.getElementById('hud');
    const cross = document.getElementById('crosshair');
    if (visible) {
      hud.classList.remove('hidden');
      cross.classList.remove('hidden');
    } else {
      hud.classList.add('hidden');
      cross.classList.add('hidden');
    }
  }

  updateRoomName(name) {
    document.getElementById('current-room-name').textContent = name;
  }

  updateMission(text) {
    document.getElementById('current-mission-text').textContent = text;
  }

  openDocumentReader(title, bodyText) {
    document.getElementById('reader-title').textContent = title;
    document.getElementById('reader-content').textContent = bodyText;
    this.openModal('reader-modal');
  }

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s ease';
      setTimeout(() => toast.remove(), 320);
    }, 3600);
  }
}
