// Rotating palette used to auto-assign an avatar color to new team members.
const PALETTE = [
  '#e63946', '#f4a261', '#2a9d8f', '#457b9d',
  '#8338ec', '#ff006e', '#3a86ff', '#06d6a0',
  '#ffbe0b', '#fb5607',
];

export function nextColor(existingCount) {
  return PALETTE[existingCount % PALETTE.length];
}
