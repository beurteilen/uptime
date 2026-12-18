// Mini-Game 5: Minesweeper (8x8 grid, 10 mines, safe first tap, flood-fill & flag mode)
(function () {
  const ROWS = 8;
  const COLS = 8;
  const MINES = 10;

  function inBounds(r, c) {
    return r >= 0 && r < ROWS && c >= 0 && c < COLS;
  }

  function neighbors(r, c) {
    const list = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        if (inBounds(r + dr, c + dc)) list.push([r + dr, c + dc]);
      }
    }
    return list;
  }

  // Builds an 8x8 minefield keeping (safeR, safeC) and its neighbors mine-free
  function buildBoard(rng, safeR, safeC) {
    const mines = [];
    for (let r = 0; r < ROWS; r++) {
      mines.push(new Array(COLS).fill(false));
    }

    const candidates = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) continue;
        candidates.push([r, c]);
      }
    }

    // Fisher-Yates shuffle using seeded RNG
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = candidates[i];
      candidates[i] = candidates[j];
      candidates[j] = tmp;
    }

    for (let i = 0; i < MINES && i < candidates.length; i++) {
      mines[candidates[i][0]][candidates[i][1]] = true;
    }

    // Compute adjacent mine counts
    const counts = [];
    for (let r = 0; r < ROWS; r++) {
      counts.push(new Array(COLS).fill(0));
      for (let c = 0; c < COLS; c++) {
        if (mines[r][c]) {
          counts[r][c] = -1;
        } else {
          let n = 0;
          for (const [nr, nc] of neighbors(r, c)) {
            if (mines[nr][nc]) n = n + 1;
          }
          counts[r][c] = n;
        }
      }
    }

    return { mines: mines, counts: counts };
  }

  function makeBoolGrid() {
    const g = [];
    for (let r = 0; r < ROWS; r++) g.push(new Array(COLS).fill(false));
    return g;
  }

  function mount(container, options) {
    const boardSeed = Math.floor(options.rng() * 1e9);

    let board = null;
    let revealed = makeBoolGrid();
    let flagged = makeBoolGrid();
    let flagMode = false;
    let finished = false;
    let won = false;
    let hitCell = null;

    if (options.savedState && options.savedState.boardSeed === boardSeed) {
      board = options.savedState.board || null;
      revealed = options.savedState.revealed || makeBoolGrid();
      flagged = options.savedState.flagged || makeBoolGrid();
      finished = Boolean(options.savedState.finished);
      won = Boolean(options.savedState.won);
      hitCell = options.savedState.hitCell || null;
    }

    const wrapper = document.createElement("div");
    wrapper.className = "ms-wrap";

    const statusEl = document.createElement("p");
    statusEl.className = "game-status";

    const barEl = document.createElement("div");
    barEl.className = "ms-bar";

    const mineCountEl = document.createElement("span");
    mineCountEl.className = "hint";

    const toolBtn = document.createElement("button");
    toolBtn.type = "button";
    toolBtn.className = "mode-btn";

    barEl.appendChild(mineCountEl);
    barEl.appendChild(toolBtn);

    const gridEl = document.createElement("div");
    gridEl.className = "ms-grid";

    const footerEl = document.createElement("div");
    footerEl.className = "game-footer";

    wrapper.appendChild(statusEl);
    wrapper.appendChild(barEl);
    wrapper.appendChild(gridEl);
    wrapper.appendChild(footerEl);
    container.appendChild(wrapper);

    function setMessage(msg) {
      statusEl.textContent = msg;
    }

    function countFlags() {
      let n = 0;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (flagged[r][c]) n = n + 1;
        }
      }
      return n;
    }

    function countRevealed() {
      let n = 0;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (revealed[r][c]) n = n + 1;
        }
      }
      return n;
    }

    function save() {
      options.onSave({
        boardSeed: boardSeed,
        board: board,
        revealed: revealed,
        flagged: flagged,
        finished: finished,
        won: won,
        hitCell: hitCell
      });
    }

    function floodReveal(startR, startC) {
      const queue = [[startR, startC]];
      while (queue.length > 0) {
        const [r, c] = queue.shift();
        if (revealed[r][c] || flagged[r][c]) continue;
        revealed[r][c] = true;
        if (board.counts[r][c] === 0) {
          for (const [nr, nc] of neighbors(r, c)) {
            if (!revealed[nr][nc] && !flagged[nr][nc]) {
              queue.push([nr, nc]);
            }
          }
        }
      }
    }

    function checkWin() {
      if (countRevealed() === ROWS * COLS - MINES) {
        finished = true;
        won = true;
        // Auto-flag remaining mines on win
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            if (board.mines[r][c]) flagged[r][c] = true;
          }
        }
        setMessage("Minefield cleared! All " + MINES + " mines avoided.");
        save();
        render();
        options.onComplete({ won: true, summary: "Cleared" });
        return true;
      }
      return false;
    }

    function triggerLoss(r, c) {
      finished = true;
      won = false;
      hitCell = [r, c];
      // Reveal all mines
      for (let rr = 0; rr < ROWS; rr++) {
        for (let cc = 0; cc < COLS; cc++) {
          if (board.mines[rr][cc]) revealed[rr][cc] = true;
        }
      }
      setMessage("Boom! You hit a mine.");
      save();
      render();
      options.onComplete({ won: false, summary: "Boom" });
    }

    function digCell(r, c) {
      if (finished || flagged[r][c]) return;

      if (!board) {
        board = buildBoard(DailyArcade.createRng(boardSeed), r, c);
      }

      if (revealed[r][c]) {
        // Chord: if surrounding flags match the cell's number, open remaining neighbors
        const need = board.counts[r][c];
        if (need > 0) {
          let adjFlags = 0;
          for (const [nr, nc] of neighbors(r, c)) {
            if (flagged[nr][nc]) adjFlags = adjFlags + 1;
          }
          if (adjFlags === need) {
            for (const [nr, nc] of neighbors(r, c)) {
              if (!revealed[nr][nc] && !flagged[nr][nc]) {
                if (board.mines[nr][nc]) {
                  triggerLoss(nr, nc);
                  return;
                }
                floodReveal(nr, nc);
              }
            }
            if (!checkWin()) {
              save();
              render();
            }
          }
        }
        return;
      }

      if (board.mines[r][c]) {
        triggerLoss(r, c);
        return;
      }

      floodReveal(r, c);
      if (!checkWin()) {
        save();
        render();
      }
    }

    function toggleFlag(r, c) {
      if (finished || revealed[r][c]) return;
      flagged[r][c] = !flagged[r][c];
      save();
      render();
    }

    toolBtn.addEventListener("click", function () {
      flagMode = !flagMode;
      render();
    });

    function render() {
      const remaining = MINES - countFlags();
      mineCountEl.textContent = "Mines left: " + remaining;
      toolBtn.textContent = flagMode ? "Mode: Flag 🚩" : "Mode: Dig ⛏️";
      toolBtn.className = "mode-btn" + (flagMode ? " active" : "");

      gridEl.innerHTML = "";
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const btn = document.createElement("button");
          btn.type = "button";
          const isRev = revealed[r][c];
          const isFlag = flagged[r][c];
          const isHit = hitCell && hitCell[0] === r && hitCell[1] === c;

          let cls = "ms-cell";
          let label = "";

          if (isRev) {
            cls += " open";
            if (board && board.mines[r][c]) {
              cls += isHit ? " boom" : " mine";
              label = "💣";
            } else if (board && board.counts[r][c] > 0) {
              cls += " n" + board.counts[r][c];
              label = String(board.counts[r][c]);
            }
          } else if (isFlag) {
            cls += " flagged";
            label = "🚩";
          }

          btn.className = cls;
          btn.textContent = label;
          btn.addEventListener("click", function () {
            if (flagMode) toggleFlag(r, c);
            else digCell(r, c);
          });
          btn.addEventListener("contextmenu", function (e) {
            e.preventDefault();
            toggleFlag(r, c);
          });
          gridEl.appendChild(btn);
        }
      }

      footerEl.innerHTML = "";
      if (finished && options.mode === "practice") {
        const nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "secondary-btn";
        nextBtn.textContent = "New Minefield";
        nextBtn.addEventListener("click", function () {
          options.onNewPractice();
        });
        footerEl.appendChild(nextBtn);
      }
    }

    if (finished) {
      setMessage(won ? "Cleared today's Minesweeper!" : "Today's Minesweeper ended.");
    } else {
      setMessage((options.mode === "daily" ? "Daily Minesweeper (" + options.dateKey + ")" : "Practice Minesweeper") + " · Clear all safe tiles (first tap is always safe)");
    }

    render();
  }

  DailyArcade.registerGame({
    id: "minesweeper",
    name: "Minesweeper",
    buildBoard: buildBoard,
    mount: mount
  });
})();
