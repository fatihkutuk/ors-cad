// Draws the circuit board block by block; the whole circuit in one picture is not readable on a phone.
import { drawSchematic } from '../drawing/schematic.js';
import { BOARD_BLOCKS, BOARD_WARNING } from './designer.js';

/** Returns [{ block, name, svg, width, height, labels, boxes }] for every block that has parts. */
export function drawBoard(board, { theme = 'auto', block = null } = {}) {
  const wanted = block ? [block] : Object.keys(BOARD_BLOCKS);
  const sheets = [];
  for (const id of wanted) {
    const refs = board.netlist.components.filter((component) => component.block === id).map((component) => component.ref);
    if (refs.length === 0) {
      continue;
    }
    const drawing = drawSchematic(board.netlist, {
      title: BOARD_BLOCKS[id],
      subtitle: 'Denenmemiş tasarım. Uzman incelemeden üretme.',
      theme,
      showPinNumbers: true,
      refs,
    });
    sheets.push({ block: id, name: BOARD_BLOCKS[id], warning: BOARD_WARNING, ...drawing });
  }
  return sheets;
}
