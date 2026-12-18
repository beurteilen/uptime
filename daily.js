// Daily Arcade Engine: manages all 6 daily mini-games, date seeds, streaks, and Practice mode.
const DailyArcade = (function () {
  const GAME_ORDER = [
    { id: "wordle",      name: "Wordle",      tag: "Words" },
    { id: "nerdle",      name: "Nerdle",      tag: "Math" },
    { id: "chess",       name: "Checkmate",   tag: "Chess" },
    { id: "codebreaker", name: "Codebreaker", tag: "Logic" },
    { id: "minesweeper", name: "Minesweeper", tag: "Grid" },
    { id: "lightsout",   name: "Lights Out",  tag: "Pattern" }
  ];

  const registeredGames = {};
  let activeGameId = "wordle";
  let activeMode = "daily"; // "daily" or "practice"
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

  function renderTabs() {
    const tabsEl = document.getElementById("arcade-tabs");
    if (!tabsEl || !hostCallbacks) return;

    const dailyState = syncToday(hostCallbacks.getDailyState());
    tabsEl.innerHTML = "";

    for (const meta of GAME_ORDER) {
      const btn = document.createElement("button");
      const isReady = Boolean(registeredGames[meta.id]);
      const status = dailyState.completed[meta.id];

      let badge = "";
      if (!isReady) {
        badge = " · Soon";
      } else if (status === "won") {
        badge = " ✓";
      } else if (status === "lost") {
        badge = " ✕";
      }

      btn.className = "arcade-tab" +
        (meta.id === activeGameId ? " active" : "") +
        (status === "won" ? " won" : "") +
        (!isReady ? " soon" : "");
      btn.textContent = meta.name + badge;
      btn.addEventListener("click", function () {
        activeGameId = meta.id;
        renderArcade();
      });
      tabsEl.appendChild(btn);
    }

    // Update mode toggle buttons
    const dailyBtn = document.getElementById("mode-daily");
    const practiceBtn = document.getElementById("mode-practice");
    if (dailyBtn && practiceBtn) {
      dailyBtn.className = "mode-btn" + (activeMode === "daily" ? " active" : "");
      practiceBtn.className = "mode-btn" + (activeMode === "practice" ? " active" : "");
    }

    // Update header stats
    const streakEl = document.getElementById("arcade-streak");
    if (streakEl) {
      const winsToday = countTodayWins(dailyState);
      streakEl.textContent = "Streak: " + dailyState.streak + "d · Today: " + winsToday + "/" + GAME_ORDER.length;
    }
  }

  function renderArcade() {
    if (!hostCallbacks) return;

    if (activeCleanup) {
      activeCleanup();
      activeCleanup = null;
    }

    renderTabs();

    const stage = document.getElementById("arcade-stage");
    if (!stage) return;
    stage.innerHTML = "";

    const gameDef = registeredGames[activeGameId];
    if (!gameDef) {
      const meta = GAME_ORDER.find(function (g) { return g.id === activeGameId; });
      stage.innerHTML =
        '<div class="arcade-placeholder">' +
          '<p class="item-name">' + (meta ? meta.name : activeGameId) + '</p>' +
          '<p class="hint">Coming next. Pick Wordle to play today\'s challenge right now.</p>' +
        '</div>';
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
            renderTabs();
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

  function init(callbacks) {
    hostCallbacks = callbacks;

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
    registerGame: registerGame,
    init: init,
    renderArcade: renderArcade
  };
})();
