import { MISSIONS, ENDINGS } from '../data/StoryData.js';
import { DEDUCTIONS } from '../data/CluesData.js';
import { PUZZLES } from '../data/PuzzlesData.js';

export class StoryManager {
  constructor(uiManager, audioManager) {
    this.ui = uiManager;
    this.audio = audioManager;
    this.missionIndex = 0;
  }

  getCurrentMission() {
    return MISSIONS[Math.min(this.missionIndex, MISSIONS.length - 1)];
  }

  advanceMission(index) {
    if (index > this.missionIndex) {
      this.missionIndex = index;
      this.ui.updateMission(this.getCurrentMission().text);
      this.ui.showToast(`Objective Updated: ${this.getCurrentMission().text}`, 'success');
    }
  }

  triggerAtmosphericEvent(type) {
    if (type === 'thunder') {
      this.audio.playThunder();
      this.ui.showToast('Thunder rumbles outside Blackwood Manor...');
    } else if (type === 'whisper') {
      this.ui.showToast('A cold draft sweeps through the corridor. A door unlatches in the distance.');
    }
  }

  evaluateEnding({ choice, inventory, notebook, board, puzzles }) {
    if (choice === 'leave') {
      return ENDINGS.forgotten;
    }

    const hasAllCoins =
      inventory.hasItem('old_coin_1') &&
      inventory.hasItem('old_coin_2') &&
      inventory.hasItem('old_coin_3') &&
      inventory.hasItem('chronometer_lens');

    const allDeductions = board.unlockedDeductions.length >= DEDUCTIONS.length;
    const allPuzzles = puzzles.solvedIds.size >= Object.keys(PUZZLES).length;

    if (choice === 'sanctuary' && hasAllCoins && allDeductions && allPuzzles) {
      return ENDINGS.secret;
    }

    return ENDINGS.truth;
  }
}
