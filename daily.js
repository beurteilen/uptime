// Daily Arcade Engine: manages all 6 daily mini-games, date seeds, streaks, and Practice mode.
const DailyArcade = (function () {
  const GAME_ORDER = [
    {
      id: "wordle",
      name: "Wordle",
      art: "assets/arcade-wordle.svg",
      tag: "Guess the hidden 5-letter English word in 6 tries.",
      reward: "+30m Boost",
      help: "Type any real 5-letter English word and press ENTER. Green = right letter in the right spot. Yellow = letter is in the word, wrong spot. Gray = not in the word."
    },
    {
      id: "nerdle",
      name: "Nerdle",
      art: "assets/arcade-nerdle.svg",
      tag: "Crack the 8-character math equation in 6 tries.",
      reward: "+30m Boost",
      help: "Enter a valid 8-character equation like 12+35=47. Multiplication (*) and division (/) run before + and -. Green = exact match, Yellow = wrong spot, Gray = not used."
    },
    {
      id: "chess",
      name: "Checkmate",
      art: "assets/arcade-chess.svg",
      tag: "White to move. Find the single winning Mate in 1.",
      reward: "+30m Boost",
      help: "Tap any White piece to highlight its legal target squares, then tap the square that puts the Black King in checkmate (3 tries). Use Hint to highlight the right piece."
    },
    {
      id: "codebreaker",
      name: "Codebreaker",
      art: "assets/arcade-codebreaker.svg",
      tag: "Deduce the secret 4-color sequence in 8 tries.",
      reward: "+30m Boost",
      help: "Pick 4 colors (duplicates allowed) and hit Submit. Green pin = right color in the right slot. Yellow pin = right color in the wrong slot. Use keys 1-6 on PC."
    },
    {
      id: "minesweeper",
      name: "Minesweeper",
      art: "assets/arcade-minesweeper.jpg",
      tag: "Clear all 54 safe tiles on the 8x8 minefield.",
      reward: "+30m Boost",
      help: "Your first tap is always safe. Numbers show how many of the 8 surrounding tiles hold mines. Use Flag mode (or right-click on PC) to mark mines. Tap a solved number to open its neighbors."
    },
    {
      id: "lightsout",
      name: "Lights Out",
      art: "assets/arcade-lightsout.svg",
      tag: "Turn every illuminated tile off on the 5x5 grid.",
      reward: "+30m Boost",
      help: "Tapping any tile flips itself and its 4 neighbors (up, down, left, right) in a + shape. Tip: work row by row, tapping below any lit tile in the row above, or tap Hint anytime."
    }
  ];

  const registeredGames = {};
  let activeGameId = null; // null = Arcade Hub grid
  let activeMode = "daily"; // "daily" or "practice"
  let helpOpen = false;
  let activeCleanup = null;
  let hostCallbacks = null;

  // Returns local date as "YYYY-MM-DD"
  function getDateKey(date) {
    const d = date || new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
  }

  function getYesterdayKey() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return getDateKey(d);
  }

  // Deterministic 32-bit hash from any string
  function hashString(text) {
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) {
      hash = hash ^ text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  // Predictable random generator (Mulberry32)
  function createRng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Picks a random integer from min to max (inclusive)
  function randInt(rng, min, max) {
    return min + Math.floor(rng() * (max - min + 1));
  }

  // Creates an empty daily state object for the save file
  function createDefaultState() {
    return {
      streak: 0,
      lastWinDate: null,
      todayDate: getDateKey(),
      completed: {},
      states: {}
    };
  }

  // Makes sure the daily state exists and resets today's progress when a new day starts
  function syncToday(dailyState) {
    const today = getDateKey();
    if (!dailyState) {
      return createDefaultState();
    }
    if (dailyState.todayDate !== today) {
      dailyState.todayDate = today;
      dailyState.completed = {};
      dailyState.states = {};
    }
    // If you missed yesterday completely, streak resets to 0
    if (dailyState.lastWinDate && dailyState.lastWinDate !== today && dailyState.lastWinDate !== getYesterdayKey()) {
      dailyState.streak = 0;
    }
    if (!dailyState.completed) dailyState.completed = {};
    if (!dailyState.states) dailyState.states = {};
    return dailyState;
  }

  // Boost multiplier scales with your daily streak
  function getStreakMultiplier(streak) {
    if (streak >= 7) return 3;
    if (streak >= 3) return 2.5;
    return 2;
  }

  function registerGame(gameDef) {
    registeredGames[gameDef.id] = gameDef;
  }

  function countTodayWins(dailyState) {
    let wins = 0;
    for (const key in dailyState.completed) {
      if (dailyState.completed[key] === "won") {
        wins = wins + 1;
      }
    }
    return wins;
  }

  function getTodaySummary(dailyState) {
    const synced = syncToday(dailyState);
    return {
      wins: countTodayWins(synced),
      total: GAME_ORDER.length,
      streak: synced.streak
    };
  }

  function renderHeader() {
    if (!hostCallbacks) return;
    const dailyState = syncToday(hostCallbacks.getDailyState());
    const winsToday = countTodayWins(dailyState);

    const streakEl = document.getElementById("arcade-streak");
    if (streakEl) {
      streakEl.textContent = "Streak: " + dailyState.streak + "d · Today: " + winsToday + "/" + GAME_ORDER.length;
    }

    const dailyBtn = document.getElementById("mode-daily");
    const practiceBtn = document.getElementById("mode-practice");
    if (dailyBtn && practiceBtn) {
      dailyBtn.className = "mode-btn" + (activeMode === "daily" ? " active" : "");
      practiceBtn.className = "mode-btn" + (activeMode === "practice" ? " active" : "");
    }

    const backBtn = document.getElementById("arcade-back");
    const helpBtn = document.getElementById("arcade-help-btn");
    const helpBox = document.getElementById("arcade-help-box");
    const titleEl = document.getElementById("arcade-active-title");

    if (backBtn && titleEl) {
      if (activeGameId) {
        const meta = GAME_ORDER.find(function (g) { return g.id === activeGameId; });
        backBtn.hidden = false;
        titleEl.textContent = meta ? meta.name.toUpperCase() : activeGameId.toUpperCase();
        if (helpBtn) helpBtn.hidden = false;
        if (helpBox) {
          helpBox.textContent = meta ? meta.help : "";
          helpBox.hidden = !helpOpen;
        }
      } else {
        backBtn.hidden = true;
        titleEl.textContent = "DAILY ARCADE";
        if (helpBtn) helpBtn.hidden = true;
        if (helpBox) helpBox.hidden = true;
      }
    }
  }

  function renderHub(stage) {
    const dailyState = syncToday(hostCallbacks.getDailyState());
    const grid = document.createElement("div");
    grid.className = "arcade-hub-grid";

    for (const meta of GAME_ORDER) {
      const status = dailyState.completed[meta.id];
      const card = document.createElement("button");
      card.type = "button";
      card.className = "arcade-hub-card" + (status === "won" ? " won" : status === "lost" ? " lost" : "");

      const statusText = status === "won" ? "SOLVED ✓" : status === "lost" ? "ENDED" : "PLAY";
      const statusCls = status === "won" ? "pill-won" : status === "lost" ? "pill-lost" : "pill-play";

      card.innerHTML =
        '<img class="hub-art" src="' + meta.art + '" alt="' + meta.name + '">' +
        '<div class="hub-body">' +
          '<div class="hub-top">' +
            '<span class="hub-name">' + meta.name + '</span>' +
            '<span class="hub-pill ' + statusCls + '">' + statusText + '</span>' +
          '</div>' +
          '<p class="hub-tag">' + meta.tag + '</p>' +
          '<span class="hub-reward">' + meta.reward + '</span>' +
        '</div>';

      card.addEventListener("click", function () {
        activeGameId = meta.id;
        helpOpen = false;
        renderArcade();
      });
      grid.appendChild(card);
    }

    stage.appendChild(grid);
  }

  function renderArcade() {
    if (!hostCallbacks) return;

    if (activeCleanup) {
      activeCleanup();
      activeCleanup = null;
    }

    renderHeader();

    const stage = document.getElementById("arcade-stage");
    if (!stage) return;
    stage.innerHTML = "";

    if (!activeGameId) {
      renderHub(stage);
      return;
    }

    const gameDef = registeredGames[activeGameId];
    if (!gameDef) {
      renderHub(stage);
      return;
    }

    const dailyState = syncToday(hostCallbacks.getDailyState());
    const today = getDateKey();
    const isDaily = activeMode === "daily";
    const seed = isDaily
      ? hashString(today + ":" + activeGameId)
      : hashString(Date.now() + ":" + Math.random() + ":" + activeGameId);

    const rng = createRng(seed);
    const savedState = isDaily ? (dailyState.states[activeGameId] || null) : null;

    const cleanup = gameDef.mount(stage, {
      mode: activeMode,
      dateKey: today,
      rng: rng,
      savedState: savedState,
      onSave: function (state) {
        if (!isDaily) return;
        const current = syncToday(hostCallbacks.getDailyState());
        current.states[activeGameId] = state;
        hostCallbacks.save();
      },
      onComplete: function (result) {
        if (isDaily) {
          const current = syncToday(hostCallbacks.getDailyState());
          const alreadyFinished = Boolean(current.completed[activeGameId]);

          if (!alreadyFinished) {
            current.completed[activeGameId] = result.won ? "won" : "lost";

            if (result.won) {
              if (current.lastWinDate !== today) {
                if (current.lastWinDate === getYesterdayKey()) {
                  current.streak = current.streak + 1;
                } else {
                  current.streak = 1;
                }
                current.lastWinDate = today;
              }
              const allWon = countTodayWins(current) === GAME_ORDER.length;
              hostCallbacks.onDailyWin({
                gameId: activeGameId,
                streak: current.streak,
                multiplier: getStreakMultiplier(current.streak),
                allWon: allWon
              });
            } else {
              hostCallbacks.save();
            }
            renderHeader();
          }
        } else if (result.won) {
          hostCallbacks.onPracticeWin({ gameId: activeGameId });
        }
      },
      onNewPractice: function () {
        if (activeMode === "practice") {
          renderArcade();
        }
      }
    });

    if (typeof cleanup === "function") {
      activeCleanup = cleanup;
    }
  }

  function closeGame() {
    if (activeGameId !== null) {
      activeGameId = null;
      helpOpen = false;
      renderArcade();
    }
  }

  function init(callbacks) {
    hostCallbacks = callbacks;

    const backBtn = document.getElementById("arcade-back");
    if (backBtn) {
      backBtn.addEventListener("click", closeGame);
    }
    const helpBtn = document.getElementById("arcade-help-btn");
    if (helpBtn) {
      helpBtn.addEventListener("click", function () {
        helpOpen = !helpOpen;
        renderHeader();
      });
    }

    const dailyBtn = document.getElementById("mode-daily");
    const practiceBtn = document.getElementById("mode-practice");
    if (dailyBtn) {
      dailyBtn.addEventListener("click", function () {
        if (activeMode !== "daily") {
          activeMode = "daily";
          renderArcade();
        }
      });
    }
    if (practiceBtn) {
      practiceBtn.addEventListener("click", function () {
        if (activeMode !== "practice") {
          activeMode = "practice";
          renderArcade();
        }
      });
    }

    renderArcade();
  }

  return {
    GAME_ORDER: GAME_ORDER,
    getDateKey: getDateKey,
    hashString: hashString,
    createRng: createRng,
    randInt: randInt,
    createDefaultState: createDefaultState,
    syncToday: syncToday,
    getStreakMultiplier: getStreakMultiplier,
    getTodaySummary: getTodaySummary,
    registerGame: registerGame,
    init: init,
    closeGame: closeGame,
    renderArcade: renderArcade
  };
})();
