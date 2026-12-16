export const INTRO_TEXT = `The rain has not stopped since dusk. In your coat pocket rests an unsigned letter bearing a black wax seal—summoning you to Blackwood Manor, twenty years to the night since Lord Alistair Blackwood vanished inside his own locked study. The estate faces demolition at dawn. Step inside, gather every fragment of truth, and uncover what the walls have guarded for two decades.`;

export const MISSIONS = [
  { id: 'm1', text: 'Examine the anonymous letter on the Main Entrance pedestal.' },
  { id: 'm2', text: 'Investigate the Living Room and solve the Gramophone puzzle for the Library Key.' },
  { id: 'm3', text: 'Unlock the Library, read the Ledger, and solve the Book Arrangement puzzle.' },
  { id: 'm4', text: 'Search the Dining Room & Kitchen to unlock the Guest Bedroom and Basement.' },
  { id: 'm5', text: 'Uncover the truth in the Master & Guest Bedrooms, then open the Secret Laboratory.' },
  { id: 'm6', text: 'Solve the Alchemical Floor Hatch and enter the Hidden Underground Room.' }
];

export const ENDINGS = {
  forgotten: {
    tag: 'ENDING I — THE FORGOTTEN ENDING',
    title: 'Left to the Rain',
    text: 'You step back through the heavy oak doors of Blackwood Manor before the full truth is uncovered. At dawn, the demolition crews arrive. Whatever Lord Alistair sealed beneath the floorboards is buried forever beneath splintered mahogany and stone—and the anonymous letter remains unanswered.'
  },
  truth: {
    tag: 'ENDING II — THE TRUTH ENDING',
    title: 'The Horologist’s Sacrifice',
    text: 'Standing before the humming Chronometer Core, you piece together the final confession. Lord Alistair Blackwood never abandoned his family; he sealed himself and his volatile invention beneath the manor to protect them, while his twin brother Julian guarded the secret above. You secure the core and bring the truth to light before dawn.'
  },
  secret: {
    tag: 'ENDING III — THE SECRET ENDING',
    title: 'The Sanctuary Beyond Time',
    text: 'With all three Blackwood Sovereigns, the Chronometer Lens, and every Evidence Board deduction complete, the Sanctuary Seal parts smoothly. Inside a quiet, timeless chamber sits an aged Lord Alistair—alive, waiting for the one detective sharp enough to read his life’s work. He hands you the manor’s true deed: you are the heir to Blackwood’s legacy.'
  }
};
