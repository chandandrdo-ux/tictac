export type Player = 'X' | 'O';
export type CellValue = Player | '';
export type GameMode = 'bot' | '2p';
export type BotDifficulty = 'easy' | 'smart';
export type RoundOutcome = Player | 'draw';

export interface WinResult {
  winner: Player;
  line: [number, number, number];
}

export const WIN_LINES: ReadonlyArray<[number, number, number]> = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function checkWin(board: ReadonlyArray<CellValue>): WinResult | null {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a] as Player, line };
    }
  }
  return null;
}

function minimax(
  board: CellValue[],
  depth: number,
  isMaximizing: boolean,
): number {
  const win = checkWin(board);
  if (win) {
    return win.winner === 'O' ? 10 - depth : depth - 10;
  }
  if (!board.includes('')) {
    return 0;
  }

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === '') {
        board[i] = 'O';
        best = Math.max(best, minimax(board, depth + 1, false));
        board[i] = '';
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === '') {
        board[i] = 'X';
        best = Math.min(best, minimax(board, depth + 1, true));
        board[i] = '';
      }
    }
    return best;
  }
}

export function chooseBotMove(
  board: ReadonlyArray<CellValue>,
  difficulty: BotDifficulty,
): number | null {
  const emptyIndices: number[] = [];
  for (let i = 0; i < 9; i++) {
    if (board[i] === '') emptyIndices.push(i);
  }
  if (emptyIndices.length === 0) return null;

  if (difficulty === 'easy') {
    return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
  }

  // Smart bot: win immediately -> block immediately -> center if open -> optimal minimax with randomized tie-break
  for (const idx of emptyIndices) {
    const copy = [...board];
    copy[idx] = 'O';
    if (checkWin(copy)?.winner === 'O') return idx;
  }

  for (const idx of emptyIndices) {
    const copy = [...board];
    copy[idx] = 'X';
    if (checkWin(copy)?.winner === 'X') return idx;
  }

  if (board[4] === '') return 4;

  let bestScore = -Infinity;
  let bestMoves: number[] = [];
  const scratch = [...board];

  for (const idx of emptyIndices) {
    scratch[idx] = 'O';
    const score = minimax(scratch, 0, false);
    scratch[idx] = '';
    if (score > bestScore) {
      bestScore = score;
      bestMoves = [idx];
    } else if (score === bestScore) {
      bestMoves.push(idx);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}
