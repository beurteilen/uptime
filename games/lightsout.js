// Mini-Game 6: Lights Out (5x5 grid, generated backwards so 100% guaranteed solvable)
(function () {
  const SIZE = 5;

  function makeEmptyGrid() {
    const g = [];
    for (let r = 0; r < SIZE; r++) g.push(new Array(SIZE).fill(false));
    return g;
  }

  function cloneGrid(grid) {
    return grid.map(function (row) { return row.slice(); });
  }

  function toggleCell(grid, r, c) {
    const offsets = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]];
    for (const [dr, dc] of offsets) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) {
        grid[nr][nc] = !grid[nr][nc];
      }
    }
  }

  function countLit(grid) {
    let n = 0;
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (grid[r][c]) n = n + 1;
      }
    }
    return n;
  }

  function gridKey(grid) {
    return grid.map(function (row) {
      return row.map(function (v) { return v ? "1" : "0"; }).join("");
    }).join("");
  }

  // Starts from all-off and applies 5 to 9 distinct taps -> 100% solvable
  function generatePuzzle(rng) {
    const tapsCount = DailyArcade.randInt(rng, 5, 9);
    const allCells = [];
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        allCells.push([r, c]);
      }
    }

    // Fisher-Yates shuffle
    for (let i = allCells.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = allCells[i];
      allCells[i] = allCells[j];
      allCells[j] = tmp;
    }

    const startGrid = makeEmptyGrid();
    const solutionMask = makeEmptyGrid();
    const chosen = allCells.slice(0, tapsCount);

    for (const [r, c] of chosen) {
      toggleCell(startGrid, r, c);
      solutionMask[r][c] = true;
    }

    return {
      startGrid: startGrid,
      solutionMask: solutionMask,
      par: tapsCount
    };
  }

  function mount(container, options) {
    const puzzle = generatePuzzle(options.rng);
    const startKey = gridKey(puzzle.startGrid);

    let grid = cloneGrid(puzzle.startGrid);
    let remainingSolution = cloneGrid(puzzle.solutionMask);
    let moves = 0;
    let finished = false;
    let hintCell = null;

    if (options.savedState && options.savedState.startKey === startKey) {
      grid = options.savedState.grid || cloneGrid(puzzle.startGrid);
      remainingSolution = options.savedState.remainingSolution || cloneGrid(puzzle.solutionMask);
      moves = options.savedState.moves || 0;
      finished = Boolean(options.savedState.finished);
    }

    const wrapper = document.createElement("div");
    wrapper.className = "lo-wrap";

    const statusEl = document.createElement("p");
    statusEl.className = "game-status";

    const gridEl = document.createElement("div");
    gridEl.className = "lo-grid";

    const footerEl = document.createElement("div");
    footerEl.className = "game-footer lo-footer";

    wrapper.appendChild(statusEl);
    wrapper.appendChild(gridEl);
    wrapper.appendChild(footerEl);
    container.appendChild(wrapper);

    function setMessage(msg) {
      statusEl.textContent = msg;
    }

    function save() {
      options.onSave({
        startKey: startKey,
        grid: grid,
        remainingSolution: remainingSolution,
        moves: moves,
        finished: finished
      });
    }

    function findHint() {
      for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
          if (remainingSolution[r][c]) return [r, c];
        }
      }
      return null;
    }

    function handleTap(r, c) {
      if (finished) return;
      toggleCell(grid, r, c);
      remainingSolution[r][c] = !remainingSolution[r][c];
      moves = moves + 1;
      hintCell = null;

      if (countLit(grid) === 0) {
        finished = true;
        setMessage("All lights out in " + moves + " moves! (Par " + puzzle.par + ")");
        save();
        render();
        options.onComplete({ won: true, summary: moves + " moves" });
        return;
      }

      setMessage("Moves: " + moves + " · Par: " + puzzle.par + " · Lit: " + countLit(grid));
      save();
      render();
    }

    function resetBoard() {
      if (finished) return;
      grid = cloneGrid(puzzle.startGrid);
      remainingSolution = cloneGrid(puzzle.solutionMask);
      moves = 0;
      hintCell = null;
      setMessage("Board reset · Par: " + puzzle.par + " moves");
      save();
      render();
    }

    function render() {
      gridEl.innerHTML = "";
      for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
          const btn = document.createElement("button");
          btn.type = "button";
          const isLit = grid[r][c];
          const isHint = hintCell && hintCell[0] === r && hintCell[1] === c;

          btn.className = "lo-cell" +
            (isLit ? " lit" : "") +
            (isHint ? " hint-sq" : "");
          btn.disabled = finished;
          btn.addEventListener("click", function () {
            handleTap(r, c);
          });
          gridEl.appendChild(btn);
        }
      }

      footerEl.innerHTML = "";
      if (!finished) {
        const hintBtn = document.createElement("button");
        hintBtn.type = "button";
        hintBtn.className = "secondary-btn subtle-btn";
        hintBtn.textContent = "Hint";
        hintBtn.addEventListener("click", function () {
          hintCell = findHint();
          setMessage("Hint: Tap the highlighted tile.");
          render();
        });

        const resetBtn = document.createElement("button");
        resetBtn.type = "button";
        resetBtn.className = "secondary-btn subtle-btn";
        resetBtn.textContent = "Restart";
        resetBtn.addEventListener("click", resetBoard);

        footerEl.appendChild(hintBtn);
        footerEl.appendChild(resetBtn);
      } else if (options.mode === "practice") {
        const nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "secondary-btn";
        nextBtn.textContent = "New Grid";
        nextBtn.addEventListener("click", function () {
          options.onNewPractice();
        });
        footerEl.appendChild(nextBtn);
      }
    }

    if (finished) {
      setMessage("Cleared today's Lights Out in " + moves + " moves! (Par " + puzzle.par + ")");
    } else {
      setMessage((options.mode === "daily" ? "Daily Lights Out (" + options.dateKey + ")" : "Practice Lights Out") + " · Turn all lights off (Par: " + puzzle.par + ")");
    }

    render();
  }

  DailyArcade.registerGame({
    id: "lightsout",
    name: "Lights Out",
    generatePuzzle: generatePuzzle,
    toggleCell: toggleCell,
    countLit: countLit,
    gridKey: gridKey,
    mount: mount
  });
})();
