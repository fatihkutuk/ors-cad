// Small drawings for the choice of a character.

const LINES = {
  human:
    '<circle cx="24" cy="9" r="4.5"/><path d="M24 14v15M24 17l-9 9M24 17l9 9M24 29l-5 14M24 29l5 14" stroke-width="4.5"/>',
  robot:
    '<rect x="18" y="4" width="12" height="9" rx="2"/><rect x="17" y="16" width="14" height="12" rx="2"/><path d="M14 18l-3 10M34 18l3 10M20 31l-1 12M28 31l1 12" stroke-width="4"/><path d="M22 8.5h.1M26 8.5h.1" stroke-width="2.4"/>',
  quadruped:
    '<path d="M12 23h21M13 24l-2 17M18 25l1 16M31 25l-2 16M34 24l3 17" stroke-width="4"/><path d="M33 23l6-10M38 13l7 3M12 22l-6-5" stroke-width="4.5"/>',
  design:
    '<path d="M8 41h16M16 41v-9M16 32l8-17M24 15l14 6" stroke-width="4"/><circle cx="16" cy="32" r="3.5"/><circle cx="24" cy="15" r="3.5"/><circle cx="38" cy="21" r="2.5"/>',
};

export const characterPicture = id =>
  `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${LINES[id]}</svg>`;
