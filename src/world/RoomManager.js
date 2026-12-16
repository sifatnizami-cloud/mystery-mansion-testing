import { ROOM_ZONES } from './rooms/RoomDefinitions.js';

export class RoomManager {
  constructor(uiManager) {
    this.ui = uiManager;
    this.currentRoomId = 'main_entrance';
    this.unlockedRooms = new Set(['main_entrance']);
  }

  reset() {
    this.currentRoomId = 'main_entrance';
    this.unlockedRooms = new Set(['main_entrance']);
    const startZone = ROOM_ZONES.find((r) => r.id === 'main_entrance');
    if (startZone) this.ui.updateRoomName(startZone.name);
  }

  setCurrentRoom(roomId) {
    const zone = ROOM_ZONES.find((r) => r.id === roomId) || ROOM_ZONES[0];
    if (!zone) return;
    this.currentRoomId = zone.id;
    this.unlockedRooms.add(zone.id);
    this.ui.updateRoomName(zone.name);
  }

  unlockRoom(roomId) {
    if (roomId) this.unlockedRooms.add(roomId);
  }

  loadUnlocked(arr = []) {
    this.unlockedRooms = new Set(['main_entrance']);
    arr.forEach((id) => this.unlockedRooms.add(id));
  }

  toArray() {
    return Array.from(this.unlockedRooms);
  }

  updatePlayerRoom(x, z) {
    const zone = ROOM_ZONES.find(
      (r) => x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ
    );
    if (zone && zone.id !== this.currentRoomId) {
      this.currentRoomId = zone.id;
      this.unlockedRooms.add(zone.id);
      this.ui.updateRoomName(zone.name);
    }
  }
}
