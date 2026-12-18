// Mini-Game 3: Chess - Find the Checkmate (Mate in 1)
// Includes a full legal-move & checkmate engine plus 8 procedural Mate-in-1 motifs
// that generate hundreds of verified, unique chess puzzles.
(function () {
  const MAX_TRIES = 3;

  const PIECE_GLYPHS = {
    K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙",
    k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟"
  };

  function isWhite(p) { return p && p === p.toUpperCase(); }
  function isBlack(p) { return p && p === p.toLowerCase(); }
  function pieceColor(p) { return !p ? null : (isWhite(p) ? "w" : "b"); }
  function inBounds(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }

  function createEmptyBoard() {
    const b = [];
    for (let r = 0; r < 8; r++) {
      b.push([null, null, null, null, null, null, null, null]);
    }
    return b;
  }

  function cloneBoard(board) {
    return board.map(function (row) { return row.slice(); });
  }

  function boardKey(board) {
    return board.map(function (row) {
      return row.map(function (c) { return c || "."; }).join("");
    }).join("/");
  }

  function findKing(board, color) {
    const target = color === "w" ? "K" : "k";
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c] === target) return { r: r, c: c };
      }
    }
    return null;
  }

  // Checks if square (sr, sc) is attacked by any piece of `byColor`
  function isSquareAttacked(board, sr, sc, byColor) {
    // Pawns
    const pawnDir = byColor === "w" ? 1 : -1;
    const pawnChar = byColor === "w" ? "P" : "p";
    for (const dc of [-1, 1]) {
      const pr = sr + pawnDir;
      const pc = sc + dc;
      if (inBounds(pr, pc) && board[pr][pc] === pawnChar) return true;
    }

    // Knights
    const knightChar = byColor === "w" ? "N" : "n";
    const knightOffsets = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
    for (const [dr, dc] of knightOffsets) {
      const nr = sr + dr;
      const nc = sc + dc;
      if (inBounds(nr, nc) && board[nr][nc] === knightChar) return true;
    }

    // King
    const kingChar = byColor === "w" ? "K" : "k";
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const kr = sr + dr;
        const kc = sc + dc;
        if (inBounds(kr, kc) && board[kr][kc] === kingChar) return true;
      }
    }

    // Orthogonal sliders (Rook / Queen)
    const rookChar = byColor === "w" ? "R" : "r";
    const queenChar = byColor === "w" ? "Q" : "q";
    for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
      let r = sr + dr;
      let c = sc + dc;
      while (inBounds(r, c)) {
        const p = board[r][c];
        if (p) {
          if (p === rookChar || p === queenChar) return true;
          break;
        }
        r += dr;
        c += dc;
      }
    }

    // Diagonal sliders (Bishop / Queen)
    const bishopChar = byColor === "w" ? "B" : "b";
    for (const [dr, dc] of [[-1,-1],[-1,1],[1,-1],[1,1]]) {
      let r = sr + dr;
      let c = sc + dc;
      while (inBounds(r, c)) {
        const p = board[r][c];
        if (p) {
          if (p === bishopChar || p === queenChar) return true;
          break;
        }
        r += dr;
        c += dc;
      }
    }

    return false;
  }

  function isInCheck(board, color) {
    const king = findKing(board, color);
    if (!king) return false;
    return isSquareAttacked(board, king.r, king.c, color === "w" ? "b" : "w");
  }

  function applyMove(board, move) {
    const next = cloneBoard(board);
    let piece = next[move.fromR][move.fromC];
    next[move.fromR][move.fromC] = null;
    // Auto-promote pawns to Queen on back rank
    if (piece === "P" && move.toR === 0) piece = "Q";
    if (piece === "p" && move.toR === 7) piece = "q";
    next[move.toR][move.toC] = piece;
    return next;
  }

  // Generates all legal moves for `color`
  function getLegalMoves(board, color) {
    const moves = [];
    const opp = color === "w" ? "b" : "w";

    function addIfLegal(fr, fc, tr, tc) {
      const m = { fromR: fr, fromC: fc, toR: tr, toC: tc };
      const next = applyMove(board, m);
      if (!isInCheck(next, color)) {
        moves.push(m);
      }
    }

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p || pieceColor(p) !== color) continue;
        const type = p.toUpperCase();

        if (type === "P") {
          const dir = color === "w" ? -1 : 1;
          const startRow = color === "w" ? 6 : 1;
          if (inBounds(r + dir, c) && !board[r + dir][c]) {
            addIfLegal(r, c, r + dir, c);
            if (r === startRow && !board[r + dir * 2][c]) {
              addIfLegal(r, c, r + dir * 2, c);
            }
          }
          for (const dc of [-1, 1]) {
            const nr = r + dir;
            const nc = c + dc;
            if (inBounds(nr, nc) && board[nr][nc] && pieceColor(board[nr][nc]) === opp) {
              addIfLegal(r, c, nr, nc);
            }
          }
        } else if (type === "N") {
          for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
            const nr = r + dr;
            const nc = c + dc;
            if (inBounds(nr, nc) && pieceColor(board[nr][nc]) !== color) {
              addIfLegal(r, c, nr, nc);
            }
          }
        } else if (type === "K") {
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              if (dr === 0 && dc === 0) continue;
              const nr = r + dr;
              const nc = c + dc;
              if (inBounds(nr, nc) && pieceColor(board[nr][nc]) !== color) {
                addIfLegal(r, c, nr, nc);
              }
            }
          }
        } else {
          const dirs = [];
          if (type === "R" || type === "Q") dirs.push([-1,0],[1,0],[0,-1],[0,1]);
          if (type === "B" || type === "Q") dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
          for (const [dr, dc] of dirs) {
            let nr = r + dr;
            let nc = c + dc;
            while (inBounds(nr, nc)) {
              const target = board[nr][nc];
              if (!target) {
                addIfLegal(r, c, nr, nc);
              } else {
                if (pieceColor(target) === opp) addIfLegal(r, c, nr, nc);
                break;
              }
              nr += dr;
              nc += dc;
            }
          }
        }
      }
    }

    return moves;
  }

  function isCheckmate(board, color) {
    return isInCheck(board, color) && getLegalMoves(board, color).length === 0;
  }

  // Finds all White moves that deliver immediate checkmate
  function findMateInOneMoves(board) {
    const moves = getLegalMoves(board, "w");
    return moves.filter(function (m) {
      return isCheckmate(applyMove(board, m), "b");
    });
  }

  // Mirrors a board horizontally for extra variety
  function mirrorBoard(board) {
    return board.map(function (row) { return row.slice().reverse(); });
  }

  function placeIfEmpty(board, r, c, piece) {
    if (inBounds(r, c) && !board[r][c]) {
      board[r][c] = piece;
      return true;
    }
    return false;
  }

  // Adds 1-3 harmless extra pieces so boards feel like real games and vary widely
  function addFlavorPieces(board, rng, mateMove) {
    const rInt = DailyArcade.randInt;
    const extras = rInt(rng, 1, 3);
    const pool = ["P", "p", "p", "B", "N", "r", "b", "n"];

    for (let i = 0; i < extras; i++) {
      const r = rInt(rng, 2, 6);
      const c = rInt(rng, 0, 7);
      if (board[r][c]) continue;
      if ((r === mateMove.fromR && c === mateMove.fromC) || (r === mateMove.toR && c === mateMove.toC)) continue;

      const piece = pool[rInt(rng, 0, pool.length - 1)];
      if ((piece === "P" || piece === "p") && (r === 0 || r === 7)) continue;

      board[r][c] = piece;
      // Keep the extra piece only if board stays valid & mate count stays clean (1-2)
      if (isInCheck(board, "w") || isInCheck(board, "b")) {
        board[r][c] = null;
        continue;
      }
      const mates = findMateInOneMoves(board);
      if (mates.length === 0 || mates.length > 2) {
        board[r][c] = null;
      }
    }
  }

  // Procedurally generates a verified Mate-in-1 puzzle from 6 distinct chess motifs
  function generatePuzzle(rng) {
    const rInt = DailyArcade.randInt;

    for (let attempt = 0; attempt < 250; attempt++) {
      const motif = rInt(rng, 0, 5);
      let b = createEmptyBoard();
      let motifName = "";

      if (motif === 0) {
        // Back-rank mate (Rook or Queen)
        motifName = "Back-Rank Mate";
        const kc = rInt(rng, 5, 7);
        b[0][kc] = "k";
        for (let dc = -1; dc <= 1; dc++) {
          placeIfEmpty(b, 1, kc + dc, "p");
        }
        const attacker = rng() < 0.7 ? "R" : "Q";
        const ac = rInt(rng, 0, 3);
        const ar = rInt(rng, 2, 7);
        b[ar][ac] = attacker;
        // White King safely on bottom rank
        const wkc = rInt(rng, 4, 7);
        b[7][wkc] = "K";
        placeIfEmpty(b, 6, wkc, "P");
        if (rng() < 0.5) placeIfEmpty(b, 6, wkc - 1, "P");
      } else if (motif === 1) {
        // Queen kiss mate supported by White King or Bishop or Knight
        motifName = "Supported Queen Mate";
        const kc = rInt(rng, 2, 6);
        b[0][kc] = "k";
        if (rng() < 0.5) {
          // Supported by White King on row 2
          b[2][kc] = "K";
          const qr = rInt(rng, 3, 6);
          const qc = rInt(rng, 0, 7);
          if (qc !== kc) b[qr][qc] = "Q";
        } else {
          // Supported by White Bishop on diagonal
          const diagShift = rng() < 0.5 ? -1 : 1;
          const dist = rInt(rng, 2, 4);
          const br = 1 + dist;
          const bc = kc + diagShift * dist;
          if (!inBounds(br, bc)) continue;
          b[br][bc] = "B";
          placeIfEmpty(b, 0, kc - 1, "r");
          placeIfEmpty(b, 0, kc + 1, "b");
          const qr = rInt(rng, 3, 6);
          const qc = kc;
          if (!b[qr][qc]) b[qr][qc] = "Q";
          b[7][rInt(rng, 0, 7)] = "K";
        }
      } else if (motif === 2) {
        // Ladder Mate (two Rooks or Rook + Queen)
        motifName = "Ladder Mate";
        const kc = rInt(rng, 2, 6);
        b[0][kc] = "k";
        const r1c = kc <= 3 ? 7 : 0;
        b[1][r1c] = "R";
        const r2c = r1c === 7 ? rInt(rng, 4, 6) : rInt(rng, 1, 3);
        const r2r = rInt(rng, 3, 6);
        b[r2r][r2c] = rng() < 0.75 ? "R" : "Q";
        b[7][rInt(rng, 0, 7)] = "K";
      } else if (motif === 3) {
        // Smothered Knight Mate in corner
        motifName = "Smothered Mate";
        b[0][7] = "k";
        b[0][6] = "r";
        b[1][7] = "p";
        b[1][6] = "p";
        // Knight needs to land on (1, 5) or (2, 6)
        const targets = [[1, 5], [2, 6]];
        const t = targets[rInt(rng, 0, 1)];
        const knightStarts = [
          [t[0] + 2, t[1] - 1], [t[0] + 2, t[1] + 1],
          [t[0] + 1, t[1] - 2], [t[0] + 1, t[1] + 2]
        ].filter(function (pos) { return inBounds(pos[0], pos[1]) && !b[pos[0]][pos[1]]; });
        if (knightStarts.length === 0) continue;
        const start = knightStarts[rInt(rng, 0, knightStarts.length - 1)];
        b[start[0]][start[1]] = "N";
        b[7][rInt(rng, 0, 5)] = "K";
      } else if (motif === 4) {
        // Arabian Mate (Rook + Knight in corner: Rh7#)
        motifName = "Arabian Mate";
        b[0][7] = "k";
        b[2][5] = "N";
        const rc = rInt(rng, 0, 4);
        b[1][rc] = "R";
        b[7][rInt(rng, 0, 5)] = "K";
      } else {
        // Anastasia's Mate (Knight guards escape squares on g-file, Rook swings to h-file)
        motifName = "Anastasia's Mate";
        const kr = rInt(rng, 1, 4);
        b[kr][7] = "k";
        b[kr][6] = "p";
        b[kr][4] = "N";
        const rr = rInt(rng, kr + 2, 7);
        const rc = rInt(rng, 0, 5);
        b[rr][rc] = rng() < 0.7 ? "R" : "Q";
        b[7][rInt(rng, 0, 3)] = "K";
      }

      if (rng() < 0.5) {
        b = mirrorBoard(b);
      }

      // Strict engine verification
      const wk = findKing(b, "w");
      const bk = findKing(b, "b");
      if (!wk || !bk) continue;
      if (Math.abs(wk.r - bk.r) <= 1 && Math.abs(wk.c - bk.c) <= 1) continue;
      if (isInCheck(b, "w") || isInCheck(b, "b")) continue;

      const mates = findMateInOneMoves(b);
      if (mates.length >= 1 && mates.length <= 2) {
        addFlavorPieces(b, rng, mates[0]);
        const finalMates = findMateInOneMoves(b);
        if (finalMates.length >= 1 && finalMates.length <= 2 && !isInCheck(b, "w") && !isInCheck(b, "b")) {
          return {
            board: b,
            motif: motifName,
            solution: finalMates[0]
          };
        }
      }
    }

    // Guaranteed fallback back-rank mate
    const fb = createEmptyBoard();
    fb[0][6] = "k"; fb[1][5] = "p"; fb[1][6] = "p"; fb[1][7] = "p";
    fb[7][4] = "R"; fb[7][6] = "K"; fb[6][6] = "P";
    return { board: fb, motif: "Back-Rank Mate", solution: { fromR: 7, fromC: 4, toR: 0, toC: 4 } };
  }

  function squareName(r, c) {
    return "abcdefgh"[c] + (8 - r);
  }

  function mount(container, options) {
    const puzzle = generatePuzzle(options.rng);
    const startKey = boardKey(puzzle.board);

    let displayBoard = cloneBoard(puzzle.board);
    let selected = null;
    let legalTargets = [];
    let triesLeft = MAX_TRIES;
    let finished = false;
    let won = false;
    let hintSquare = null;
    let lastMove = null;

    if (options.savedState && options.savedState.startKey === startKey) {
      triesLeft = options.savedState.triesLeft;
      finished = Boolean(options.savedState.finished);
      won = Boolean(options.savedState.won);
      if (finished && won && options.savedState.winningMove) {
        displayBoard = applyMove(puzzle.board, options.savedState.winningMove);
        lastMove = options.savedState.winningMove;
      }
    }

    const wrapper = document.createElement("div");
    wrapper.className = "chess-wrap";

    const statusEl = document.createElement("p");
    statusEl.className = "game-status";

    const boardEl = document.createElement("div");
    boardEl.className = "chess-board";

    const footerEl = document.createElement("div");
    footerEl.className = "game-footer chess-footer";

    wrapper.appendChild(statusEl);
    wrapper.appendChild(boardEl);
    wrapper.appendChild(footerEl);
    container.appendChild(wrapper);

    function setMessage(msg) {
      statusEl.textContent = msg;
    }

    function save(winningMove) {
      options.onSave({
        startKey: startKey,
        triesLeft: triesLeft,
        finished: finished,
        won: won,
        winningMove: winningMove || null
      });
    }

    function render() {
      boardEl.innerHTML = "";
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const sq = document.createElement("button");
          sq.type = "button";
          const isDark = (r + c) % 2 === 1;
          const isSel = selected && selected.r === r && selected.c === c;
          const isTarget = legalTargets.some(function (m) { return m.toR === r && m.toC === c; });
          const isHint = hintSquare && hintSquare.r === r && hintSquare.c === c;
          const isLast = lastMove && ((lastMove.fromR === r && lastMove.fromC === c) || (lastMove.toR === r && lastMove.toC === c));
          const piece = displayBoard[r][c];

          sq.className = "chess-sq " + (isDark ? "dark" : "light") +
            (isSel ? " selected" : "") +
            (isTarget ? " target" : "") +
            (isHint ? " hint-sq" : "") +
            (isLast ? (won ? " mate-sq" : " last-sq") : "");

          if (piece) {
            const span = document.createElement("span");
            span.className = "chess-piece " + (isWhite(piece) ? "white-piece" : "black-piece");
            span.textContent = PIECE_GLYPHS[piece];
            sq.appendChild(span);
          }

          sq.addEventListener("click", function () {
            onSquareClick(r, c);
          });
          boardEl.appendChild(sq);
        }
      }

      footerEl.innerHTML = "";
      if (!finished) {
        const hintBtn = document.createElement("button");
        hintBtn.type = "button";
        hintBtn.className = "secondary-btn subtle-btn";
        hintBtn.textContent = "Hint";
        hintBtn.addEventListener("click", function () {
          hintSquare = { r: puzzle.solution.fromR, c: puzzle.solution.fromC };
          setMessage("Hint: Move the highlighted White piece (" + puzzle.motif + ").");
          render();
        });
        footerEl.appendChild(hintBtn);
      } else if (options.mode === "practice") {
        const nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "secondary-btn";
        nextBtn.textContent = "Next Checkmate";
        nextBtn.addEventListener("click", function () {
          options.onNewPractice();
        });
        footerEl.appendChild(nextBtn);
      }
    }

    function onSquareClick(r, c) {
      if (finished) return;

      // If clicking a legal destination of the selected piece, execute the move
      const chosen = legalTargets.find(function (m) { return m.toR === r && m.toC === c; });
      if (chosen) {
        const nextBoard = applyMove(puzzle.board, chosen);
        selected = null;
        legalTargets = [];
        hintSquare = null;

        if (isCheckmate(nextBoard, "b")) {
          displayBoard = nextBoard;
          lastMove = chosen;
          finished = true;
          won = true;
          setMessage("Checkmate! (" + squareName(chosen.fromR, chosen.fromC) + " -> " + squareName(chosen.toR, chosen.toC) + ")");
          save(chosen);
          render();
          options.onComplete({ won: true, summary: "Mate" });
          return;
        }

        triesLeft = triesLeft - 1;
        if (triesLeft <= 0) {
          displayBoard = applyMove(puzzle.board, puzzle.solution);
          lastMove = puzzle.solution;
          finished = true;
          won = false;
          setMessage("Out of tries! Mate was " + squareName(puzzle.solution.fromR, puzzle.solution.fromC) + " -> " + squareName(puzzle.solution.toR, puzzle.solution.toC) + ".");
          save(null);
          render();
          options.onComplete({ won: false, summary: "Failed" });
          return;
        }

        setMessage("Not checkmate! " + triesLeft + (triesLeft === 1 ? " try" : " tries") + " left.");
        save(null);
        render();
        return;
      }

      // Otherwise select a White piece
      const piece = displayBoard[r][c];
      if (piece && isWhite(piece)) {
        selected = { r: r, c: c };
        legalTargets = getLegalMoves(puzzle.board, "w").filter(function (m) {
          return m.fromR === r && m.fromC === c;
        });
        render();
      } else {
        selected = null;
        legalTargets = [];
        render();
      }
    }

    if (finished) {
      setMessage(won
        ? "Solved today's Checkmate! (" + puzzle.motif + ")"
        : "Today's Checkmate ended. Solution: " + squareName(puzzle.solution.fromR, puzzle.solution.fromC) + " -> " + squareName(puzzle.solution.toR, puzzle.solution.toC));
    } else {
      setMessage((options.mode === "daily" ? "Daily Checkmate (" + options.dateKey + ")" : "Practice Checkmate") + " · White to move, Mate in 1 (" + triesLeft + " tries)");
    }

    render();
  }

  DailyArcade.registerGame({
    id: "chess",
    name: "Checkmate",
    generatePuzzle: generatePuzzle,
    findMateInOneMoves: findMateInOneMoves,
    isCheckmate: isCheckmate,
    boardKey: boardKey,
    mount: mount
  });
})();
