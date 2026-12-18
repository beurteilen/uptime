// Mini-Game 2: Nerdle (Equation Wordle)
// Generates thousands of valid 8-character math equations using the daily/practice RNG.
(function () {
  const MAX_GUESSES = 6;
  const EQ_LEN = 8;

  // Safely evaluates a math expression like "4+7*8" respecting * and / before + and -
  // Returns null if invalid or division doesn't produce an exact integer.
  function evaluateLeft(expr) {
    const tokens = expr.match(/\d+|[+\-*/]/g);
    if (!tokens || tokens.join("") !== expr) return null;
    if (tokens.length < 3 || tokens.length % 2 === 0) return null;

    const nums = [];
    const ops = [];

    for (let i = 0; i < tokens.length; i++) {
      if (i % 2 === 0) {
        // Number token: disallow leading zeros like "05"
        if (!/^(0|[1-9]\d*)$/.test(tokens[i])) return null;
        nums.push(Number(tokens[i]));
      } else {
        if (!/^[+\-*/]$/.test(tokens[i])) return null;
        ops.push(tokens[i]);
      }
    }

    // First pass: * and /
    const nextNums = [nums[0]];
    const nextOps = [];
    for (let i = 0; i < ops.length; i++) {
      const op = ops[i];
      const right = nums[i + 1];
      if (op === "*") {
        nextNums[nextNums.length - 1] = nextNums[nextNums.length - 1] * right;
      } else if (op === "/") {
        if (right === 0) return null;
        nextNums[nextNums.length - 1] = nextNums[nextNums.length - 1] / right;
      } else {
        nextOps.push(op);
        nextNums.push(right);
      }
    }

    // Second pass: + and -
    let total = nextNums[0];
    for (let i = 0; i < nextOps.length; i++) {
      if (nextOps[i] === "+") total = total + nextNums[i + 1];
      else total = total - nextNums[i + 1];
    }

    return total;
  }

  // Validates a full 8-char equation like "12+35=47"
  function validateEquation(eq) {
    if (eq.length !== EQ_LEN) return { ok: false, reason: "Need 8 characters." };
    const parts = eq.split("=");
    if (parts.length !== 2) return { ok: false, reason: "Use exactly one '=' sign." };

    const left = parts[0];
    const right = parts[1];
    if (!left || !right) return { ok: false, reason: "Complete both sides of '='." };
    if (!/^(0|[1-9]\d*)$/.test(right)) return { ok: false, reason: "Right side must be a whole number." };

    const leftVal = evaluateLeft(left);
    if (leftVal === null) return { ok: false, reason: "Invalid math expression." };

    // Use small epsilon check for floating-point division like 6/3*2
    if (Math.abs(leftVal - Number(right)) > 1e-9) {
      return { ok: false, reason: "That equation does not add up." };
    }

    return { ok: true };
  }

  // Procedurally generates a clean, valid 8-character equation from the seeded RNG
  function generateEquation(rng) {
    const rInt = DailyArcade.randInt;

    for (let attempt = 0; attempt < 500; attempt++) {
      const pattern = rInt(rng, 0, 9);
      let eq = "";

      if (pattern === 0) {
        // AA+BB=CC (e.g. 12+35=47)
        const a = rInt(rng, 10, 88);
        const b = rInt(rng, 10, 99 - a);
        eq = a + "+" + b + "=" + (a + b);
      } else if (pattern === 1) {
        // AA-BB=CC (e.g. 85-27=58)
        const a = rInt(rng, 22, 99);
        const b = rInt(rng, 10, a - 10);
        eq = a + "-" + b + "=" + (a - b);
      } else if (pattern === 2) {
        // AA+B=CCC (e.g. 95+7=102)
        const a = rInt(rng, 91, 99);
        const b = rInt(rng, 100 - a, 9);
        eq = a + "+" + b + "=" + (a + b);
      } else if (pattern === 3) {
        // AAA-BB=C (e.g. 105-98=7)
        const c = rInt(rng, 1, 9);
        const b = rInt(rng, 91, 99);
        const a = b + c;
        if (a >= 100) eq = a + "-" + b + "=" + c;
      } else if (pattern === 4) {
        // AA*B=CCC (e.g. 24*6=144)
        const a = rInt(rng, 12, 99);
        const b = rInt(rng, 2, 9);
        const prod = a * b;
        if (prod >= 100 && prod <= 999) eq = a + "*" + b + "=" + prod;
      } else if (pattern === 5) {
        // A*BB=CCC (e.g. 7*18=126)
        const a = rInt(rng, 2, 9);
        const b = rInt(rng, 12, 99);
        const prod = a * b;
        if (prod >= 100 && prod <= 999) eq = a + "*" + b + "=" + prod;
      } else if (pattern === 6) {
        // CCC/A=BB (e.g. 144/6=24)
        const a = rInt(rng, 2, 9);
        const b = rInt(rng, 12, 99);
        const top = a * b;
        if (top >= 100 && top <= 999) eq = top + "/" + a + "=" + b;
      } else if (pattern === 7) {
        // CCC/BB=A (e.g. 126/18=7)
        const a = rInt(rng, 2, 9);
        const b = rInt(rng, 12, 99);
        const top = a * b;
        if (top >= 100 && top <= 999) eq = top + "/" + b + "=" + a;
      } else if (pattern === 8) {
        // A*B+C=DD (e.g. 6*7+8=50)
        const a = rInt(rng, 2, 9);
        const b = rInt(rng, 2, 9);
        const c = rInt(rng, 1, 9);
        const res = a * b + c;
        if (res >= 10 && res <= 99) eq = a + "*" + b + "+" + c + "=" + res;
      } else {
        // A*B-C=DD (e.g. 9*8-5=67)
        const a = rInt(rng, 3, 9);
        const b = rInt(rng, 4, 9);
        const c = rInt(rng, 1, 9);
        const res = a * b - c;
        if (res >= 10 && res <= 99) eq = a + "*" + b + "-" + c + "=" + res;
      }

      if (eq.length === EQ_LEN && validateEquation(eq).ok) {
        return eq;
      }
    }

    return "12+35=47";
  }

  // Exact Wordle/Nerdle duplicate-symbol scoring
  function scoreGuess(guess, target) {
    const result = new Array(EQ_LEN).fill("absent");
    const remaining = {};

    for (let i = 0; i < EQ_LEN; i++) {
      if (guess[i] === target[i]) {
        result[i] = "correct";
      } else {
        remaining[target[i]] = (remaining[target[i]] || 0) + 1;
      }
    }

    for (let i = 0; i < EQ_LEN; i++) {
      if (result[i] !== "correct" && remaining[guess[i]] > 0) {
        result[i] = "present";
        remaining[guess[i]] = remaining[guess[i]] - 1;
      }
    }

    return result;
  }

  function rankState(state) {
    if (state === "correct") return 3;
    if (state === "present") return 2;
    if (state === "absent") return 1;
    return 0;
  }

  const KEY_ROWS = [
    ["0","1","2","3","4","5","6","7","8","9"],
    ["+","-","*","/","=","ENTER","DEL"]
  ];

  function mount(container, options) {
    const target = generateEquation(options.rng);

    let guesses = [];
    let current = "";
    let finished = false;
    let won = false;
    let lastRevealRow = -1;
    let shakeCurrent = false;

    if (options.savedState && options.savedState.target === target) {
      guesses = options.savedState.guesses || [];
      finished = Boolean(options.savedState.finished);
      won = Boolean(options.savedState.won);
    }

    const wrapper = document.createElement("div");
    wrapper.className = "nerdle-wrap";

    const statusEl = document.createElement("p");
    statusEl.className = "game-status";

    const boardEl = document.createElement("div");
    boardEl.className = "wordle-board";

    const keyboardEl = document.createElement("div");
    keyboardEl.className = "wordle-keyboard";

    const footerEl = document.createElement("div");
    footerEl.className = "game-footer";

    wrapper.appendChild(statusEl);
    wrapper.appendChild(boardEl);
    wrapper.appendChild(keyboardEl);
    wrapper.appendChild(footerEl);
    container.appendChild(wrapper);

    function setMessage(msg) {
      statusEl.textContent = msg;
    }

    function save() {
      options.onSave({
        target: target,
        guesses: guesses,
        finished: finished,
        won: won
      });
    }

    function render() {
      const keyStates = {};
      for (const g of guesses) {
        const scores = scoreGuess(g, target);
        for (let i = 0; i < EQ_LEN; i++) {
          const ch = g[i];
          if (rankState(scores[i]) > rankState(keyStates[ch])) {
            keyStates[ch] = scores[i];
          }
        }
      }

      boardEl.innerHTML = "";
      for (let r = 0; r < MAX_GUESSES; r++) {
        const row = document.createElement("div");
        const isSubmitted = r < guesses.length;
        const isCurrent = r === guesses.length && !finished;
        row.className = "wordle-row nerdle-row" + (isCurrent && shakeCurrent ? " shake" : "");

        const text = isSubmitted ? guesses[r] : (isCurrent ? current : "");
        const scores = isSubmitted ? scoreGuess(text, target) : null;

        for (let c = 0; c < EQ_LEN; c++) {
          const tile = document.createElement("div");
          const ch = text[c] || "";
          const isReveal = isSubmitted && r === lastRevealRow;
          const isPop = isCurrent && ch && c === current.length - 1;
          tile.className = "wordle-tile nerdle-tile" +
            (ch ? " filled" : "") +
            (isPop ? " pop" : "") +
            (isReveal ? " flip" : "") +
            (scores ? " " + scores[c] : "");
          if (isReveal) {
            tile.style.animationDelay = (c * 55) + "ms";
          }
          tile.textContent = ch;
          row.appendChild(tile);
        }
        boardEl.appendChild(row);
      }
      shakeCurrent = false;
      lastRevealRow = -1;

      keyboardEl.innerHTML = "";
      for (const rowKeys of KEY_ROWS) {
        const rowEl = document.createElement("div");
        rowEl.className = "kb-row";
        for (const key of rowKeys) {
          const btn = document.createElement("button");
          const st = keyStates[key] || "";
          btn.type = "button";
          btn.className = "kb-key" +
            (key.length > 1 ? " wide" : "") +
            (st ? " " + st : "");
          btn.textContent = key === "DEL" ? "⌫" : key;
          btn.disabled = finished;
          btn.addEventListener("click", function () {
            handleInput(key);
          });
          rowEl.appendChild(btn);
        }
        keyboardEl.appendChild(rowEl);
      }

      footerEl.innerHTML = "";
      if (finished && options.mode === "practice") {
        const nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "secondary-btn";
        nextBtn.textContent = "Play Another Equation";
        nextBtn.addEventListener("click", function () {
          options.onNewPractice();
        });
        footerEl.appendChild(nextBtn);
      }
    }

    function submitGuess() {
      const check = validateEquation(current);
      if (!check.ok) {
        shakeCurrent = true;
        setMessage(check.reason);
        render();
        return;
      }

      lastRevealRow = guesses.length;
      guesses.push(current);
      const guessEq = current;
      current = "";

      if (guessEq === target) {
        finished = true;
        won = true;
        setMessage("Solved in " + guesses.length + "/" + MAX_GUESSES + "! " + target);
        save();
        render();
        options.onComplete({ won: true, summary: guesses.length + "/6" });
        return;
      }

      if (guesses.length >= MAX_GUESSES) {
        finished = true;
        won = false;
        setMessage("Out of tries! Answer: " + target);
        save();
        render();
        options.onComplete({ won: false, summary: "X/6" });
        return;
      }

      setMessage((MAX_GUESSES - guesses.length) + " tries left");
      save();
      render();
    }

    function handleInput(key) {
      if (finished) return;
      if (key === "ENTER") {
        submitGuess();
      } else if (key === "DEL" || key === "BACKSPACE") {
        current = current.slice(0, -1);
        render();
      } else if (/^[0-9+\-*/=]$/.test(key) && current.length < EQ_LEN) {
        current = current + key;
        render();
      }
    }

    function onKeyDown(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key === "Enter" ? "ENTER" : e.key === "Backspace" ? "BACKSPACE" : e.key;
      if (key === "ENTER" || key === "BACKSPACE" || /^[0-9+\-*/=]$/.test(key)) {
        e.preventDefault();
        handleInput(key);
      }
    }

    window.addEventListener("keydown", onKeyDown);

    if (finished) {
      setMessage(won
        ? "Solved today's Nerdle in " + guesses.length + "/" + MAX_GUESSES + "! " + target
        : "Today's Nerdle ended. Answer: " + target);
    } else {
      setMessage(options.mode === "daily"
        ? "Daily Nerdle (" + options.dateKey + ") · Guess the 8-char equation"
        : "Practice Nerdle · Guess the 8-char equation");
    }

    render();

    return function cleanup() {
      window.removeEventListener("keydown", onKeyDown);
    };
  }

  DailyArcade.registerGame({
    id: "nerdle",
    name: "Nerdle",
    generateEquation: generateEquation,
    validateEquation: validateEquation,
    scoreGuess: scoreGuess,
    mount: mount
  });
})();
