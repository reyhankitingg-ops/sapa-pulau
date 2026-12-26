import type { AgeTier, BilingualText } from '../../types/game';
import type { NusantaraSceneId } from '../../components/NusantaraBackdrop';

export interface BoatBlockSpec {
  id: string;
  row: number;
  col: number;
  length: 2 | 3;
  orientation: 'h' | 'v';
  kind: 'pinisi' | 'klotok' | 'rakit' | 'peti';
  color: string;
  label: string;
}

export interface SlideBoatLevelSpec {
  id: string;
  ageTier: AgeTier;
  scene: NusantaraSceneId;
  gridSize: 4 | 5 | 6;
  exitRow: number;
  title: BilingualText;
  hint: BilingualText;
  solution: BilingualText;
  blocks: BoatBlockSpec[];
}

export interface SlideBoatHintMove {
  blockId: string;
  delta: number; // +1 or -1 along its axis
}

/**
 * Exact BFS solver for SlideBoatPuzzle.
 * Returns { solvable, minMoves, nextMove } from any board state!
 */
export function solveSlideBoatBoard(
  blocks: readonly BoatBlockSpec[],
  gridSize: number
): { solvable: boolean; minMoves: number; nextMove: SlideBoatHintMove | null } {
  const serialize = (bs: { row: number; col: number }[]) =>
    bs.map((b) => `${b.row},${b.col}`).join('|');

  const startPos = blocks.map((b) => ({ row: b.row, col: b.col }));
  const pinisiIdx = blocks.findIndex((b) => b.id === 'pinisi');
  if (pinisiIdx === -1) return { solvable: false, minMoves: -1, nextMove: null };

  const visited = new Set<string>([serialize(startPos)]);
  const queue: {
    pos: { row: number; col: number }[];
    depth: number;
    firstMove: SlideBoatHintMove | null;
  }[] = [{ pos: startPos, depth: 0, firstMove: null }];

  let expansions = 0;
  while (queue.length > 0 && expansions < 8000) {
    expansions++;
    const cur = queue.shift()!;
    const pinisi = blocks[pinisiIdx];
    const pPos = cur.pos[pinisiIdx];
    if (pPos.col + pinisi.length >= gridSize) {
      return { solvable: true, minMoves: cur.depth, nextMove: cur.firstMove };
    }

    const occ = Array.from({ length: gridSize }, () => Array<number>(gridSize).fill(-1));
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      const bp = cur.pos[i];
      for (let k = 0; k < b.length; k++) {
        const r = b.orientation === 'v' ? bp.row + k : bp.row;
        const c = b.orientation === 'h' ? bp.col + k : bp.col;
        if (r >= 0 && r < gridSize && c >= 0 && c < gridSize) occ[r][c] = i;
      }
    }

    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      const bp = cur.pos[i];
      for (const dir of [-1, 1]) {
        for (let step = 1; step < gridSize; step++) {
          const nr = b.orientation === 'v' ? bp.row + dir * step : bp.row;
          const nc = b.orientation === 'h' ? bp.col + dir * step : bp.col;
          const checkR =
            b.orientation === 'v'
              ? dir > 0
                ? bp.row + b.length - 1 + step
                : bp.row - step
              : bp.row;
          const checkC =
            b.orientation === 'h'
              ? dir > 0
                ? bp.col + b.length - 1 + step
                : bp.col - step
              : bp.col;
          if (checkR < 0 || checkR >= gridSize || checkC < 0 || checkC >= gridSize) break;
          if (occ[checkR][checkC] !== -1) break;

          const nextPos = cur.pos.map((p, idx) => (idx === i ? { row: nr, col: nc } : p));
          const key = serialize(nextPos);
          if (!visited.has(key)) {
            visited.add(key);
            queue.push({
              pos: nextPos,
              depth: cur.depth + 1,
              firstMove: cur.firstMove ?? { blockId: b.id, delta: dir },
            });
          }
        }
      }
    }
  }
  return { solvable: false, minMoves: -1, nextMove: null };
}

export const SLIDE_BOAT_LEVELS: readonly SlideBoatLevelSpec[] = [
  // === AGES 1-2: 2-move friendly harbor (4x4) ===
  {
    id: 'boat-1-2-a',
    ageTier: '1-2',
    scene: 'sulawesi-pinisi',
    gridSize: 4,
    exitRow: 1,
    title: { id: 'Buka Jalan Pinisi!', en: 'Clear Way for Pinisi!' },
    hint: {
      id: 'Geser rakit bambu ke bawah, lalu layarkan Perahu Pinisi merah lurus ke pintu laut!',
      en: 'Slide the bamboo raft down, then sail the red Pinisi ship straight out to sea!',
    },
    solution: {
      id: 'Solusi: 1) Geser rakit bambu ke bawah. 2) Geser Perahu Pinisi merah ke kanan menuju LAUT!',
      en: 'Solution: 1) Slide the bamboo raft down. 2) Sail the red Pinisi right to SEA!',
    },
    blocks: [
      { id: 'pinisi', row: 1, col: 0, length: 2, orientation: 'h', kind: 'pinisi', color: '#D62828', label: 'Pinisi' },
      { id: 'a', row: 0, col: 2, length: 2, orientation: 'v', kind: 'rakit', color: '#C99032', label: 'A' },
    ],
  },

  // === AGES 3-4: 3-move floating market (4x4) ===
  {
    id: 'boat-3-4-a',
    ageTier: '3-4',
    scene: 'kalimantan-river',
    gridSize: 4,
    exitRow: 1,
    title: { id: 'Pasar Terapung!', en: 'Floating Market!' },
    hint: {
      id: 'Geser perahu hijau ke kiri dulu supaya rakit bambu bisa turun membuka jalan!',
      en: 'Slide the green boat left first so the bamboo raft can slide down!',
    },
    solution: {
      id: 'Solusi: 1) Geser perahu hijau ke kiri. 2) Turunkan rakit bambu ke bawah. 3) Layarkan Perahu Pinisi ke LAUT!',
      en: 'Solution: 1) Slide green boat left. 2) Slide bamboo raft down. 3) Sail Pinisi out to SEA!',
    },
    blocks: [
      { id: 'pinisi', row: 1, col: 0, length: 2, orientation: 'h', kind: 'pinisi', color: '#D62828', label: 'Pinisi' },
      { id: 'a', row: 0, col: 2, length: 2, orientation: 'v', kind: 'rakit', color: '#C99032', label: 'A' },
      { id: 'b', row: 2, col: 2, length: 2, orientation: 'h', kind: 'klotok', color: '#2A9D8F', label: 'B' },
    ],
  },

  // === AGES 5-6: Verified 5-move 5x5 Harbor Puzzle (exitRow 1 so length-3 barge clears cleanly!) ===
  {
    id: 'boat-5-6-a',
    ageTier: '5-6',
    scene: 'bali-pura',
    gridSize: 5,
    exitRow: 1,
    title: { id: 'Pelabuhan Nusantara!', en: 'Nusantara Harbor!' },
    hint: {
      id: 'Geser perahu paling bawah ke kiri dulu supaya kapal barang panjang bisa turun memberi jalan!',
      en: 'Slide the bottom boat left first so the long cargo barge can move down out of the way!',
    },
    solution: {
      id: 'Solusi: 1) Geser perahu bawah ke kiri. 2) Turunkan kapal kargo panjang ke bawah. 3) Geser perahu tengah ke kiri lalu turunkan rakit bambu. 4) Pinisi langsung berlayar!',
      en: 'Solution: 1) Slide bottom boat left. 2) Move long barge down. 3) Slide middle boat left & lower bamboo raft. 4) Sail Pinisi out!',
    },
    blocks: [
      { id: 'pinisi', row: 1, col: 0, length: 2, orientation: 'h', kind: 'pinisi', color: '#D62828', label: 'Pinisi' },
      { id: 'a', row: 0, col: 2, length: 2, orientation: 'v', kind: 'rakit', color: '#C99032', label: 'A' },
      { id: 'b', row: 2, col: 1, length: 2, orientation: 'h', kind: 'klotok', color: '#2A9D8F', label: 'B' },
      { id: 'c', row: 1, col: 3, length: 3, orientation: 'v', kind: 'peti', color: '#3A7CA5', label: 'C' },
      { id: 'd', row: 4, col: 2, length: 2, orientation: 'h', kind: 'klotok', color: '#8E6CEF', label: 'D' },
    ],
  },

  // === AGES 7-8: Verified 6x6 Maluku Spice Harbor ===
  {
    id: 'boat-7-8-a',
    ageTier: '7-8',
    scene: 'maluku-ora',
    gridSize: 6,
    exitRow: 2,
    title: { id: 'Dermaga Rempah!', en: 'Spice Harbor!' },
    hint: {
      id: 'Buka ruang di sisi bawah dulu supaya kapal barang di tengah dan kanan bisa turun!',
      en: 'Open space along the bottom first so the vertical barges blocking Pinisi can slide down!',
    },
    solution: {
      id: 'Solusi: Ikuti panah emas berkedip langsung di atas perahu yang harus kamu geser!',
      en: 'Solution: Follow the glowing gold arrow directly on the boat to slide next!',
    },
    blocks: [
      { id: 'pinisi', row: 2, col: 1, length: 2, orientation: 'h', kind: 'pinisi', color: '#D62828', label: 'Pinisi' },
      { id: 'a', row: 0, col: 0, length: 2, orientation: 'h', kind: 'klotok', color: '#2A9D8F', label: 'A' },
      { id: 'b', row: 0, col: 3, length: 3, orientation: 'v', kind: 'rakit', color: '#C99032', label: 'B' },
      { id: 'c', row: 1, col: 0, length: 3, orientation: 'v', kind: 'peti', color: '#8E6CEF', label: 'C' },
      { id: 'd', row: 3, col: 3, length: 2, orientation: 'h', kind: 'klotok', color: '#2980B9', label: 'D' },
      { id: 'e', row: 0, col: 5, length: 3, orientation: 'v', kind: 'peti', color: '#E07A5F', label: 'E' },
      { id: 'f', row: 5, col: 2, length: 3, orientation: 'h', kind: 'rakit', color: '#1F9D8B', label: 'F' },
    ],
  },

  // === AGES 9-10: Verified 6x6 Raja Ampat Harbor Master ===
  {
    id: 'boat-9-10-a',
    ageTier: '9-10',
    scene: 'papua-raja-ampat',
    gridSize: 6,
    exitRow: 2,
    title: { id: 'Pelabuhan Raja Ampat!', en: 'Raja Ampat Harbor!' },
    hint: {
      id: 'Kadang Perahu Pinisi perlu mundur sedikit ke kiri biar kapal vertikal di depannya bisa bergeser!',
      en: 'Sometimes Pinisi needs to back up slightly so vertical ships ahead can clear the lane!',
    },
    solution: {
      id: 'Solusi: Ikuti panah emas berkedip pada perahu — setiap langkah dihitung otomatis ke jalur tercepat!',
      en: 'Solution: Follow the glowing gold arrow on the board — it shows the exact optimal move!',
    },
    blocks: [
      { id: 'pinisi', row: 2, col: 1, length: 2, orientation: 'h', kind: 'pinisi', color: '#D62828', label: 'Pinisi' },
      { id: 'b', row: 0, col: 0, length: 2, orientation: 'h', kind: 'klotok', color: '#E07A5F', label: 'B' },
      { id: 'c', row: 0, col: 3, length: 3, orientation: 'v', kind: 'rakit', color: '#C99032', label: 'C' },
      { id: 'd', row: 1, col: 5, length: 3, orientation: 'v', kind: 'peti', color: '#8E6CEF', label: 'D' },
      { id: 'e', row: 2, col: 0, length: 2, orientation: 'v', kind: 'peti', color: '#2A9D8F', label: 'E' },
      { id: 'g', row: 3, col: 2, length: 2, orientation: 'h', kind: 'klotok', color: '#2980B9', label: 'G' },
      { id: 'f', row: 4, col: 2, length: 2, orientation: 'v', kind: 'peti', color: '#D94E7A', label: 'F' },
      { id: 'h', row: 5, col: 3, length: 3, orientation: 'h', kind: 'rakit', color: '#1F9D8B', label: 'H' },
    ],
  },
];

export function getSlideBoatLevelById(id: string): SlideBoatLevelSpec | undefined {
  return SLIDE_BOAT_LEVELS.find((l) => l.id === id);
}
