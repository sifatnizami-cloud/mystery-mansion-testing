import { CLUES, DEDUCTIONS } from '../data/CluesData.js';
import { PUZZLES } from '../data/PuzzlesData.js';
import { ROOM_ZONES } from '../world/rooms/RoomDefinitions.js';

export class EndingScreen {
  static show(endingData, stats, onReturnToMenu) {
    document.getElementById('ending-tag').textContent = endingData.tag;
    document.getElementById('ending-title').textContent = endingData.title;
    document.getElementById('ending-text').textContent = endingData.text;
    document.getElementById('ending-stats').innerHTML = `
      <div>Clues Discovered: <strong>${stats.clues} / ${Object.keys(CLUES).length}</strong></div>
      <div>Puzzles Solved: <strong>${stats.puzzles} / ${Object.keys(PUZZLES).length}</strong></div>
      <div>Deductions Unlocked: <strong>${stats.deductions} / ${DEDUCTIONS.length}</strong></div>
      <div>Rooms Explored: <strong>${stats.rooms} / ${ROOM_ZONES.length}</strong></div>
    `;

    const screen = document.getElementById('ending-screen');
    screen.classList.remove('hidden');
    if (document.pointerLockElement) document.exitPointerLock?.();

    const btn = document.getElementById('btn-ending-menu');
    btn.onclick = () => {
      screen.classList.add('hidden');
      onReturnToMenu();
    };
  }
}
