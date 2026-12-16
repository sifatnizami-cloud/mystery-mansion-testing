export const CLUES = {
  anonymous_letter: {
    id: 'anonymous_letter',
    title: 'Anonymous Invitation',
    category: 'documents',
    room: 'Main Entrance',
    summary: 'A wax-sealed letter summoning you to Blackwood Manor on the 20th anniversary of Alistair’s disappearance.',
    content: `"Detective,\n\nTwenty years ago tonight, Lord Alistair Blackwood vanished without a trace behind locked oak doors. The police called it abandonment. They never looked beneath the grandfather clock, nor listened to the parlor gramophone.\n\nThe estate will be demolished at dawn. Find the four truths before the bells toll.\n\n— A Friend of Time"`
  },
  clock_inscription: {
    id: 'clock_inscription',
    title: 'Grandfather Clock Inscription',
    category: 'clues',
    room: 'Main Entrance',
    summary: 'Etched inside the pendulum case: "19-06 — When the twin hands met, Julian took the vow."',
    content: 'Scratched into the brass pendulum housing are the numerals 19-06 and a hurried note: "When the twin hands met, Julian took the vow. Check the Living Room hearth."'
  },
  torn_photo_1: {
    id: 'torn_photo_1',
    title: 'Torn Family Photograph (Left Half)',
    category: 'photos',
    room: 'Living Room',
    summary: 'Shows Lord Alistair standing beside another man who looks identical to him.',
    content: 'A sepia-toned portrait torn down the middle. On the back in faded ink: "Alistair & Julian — October 1898. One built the Chronometer; the other swore to guard it."'
  },
  gramophone_melody: {
    id: 'gramophone_melody',
    title: 'Gramophone Cipher Notes',
    category: 'clues',
    room: 'Living Room',
    summary: 'A 4-note chime sequence recorded on a wax cylinder: Low C, High G, Mid E, High A.',
    content: 'The wax cylinder repeats a deliberate 4-chime cadence: C4 - G4 - E4 - A4. Beneath the needle rests a slip of paper: "The Library shelves open to those who order history."'
  },
  library_ledger: {
    id: 'library_ledger',
    title: 'Horologist’s Ledger',
    category: 'documents',
    room: 'Library',
    summary: 'Records shipments of rare brass gears, mercury vials, and four numbered volumes.',
    content: `"Ledger of A. Blackwood (1904–1906):\n- Volume I: Genesis of Brass (1899)\n- Volume II: The Twin Eclipse (1901)\n- Volume III: Mercury & Glass (1904)\n- Volume IV: The Final Vault (1906)\n\nNote: The Dining Room sideboard holds my brother's key. Its lock remembers the year I vanished: 1-9-0-6."`
  },
  dining_guest_list: {
    id: 'dining_guest_list',
    title: 'Final Dinner Place Cards',
    category: 'documents',
    room: 'Dining Room',
    summary: 'Four seats were set on October 14, 1906: Alistair, Julian, Lady Eleanor, and Dr. Graves.',
    content: 'At the head of the table, Alistair’s card has a crimson circle around the year 1906. Beside Julian’s plate lies a cryptic word: "CHRONO".'
  },
  servants_log: {
    id: 'servants_log',
    title: 'Servant’s Kitchen Log',
    category: 'documents',
    room: 'Kitchen',
    summary: 'Mentions footsteps beneath the cellar floor and a hidden brass coin tucked in the flour.',
    content: `"Oct 15, 1906:\nAll staff dismissed at midnight. Before leaving, I heard humming from beneath the wine cellar. Master Alistair dropped one of his three Old Coins near the pantry. The Basement Key was hidden behind the copper kettle."`
  },
  master_diary: {
    id: 'master_diary',
    title: 'Eleanor’s Velvet Diary',
    category: 'documents',
    room: 'Master Bedroom',
    summary: 'Lady Eleanor writes that Alistair did not flee—he sealed himself underground to contain an unstable device.',
    content: `"Oct 14, 1906:\nAlistair begged me to tell the world he vanished. His twin brother Julian agreed to pose as his executor and seal the laboratory. Only the four alchemical elements—Earth, Water, Air, Fire—in that exact order, will unseal the floor vault."`
  },
  guest_cipher_note: {
    id: 'guest_cipher_note',
    title: 'Julian’s Trunk Cipher',
    category: 'clues',
    room: 'Guest Bedroom',
    summary: 'A note reading: "Enter the password CHRONO on my trunk to retrieve the Laboratory Medallion."',
    content: 'Julian’s handwritten reminder: "Should I ever forget, the password is the Greek root of Time: CHRONO. Keep the three stone medallions aligned: Moon, Sun, Star."'
  },
  alchemy_chalkboard: {
    id: 'alchemy_chalkboard',
    title: 'Chalkboard Equations',
    category: 'clues',
    room: 'Secret Laboratory',
    summary: 'Diagrams of the Chronometer Core and the elemental lock sequence: Earth -> Water -> Air -> Fire.',
    content: 'Chalk sketches show a brass sphere suspended in electromagnetic coils. Scrawled beside it: "Sequence for the Underground Hatch: EARTH, WATER, AIR, FIRE. Insert all three Old Coins into the Sanctuary Pedestal to awaken the true archive."'
  },
  vault_confession: {
    id: 'vault_confession',
    title: 'Alistair’s Final Confession',
    category: 'documents',
    room: 'Hidden Underground Room',
    summary: 'The complete truth of October 14, 1906, resting beside the Chronometer Core.',
    content: `"To whoever reaches this vault:\nI did not abandon my family. My Chronometer Core began warping light and sound within the manor. To stop it from tearing the house apart, I sealed the core—and my life's work—beneath the stone.\n\nIf you have gathered the three Coins of Blackwood and deduced every truth, activate the Sanctuary Seal."`
  }
};

export const ITEMS = {
  library_key: {
    id: 'library_key',
    name: 'Ornate Library Key',
    icon: '🗝️',
    description: 'A tarnished brass key engraved with an owl. Unlocks the Library door.'
  },
  guest_key: {
    id: 'guest_key',
    name: 'Guest Bedroom Key',
    icon: '🔑',
    description: 'A slender silver key found in the Dining Room sideboard. Unlocks the Guest Bedroom.'
  },
  basement_key: {
    id: 'basement_key',
    name: 'Heavy Iron Basement Key',
    icon: '🗝️',
    description: 'A cold iron key recovered from the Kitchen. Unlocks the Basement stairwell.'
  },
  master_key: {
    id: 'master_key',
    name: 'Master Suite Key',
    icon: '🔑',
    description: 'An antique gold key hidden behind the Library shelves. Unlocks the Master Bedroom.'
  },
  brass_medallion: {
    id: 'brass_medallion',
    name: 'Chronometer Medallion',
    icon: '⚙️',
    description: 'A heavy engraved disc from Julian’s trunk. Needed to unseal the Basement passage.'
  },
  old_coin_1: {
    id: 'old_coin_1',
    name: 'Old Coin I (1898)',
    icon: '🪙',
    description: 'First of the three Blackwood family sovereigns. Found in the Kitchen.'
  },
  old_coin_2: {
    id: 'old_coin_2',
    name: 'Old Coin II (1901)',
    icon: '🪙',
    description: 'Second Blackwood sovereign. Found inside the Master Bedroom vanity.'
  },
  old_coin_3: {
    id: 'old_coin_3',
    name: 'Old Coin III (1906)',
    icon: '🪙',
    description: 'Third Blackwood sovereign. Hidden inside the Secret Laboratory desk.'
  },
  chronometer_lens: {
    id: 'chronometer_lens',
    name: 'Chronometer Crystal Lens',
    icon: '🔮',
    description: 'A refracting quartz lens that reveals Alistair’s hidden archive in the Underground Room.'
  }
};

export const DEDUCTIONS = [
  {
    id: 'deduction_twins',
    title: 'Deduction I: The Twin Brother’s Pact',
    requiredClues: ['anonymous_letter', 'clock_inscription', 'torn_photo_1'],
    rewardText: 'Alistair had an identical twin brother, Julian, who helped stage the disappearance in 1906. The number 1906 is key to the Dining Room sideboard.',
    unlocksClue: null
  },
  {
    id: 'deduction_dining_cipher',
    title: 'Deduction II: The Guest Room Cipher',
    requiredClues: ['library_ledger', 'dining_guest_list'],
    rewardText: 'Julian’s place card and the ledger confirm the trunk password is "CHRONO" and the Library books must be ordered I → II → III → IV.',
    unlocksClue: null
  },
  {
    id: 'deduction_underground',
    title: 'Deduction III: Beneath the Cellar',
    requiredClues: ['servants_log', 'master_diary', 'guest_cipher_note'],
    rewardText: 'Eleanor’s diary and the servant’s log prove Alistair sealed himself beneath the Basement. Align Moon → Sun → Star on the Basement wall.',
    unlocksClue: null
  },
  {
    id: 'deduction_sanctuary',
    title: 'Deduction IV: The Three Coins of Time',
    requiredClues: ['alchemy_chalkboard', 'vault_confession'],
    rewardText: 'Combining the Chronometer equations with Alistair’s confession reveals how to trigger the Secret Sanctuary Ending using all 3 Old Coins.',
    unlocksClue: null
  }
];
