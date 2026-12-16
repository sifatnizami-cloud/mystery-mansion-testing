const SAVE_KEY = 'mystery_mansion_save_v1';
const SETTINGS_KEY = 'mystery_mansion_settings_v1';

export class SaveManager {
  static hasSave() {
    return Boolean(localStorage.getItem(SAVE_KEY));
  }

  static saveGame(state) {
    try {
      const payload = {
        timestamp: Date.now(),
        playerPos: state.playerPos,
        currentRoom: state.currentRoom,
        unlockedRooms: state.unlockedRooms,
        collectedClues: state.collectedClues,
        inventory: state.inventory,
        solvedPuzzles: state.solvedPuzzles,
        deductions: state.deductions,
        missionIndex: state.missionIndex,
        openedDoors: state.openedDoors
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      return true;
    } catch (e) {
      console.warn('Save failed:', e);
      return false;
    }
  }

  static loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  static clearSave() {
    localStorage.removeItem(SAVE_KEY);
  }

  static saveSettings(settings) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }

  static loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      return raw
        ? JSON.parse(raw)
        : { masterVol: 0.7, musicVol: 0.5, sfxVol: 0.8, sensitivity: 1.0, quality: 'medium' };
    } catch {
      return { masterVol: 0.7, musicVol: 0.5, sfxVol: 0.8, sensitivity: 1.0, quality: 'medium' };
    }
  }
}
