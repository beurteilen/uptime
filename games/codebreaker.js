// Mini-Game 4: Codebreaker (Mastermind)
// 4 slots, 6 colors (1,296 unique codes), 8 tries, exact Mastermind feedback pins.
(function () {
  const CODE_LEN = 4;
  const MAX_TRIES = 8;

  const COLORS = [
    { id: 0, name: "Purple", hex: "#a855f7", label: "1" },
    { id: 1, name: "Cyan",   hex: "#06b6d4", label: "2" },
    { id: 2, name: "Green",  hex: "#22c55e", label: "3" },
    { id: 3, name: "Yellow", hex: "#eab308", label: "4" },
    { id: 4, name: "Orange", hex: "#f97316", label: "5" },
    { id: 5, name: "Pink",   hex: "#ec4899", label: "6" }
  ];

  function generateCode(rng) {
    const code = [];
    for (let i = 0; i < CODE_LEN; i++) {
      code.push(DailyArcade.randInt(rng, 0, COLORS.length - 1));
    }
    return code;
  }

  // Exact Mastermind scoring: returns { exact, misplaced }
  function scoreGuess(guess, target) {
    let exact = 0;
    const remTarget = {};
    const remGuess = [];

    for (let i = 0; i < CODE_LEN; i++) {
      if (guess[i] === target[i]) {
        exact = exact + 1;
      } else {
        remTarget[target[i]] = (remTarget[target[i]] || 0) + 1;
        remGuess.push(guess[i]);
      }
    }

    let misplaced = 0;
    for (const c of remGuess) {
      if (remTarget[c] > 0) {
        misplaced = misplaced + 1;
        remTarget[c] = remTarget[c] - 1;
      }
    }

    return { exact: exact, misplaced: misplaced };
  }

  function mount(container, options) {
    const target = generateCode(options.rng);
    const targetKey = target.join(",");

    let guesses = [];
    let current = [];
    let finished = false;
    let won = false;

    if (options.savedState && options.savedState.targetKey === targetKey) {
      guesses = options.savedState.guesses || [];
      finished = Boolean(options.savedState.finished);
      won = Boolean(options.savedState.won);
    }

    const wrapper = document.createElement("div");
    wrapper.className = "cb-wrap";

    const statusEl = document.createElement("p");
    statusEl.className = "game-status";

    const boardEl = document.createElement("div");
    boardEl.className = "cb-board";

    const controlsEl = document.createElement("div");
    controlsEl.className = "cb-controls";

    const footerEl = document.createElement("div");
    footerEl.className = "game-footer";

    wrapper.appendChild(statusEl);
    wrapper.appendChild(boardEl);
    wrapper.appendChild(controlsEl);
    wrapper.appendChild(footerEl);
    container.appendChild(wrapper);

    function setMessage(msg) {
      statusEl.textContent = msg;
    }

    function save() {
      options.onSave({
        targetKey: targetKey,
        guesses: guesses,
        finished: finished,
        won: won
      });
    }

    function renderPeg(colorId) {
      const peg = document.createElement("div");
      peg.className = "cb-peg" + (colorId === null ? " empty" : "");
      if (colorId !== null) {
        peg.style.background = COLORS[colorId].hex;
        peg.textContent = COLORS[colorId].label;
      }
      return peg;
    }

    function render() {
      boardEl.innerHTML = "";

      for (let r = 0; r < MAX_TRIES; r++) {
        const rowEl = document.createElement("div");
        rowEl.className = "cb-row";

        const isSubmitted = r < guesses.length;
        const isCurrent = r === guesses.length && !finished;
        const pegs = isSubmitted ? guesses[r] : (isCurrent ? current : []);

        const slotsEl = document.createElement("div");
        slotsEl.className = "cb-slots";
        for (let c = 0; c < CODE_LEN; c++) {
          slotsEl.appendChild(renderPeg(c < pegs.length ? pegs[c] : null));
        }

        const pinsEl = document.createElement("div");
        pinsEl.className = "cb-pins";
        const fb = isSubmitted ? scoreGuess(pegs, target) : { exact: 0, misplaced: 0 };
        for (let p = 0; p < CODE_LEN; p++) {
          const pin = document.createElement("span");
          let cls = "cb-pin";
          if (isSubmitted) {
            if (p < fb.exact) cls += " exact";
            else if (p < fb.exact + fb.misplaced) cls += " misplaced";
          }
          pin.className = cls;
          pinsEl.appendChild(pin);
        }

        rowEl.appendChild(slotsEl);
        rowEl.appendChild(pinsEl);
        boardEl.appendChild(rowEl);
      }

      // Show revealed secret code when finished
      if (finished) {
        const revealEl = document.createElement("div");
        revealEl.className = "cb-reveal";
        const lbl = document.createElement("span");
        lbl.className = "hint";
        lbl.textContent = "Code:";
        revealEl.appendChild(lbl);
        for (const c of target) {
          revealEl.appendChild(renderPeg(c));
        }
        boardEl.appendChild(revealEl);
      }

      // Palette + action buttons
      controlsEl.innerHTML = "";
      const paletteEl = document.createElement("div");
      paletteEl.className = "cb-palette";
      for (const col of COLORS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cb-color-btn";
        btn.style.background = col.hex;
        btn.textContent = col.label;
        btn.title = col.name;
        btn.disabled = finished;
        btn.addEventListener("click", function () {
          pickColor(col.id);
        });
        paletteEl.appendChild(btn);
      }

      const actionsEl = document.createElement("div");
      actionsEl.className = "cb-actions";

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "secondary-btn subtle-btn";
      delBtn.textContent = "⌫ Delete";
      delBtn.disabled = finished || current.length === 0;
      delBtn.addEventListener("click", function () {
        current.pop();
        render();
      });

      const subBtn = document.createElement("button");
      subBtn.type = "button";
      subBtn.className = "secondary-btn";
      subBtn.textContent = "Submit";
      subBtn.disabled = finished || current.length < CODE_LEN;
      subBtn.addEventListener("click", submitGuess);

      actionsEl.appendChild(delBtn);
      actionsEl.appendChild(subBtn);
      controlsEl.appendChild(paletteEl);
      controlsEl.appendChild(actionsEl);

      footerEl.innerHTML = "";
      if (finished && options.mode === "practice") {
        const nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "secondary-btn";
        nextBtn.textContent = "Play Another Code";
        nextBtn.addEventListener("click", function () {
          options.onNewPractice();
        });
        footerEl.appendChild(nextBtn);
      }
    }

    function pickColor(id) {
      if (finished || current.length >= CODE_LEN) return;
      current.push(id);
      render();
    }

    function submitGuess() {
      if (finished || current.length < CODE_LEN) return;
      const attempt = current.slice();
      guesses.push(attempt);
      current = [];

      const fb = scoreGuess(attempt, target);
      if (fb.exact === CODE_LEN) {
        finished = true;
        won = true;
        setMessage("Code cracked in " + guesses.length + "/" + MAX_TRIES + "!");
        save();
        render();
        options.onComplete({ won: true, summary: guesses.length + "/" + MAX_TRIES });
        return;
      }

      if (guesses.length >= MAX_TRIES) {
        finished = true;
        won = false;
        setMessage("Out of tries! Secret code revealed below.");
        save();
        render();
        options.onComplete({ won: false, summary: "X/" + MAX_TRIES });
        return;
      }

      setMessage(fb.exact + " exact (green), " + fb.misplaced + " wrong spot (yellow) · " + (MAX_TRIES - guesses.length) + " left");
      save();
      render();
    }

    function onKeyDown(e) {
      if (finished || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key >= "1" && e.key <= "6") {
        e.preventDefault();
        pickColor(Number(e.key) - 1);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        current.pop();
        render();
      } else if (e.key === "Enter") {
        e.preventDefault();
        submitGuess();
      }
    }

    window.addEventListener("keydown", onKeyDown);

    if (finished) {
      setMessage(won
        ? "Solved today's Codebreaker in " + guesses.length + "/" + MAX_TRIES + "!"
        : "Today's Codebreaker ended. Secret code shown below.");
    } else {
      setMessage((options.mode === "daily" ? "Daily Codebreaker (" + options.dateKey + ")" : "Practice Codebreaker") + " · Green pin = right spot, Yellow = wrong spot");
    }

    render();

    return function cleanup() {
      window.removeEventListener("keydown", onKeyDown);
    };
  }

  DailyArcade.registerGame({
    id: "codebreaker",
    name: "Codebreaker",
    generateCode: generateCode,
    scoreGuess: scoreGuess,
    mount: mount
  });
})();
