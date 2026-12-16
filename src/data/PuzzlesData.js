export const PUZZLES = {
  gramophone_audio: {
    id: 'gramophone_audio',
    type: 'audio_sequence',
    title: 'Parlor Gramophone (Audio Clue Puzzle)',
    description: 'Listen to the wax cylinder’s 4-tone chime and replay the exact sequence on the brass keys below.',
    sequence: ['C4', 'G4', 'E4', 'A4'],
    tones: [
      { id: 'C4', label: 'Low Brass (C4)', freq: 261.63 },
      { id: 'E4', label: 'Silver Bell (E4)', freq: 329.63 },
      { id: 'G4', label: 'Oak Chime (G4)', freq: 392.0 },
      { id: 'A4', label: 'High Crystal (A4)', freq: 440.0 }
    ],
    rewardItem: 'library_key',
    rewardClue: 'gramophone_melody',
    successMessage: 'The gramophone horn clicks open, revealing the Ornate Library Key!'
  },
  library_books: {
    id: 'library_books',
    type: 'book_arrangement',
    title: 'Sealed Bookshelf (Book Arrangement Puzzle)',
    description: 'Arrange Lord Blackwood’s four leather volumes in chronological order (1899 → 1906) to unlatch the secret drawer.',
    books: [
      { id: 'vol_3', label: 'Vol. III: Mercury & Glass (1904)' },
      { id: 'vol_1', label: 'Vol. I: Genesis of Brass (1899)' },
      { id: 'vol_4', label: 'Vol. IV: The Final Vault (1906)' },
      { id: 'vol_2', label: 'Vol. II: The Twin Eclipse (1901)' }
    ],
    solution: ['vol_1', 'vol_2', 'vol_3', 'vol_4'],
    rewardItem: 'master_key',
    rewardClue: null,
    successMessage: 'A hidden compartment slides open! You found the Master Suite Key.'
  },
  dining_drawer: {
    id: 'dining_drawer',
    type: 'combination_lock',
    title: 'Mahogany Sideboard (Locked Drawer Puzzle)',
    description: 'Enter the 4-digit year of Lord Alistair’s disappearance to unlock the sideboard drawer.',
    solution: '1906',
    rewardItem: 'guest_key',
    rewardClue: null,
    successMessage: 'The brass tumblers fall into place. Inside lies the Guest Bedroom Key!'
  },
  kitchen_hidden: {
    id: 'kitchen_hidden',
    type: 'hidden_object',
    title: 'Pantry & Hearth (Hidden Object Puzzle)',
    description: 'Search the cluttered Victorian kitchen shelves to recover the Heavy Iron Basement Key and the first Old Coin.',
    objects: [
      { id: 'flour_sack', label: 'Dusty Flour Sack', icon: '🌾', hasTarget: true, foundText: 'Tucked inside the flour sack: Old Coin I (1898)!' },
      { id: 'copper_kettle', label: 'Tarnished Copper Kettle', icon: '🫖', hasTarget: true, foundText: 'Behind the kettle: Heavy Iron Basement Key!' },
      { id: 'spice_jar', label: 'Broken Spice Jar', icon: '🫙', hasTarget: false, foundText: 'Only dried cloves and cobwebs.' },
      { id: 'iron_pan', label: 'Cast Iron Skillet', icon: '🍳', hasTarget: false, foundText: 'Nothing hidden beneath the pan.' },
      { id: 'wine_rack', label: 'Empty Bottle Crate', icon: '🍾', hasTarget: false, foundText: 'Just dusty glass bottles.' },
      { id: 'bread_box', label: 'Tin Bread Box', icon: '🍞', hasTarget: true, foundText: 'A torn note pointing toward the cellar.' }
    ],
    rewardItems: ['basement_key', 'old_coin_1'],
    rewardClue: null,
    successMessage: 'You recovered the Heavy Iron Basement Key and Old Coin I!'
  },
  master_photo: {
    id: 'master_photo',
    type: 'photo_reconstruction',
    title: 'Vanity Frame (Photograph Reconstruction Puzzle)',
    description: 'Click two tiles to swap them and restore the torn portrait of Blackwood Manor’s brothers.',
    tiles: [
      { id: 0, label: 'Top-Left: Alistair', correctIndex: 0 },
      { id: 1, label: 'Top-Right: Julian', correctIndex: 1 },
      { id: 2, label: 'Bottom-Left: Chronometer', correctIndex: 2 },
      { id: 3, label: 'Bottom-Right: 1906 Seal', correctIndex: 3 }
    ],
    rewardItem: 'old_coin_2',
    rewardClue: null,
    successMessage: 'The vanity backing pops loose, revealing Old Coin II (1901)!'
  },
  guest_trunk: {
    id: 'guest_trunk',
    type: 'password_lock',
    title: 'Julian’s Brass Trunk (Password Combination Puzzle)',
    description: 'Enter the 6-letter cipher word from Julian’s place card to open the locked trunk.',
    solution: 'CHRONO',
    rewardItem: 'brass_medallion',
    rewardClue: 'guest_cipher_note',
    successMessage: 'The trunk unlatches! You retrieved the Chronometer Medallion.'
  },
  basement_passage: {
    id: 'basement_passage',
    type: 'secret_passage',
    title: 'Cellar Stone Wall (Secret Passage Puzzle)',
    description: 'Press the three celestial wall medallions in the order recorded by Julian: Moon, Sun, Star.',
    options: [
      { id: 'star', label: '✦ Star' },
      { id: 'moon', label: '☾ Moon' },
      { id: 'sun', label: '☀ Sun' }
    ],
    solution: ['moon', 'sun', 'star'],
    requiresItem: 'brass_medallion',
    rewardItem: null,
    rewardClue: null,
    unlocksRoom: 'secret_lab',
    successMessage: 'Stone gears grind behind the cellar wall—the Secret Laboratory is now open!'
  },
  lab_symbols: {
    id: 'lab_symbols',
    type: 'ancient_symbols',
    title: 'Alchemical Floor Hatch (Ancient Symbol Puzzle)',
    description: 'Align the four elemental seals in the exact order from Lady Eleanor’s diary: Earth, Water, Air, Fire.',
    options: [
      { id: 'fire', label: '🜂 Fire' },
      { id: 'earth', label: '🜃 Earth' },
      { id: 'air', label: '🜁 Air' },
      { id: 'water', label: '🜄 Water' }
    ],
    solution: ['earth', 'water', 'air', 'fire'],
    rewardItem: 'chronometer_lens',
    rewardClue: null,
    unlocksRoom: 'underground_room',
    successMessage: 'The iron hatch unseals! Stairs descend into the Hidden Underground Room.'
  }
};
