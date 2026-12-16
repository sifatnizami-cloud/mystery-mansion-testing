export const ROOM_ZONES = [
  { id: 'main_entrance', name: 'Main Entrance', minX: -6, maxX: 6, minZ: -6, maxZ: 6, floor: 'marble', wall: '#1d2430', lightColor: 0xffd28a, lightInt: 1.5 },
  { id: 'living_room', name: 'Living Room', minX: -18, maxX: -6, minZ: -6, maxZ: 6, floor: 'wood', wall: '#2a1815', lightColor: 0xff9e5e, lightInt: 1.4 },
  { id: 'library', name: 'Library', minX: -18, maxX: -6, minZ: -18, maxZ: -6, floor: 'wood', wall: '#1b261d', lightColor: 0xffd28a, lightInt: 1.3 },
  { id: 'dining_room', name: 'Dining Room', minX: 6, maxX: 18, minZ: -6, maxZ: 6, floor: 'wood', wall: '#2b1b22', lightColor: 0xffcc7a, lightInt: 1.4 },
  { id: 'kitchen', name: 'Kitchen', minX: 6, maxX: 18, minZ: -18, maxZ: -6, floor: 'stone', wall: '#22252a', lightColor: 0xd9e4f5, lightInt: 1.3 },
  { id: 'upper_gallery', name: 'Grand Gallery', minX: -6, maxX: 6, minZ: -18, maxZ: -6, floor: 'wood', wall: '#1c2430', lightColor: 0x9eb8db, lightInt: 1.2 },
  { id: 'upper_hallway', name: 'Upper Wing Corridor', minX: -14, maxX: 14, minZ: -22, maxZ: -18, floor: 'wood', wall: '#1c2430', lightColor: 0x9eb8db, lightInt: 1.1 },
  { id: 'master_bedroom', name: 'Master Bedroom', minX: -14, maxX: -2, minZ: -34, maxZ: -22, floor: 'wood', wall: '#281822', lightColor: 0xffb88c, lightInt: 1.3 },
  { id: 'guest_bedroom', name: 'Guest Bedroom', minX: 2, maxX: 14, minZ: -34, maxZ: -22, floor: 'wood', wall: '#19232c', lightColor: 0xb0c9e8, lightInt: 1.2 },
  { id: 'basement', name: 'Basement', minX: 18, maxX: 30, minZ: -18, maxZ: -6, floor: 'stone', wall: 'stone', lightColor: 0x8da3bd, lightInt: 1.0 },
  { id: 'secret_lab', name: 'Secret Laboratory', minX: 18, maxX: 30, minZ: -30, maxZ: -18, floor: 'stone', wall: 'stone', lightColor: 0x6ce5c1, lightInt: 1.3 },
  { id: 'underground_room', name: 'Hidden Underground Room', minX: 18, maxX: 30, minZ: -42, maxZ: -30, floor: 'stone', wall: 'stone', lightColor: 0xe5c16c, lightInt: 1.6 }
];

export const DOORS = [
  { id: 'door_front_exit', x: 0, z: 6, rotY: 0, swingDir: 1, label: 'Front Exit Door (Leave Mansion)', isExit: true, locked: false },
  { id: 'door_living', x: -6, z: 0, rotY: Math.PI / 2, swingDir: 1, label: 'Living Room Door', locked: false },
  { id: 'door_dining', x: 6, z: 0, rotY: Math.PI / 2, swingDir: -1, label: 'Dining Room Door', locked: false },
  { id: 'door_gallery', x: 0, z: -6, rotY: 0, swingDir: 1, label: 'Grand Gallery Door', locked: false },
  { id: 'door_library', x: -12, z: -6, rotY: 0, swingDir: 1, label: 'Library Door', locked: true, requiredKey: 'library_key', roomUnlock: 'library' },
  { id: 'door_kitchen', x: 12, z: -6, rotY: 0, swingDir: 1, label: 'Kitchen Door', locked: false },
  { id: 'door_master', x: -8, z: -22, rotY: 0, swingDir: 1, label: 'Master Bedroom Door', locked: true, requiredKey: 'master_key', roomUnlock: 'master_bedroom' },
  { id: 'door_guest', x: 8, z: -22, rotY: 0, swingDir: 1, label: 'Guest Bedroom Door', locked: true, requiredKey: 'guest_key', roomUnlock: 'guest_bedroom' },
  { id: 'door_basement', x: 18, z: -12, rotY: Math.PI / 2, swingDir: -1, label: 'Basement Door', locked: true, requiredKey: 'basement_key', roomUnlock: 'basement' },
  { id: 'door_secret_lab', x: 24, z: -18, rotY: 0, swingDir: 1, label: 'Secret Laboratory Passage', locked: true, requiredPuzzle: 'basement_passage', roomUnlock: 'secret_lab' },
  { id: 'door_underground', x: 24, z: -30, rotY: 0, swingDir: 1, label: 'Underground Vault Hatch', locked: true, requiredPuzzle: 'lab_symbols', roomUnlock: 'underground_room' }
];
