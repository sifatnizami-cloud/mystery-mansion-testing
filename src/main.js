import './styles/main.css';
import { Game } from './core/Game.js';

window.addEventListener('DOMContentLoaded', () => {
  window.__mysteryMansion = new Game();
});
