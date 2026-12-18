// All servers in the game. To add a new one, just add a new line here.
const servers = [
  { id: "pi",      name: "Raspberry Pi",   cost: 10,        income: 1 },
  { id: "office",  name: "Old Office PC",  cost: 100,       income: 8 },
  { id: "tower",   name: "Tower Server",   cost: 1100,      income: 47 },
  { id: "rack",    name: "Rack Server",    cost: 12000,     income: 260 },
  { id: "blade",   name: "Blade Chassis",  cost: 130000,    income: 1400 },
  { id: "room",    name: "Server Room",    cost: 1400000,   income: 7800 },
  { id: "center",  name: "Data Center",    cost: 20000000,  income: 44000 },
  { id: "quantum", name: "Quantum Server", cost: 330000000, income: 260000 }
];

// All upgrades. "target" is a server id, or "all" for every server.
// An upgrade shows up once you own enough of the server in "requires".
const upgrades = [
  { id: "heatsinks",   name: "Heatsinks",             target: "pi",      multiplier: 2,   cost: 100,         requires: { server: "pi", amount: 1 } },
  { id: "overclock",   name: "Overclocking",          target: "pi",      multiplier: 2,   cost: 1000,        requires: { server: "pi", amount: 10 } },
  { id: "ram",         name: "RAM Upgrade",           target: "office",  multiplier: 2,   cost: 1000,        requires: { server: "office", amount: 1 } },
  { id: "ssd",         name: "SSD instead of HDD",    target: "office",  multiplier: 2,   cost: 10000,       requires: { server: "office", amount: 10 } },
  { id: "monitoring",  name: "Monitoring Dashboard",  target: "all",     multiplier: 1.5, cost: 5000,        requires: { server: "office", amount: 5 } },
  { id: "nvme",        name: "NVMe SSDs",             target: "tower",   multiplier: 2,   cost: 11000,       requires: { server: "tower", amount: 1 } },
  { id: "ecc",         name: "ECC Memory",            target: "tower",   multiplier: 2,   cost: 110000,      requires: { server: "tower", amount: 10 } },
  { id: "10g",         name: "10G Networking",        target: "rack",    multiplier: 2,   cost: 120000,      requires: { server: "rack", amount: 1 } },
  { id: "psu",         name: "Redundant PSUs",        target: "rack",    multiplier: 2,   cost: 1200000,     requires: { server: "rack", amount: 10 } },
  { id: "balancer",    name: "Load Balancer",         target: "all",     multiplier: 1.5, cost: 500000,      requires: { server: "rack", amount: 5 } },
  { id: "hotswap",     name: "Hot Swap Bays",         target: "blade",   multiplier: 2,   cost: 1300000,     requires: { server: "blade", amount: 1 } },
  { id: "virtual",     name: "Virtualization",        target: "blade",   multiplier: 2,   cost: 13000000,    requires: { server: "blade", amount: 10 } },
  { id: "floor",       name: "Raised Floor Cooling",  target: "room",    multiplier: 2,   cost: 14000000,    requires: { server: "room", amount: 1 } },
  { id: "ups",         name: "UPS Backup",            target: "room",    multiplier: 2,   cost: 140000000,   requires: { server: "room", amount: 10 } },
  { id: "automation",  name: "Automation Scripts",    target: "all",     multiplier: 2,   cost: 50000000,    requires: { server: "room", amount: 5 } },
  { id: "fiber",       name: "Fiber Backbone",        target: "center",  multiplier: 2,   cost: 200000000,   requires: { server: "center", amount: 1 } },
  { id: "liquid",      name: "Liquid Cooling",        target: "center",  multiplier: 2,   cost: 2000000000,  requires: { server: "center", amount: 10 } },
  { id: "correction",  name: "Error Correction",      target: "quantum", multiplier: 2,   cost: 3300000000,  requires: { server: "quantum", amount: 1 } },
  { id: "stabilizer",  name: "Qubit Stabilizer",      target: "quantum", multiplier: 2,   cost: 33000000000, requires: { server: "quantum", amount: 10 } }
];

// Every purchase makes the next one 15% more expensive
const costGrowth = 1.15;

// Offline earnings are paid for 8 hours max
const maxOfflineSeconds = 8 * 60 * 60;

// Minimal LED status accent presets (clean monochrome + Ice Blue default)
const ACCENT_THEMES = [
  { id: "ice",     name: "Ice Blue",    hex: "#38bdf8", onAccent: "#050506" },
  { id: "emerald", name: "Emerald LED", hex: "#10b981", onAccent: "#050506" },
  { id: "white",   name: "Pure White",  hex: "#f4f4f5", onAccent: "#050506" },
  { id: "amber",   name: "Amber LED",   hex: "#f59e0b", onAccent: "#050506" },
  { id: "crimson", name: "Red Alert",   hex: "#ef4444", onAccent: "#ffffff" }
];

// All numbers of the game in one place
let game = {
  money: 0,
  owned: { pi: 1 },
  upgrades: [],
  boostUntil: 0,
  daily: DailyArcade.createDefaultState(),
  accent: "ice",
  lastSaved: Date.now()
};

// Elements from index.html
const moneyText = document.getElementById("money");
const incomeText = document.getElementById("income");
const topMoneyText = document.getElementById("top-money");
const topIncomeText = document.getElementById("top-income");
const roomTierText = document.getElementById("room-tier");
const opsSummaryText = document.getElementById("ops-summary");
const hardwareCountText = document.getElementById("hardware-count");
const upgradesCountText = document.getElementById("upgrades-count");
const opsArcadeVal = document.getElementById("ops-arcade-val");
const opsUpgradesVal = document.getElementById("ops-upgrades-val");
const badgeUpgrades = document.getElementById("badge-upgrades");
const badgeArcade = document.getElementById("badge-arcade");
const boostBadge = document.getElementById("boost-badge");
const rewardBanner = document.getElementById("arcade-reward");
const shop = document.getElementById("shop");
const upgradeList = document.getElementById("upgrades");
const noUpgradesText = document.getElementById("no-upgrades");
const offlineCard = document.getElementById("offline-card");
const offlineText = document.getElementById("offline-text");
const resetButton = document.getElementById("reset-button");
const accentSwatches = document.getElementById("accent-swatches");
const exportSaveBtn = document.getElementById("export-save");
const importSaveBtn = document.getElementById("import-save");

let activeTab = "ops";

// Makes big numbers readable: 1500 -> 1.50K, 2000000 -> 2.00M
function formatNumber(number) {
  const units = ["", "K", "M", "B", "T", "Qa", "Qi"];
  let unitIndex = 0;

  while (number >= 1000 && unitIndex < units.length - 1) {
    number = number / 1000;
    unitIndex = unitIndex + 1;
  }

  if (unitIndex === 0) {
    return Math.floor(number).toString();
  }
  return number.toFixed(2) + units[unitIndex];
}

// How many of a server you own (0 if you never bought it)
function getOwned(server) {
  return game.owned[server.id] || 0;
}

// Price of the next server: base cost x 1.15 for every one you own
function getCost(server) {
  return Math.floor(server.cost * Math.pow(costGrowth, getOwned(server)));
}

// Finds a server by its id, e.g. "pi"
function findServer(id) {
  return servers.find(function (server) {
    return server.id === id;
  });
}

// Checks if an upgrade was already bought
function hasUpgrade(upgrade) {
  return game.upgrades.includes(upgrade.id);
}

// An upgrade can be bought if it's not bought yet and the requirement is met
function isUpgradeAvailable(upgrade) {
  const requiredServer = findServer(upgrade.requires.server);
  return !hasUpgrade(upgrade) && getOwned(requiredServer) >= upgrade.requires.amount;
}

// Income of ONE server, including all bought upgrades
function getServerIncome(server) {
  let income = server.income;
  for (const upgrade of upgrades) {
    if (hasUpgrade(upgrade) && (upgrade.target === server.id || upgrade.target === "all")) {
      income = income * upgrade.multiplier;
    }
  }
  return income;
}

// Text for the upgrade card, e.g. "Raspberry Pi earn 2x"
function getUpgradeText(upgrade) {
  if (upgrade.target === "all") {
    return "All servers earn " + upgrade.multiplier + "x";
  }
  return findServer(upgrade.target).name + " earn " + upgrade.multiplier + "x";
}

// Total money per second from all servers (without temporary daily boost)
function getBaseIncome() {
  let total = 0;
  for (const server of servers) {
    total = total + getOwned(server) * getServerIncome(server);
  }
  return total;
}

// Active temporary boost multiplier from winning Daily Arcade games
function getBoostMultiplier() {
  if (game.boostUntil && Date.now() < game.boostUntil) {
    return DailyArcade.getStreakMultiplier(game.daily.streak);
  }
  return 1;
}

// Total money per second including active boost
function getIncome() {
  return getBaseIncome() * getBoostMultiplier();
}

// Formats remaining boost seconds as e.g. "29m 14s"
function formatDuration(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hours > 0) {
    return hours + "h " + mins + "m";
  }
  return mins + "m " + secs + "s";
}

function showRewardBanner(text) {
  if (!rewardBanner) return;
  rewardBanner.textContent = text;
  rewardBanner.hidden = false;
}

// A server is visible if it's the first one or you own the one before it
function isUnlocked(index) {
  return index === 0 || getOwned(servers[index - 1]) > 0;
}

function getTotalUnits() {
  let total = 0;
  for (const server of servers) {
    total = total + getOwned(server);
  }
  return total;
}

function getRoomTier() {
  if (getOwned(servers[7]) > 0) return "Quantum Core";
  if (getOwned(servers[6]) > 0) return "Data Center";
  if (getOwned(servers[5]) > 0) return "Server Room";
  if (getOwned(servers[3]) > 0 || getOwned(servers[4]) > 0) return "Rack Cluster";
  if (getOwned(servers[2]) > 0) return "Lab Tower";
  return "Homelab";
}

function applyAccent(themeId) {
  const theme = ACCENT_THEMES.find(function (t) { return t.id === themeId; }) || ACCENT_THEMES[0];
  game.accent = theme.id;
  if (document.documentElement && document.documentElement.style) {
    document.documentElement.style.setProperty("--accent", theme.hex);
    document.documentElement.style.setProperty("--on-accent", theme.onAccent);
  }
  renderSwatches();
}

function renderSwatches() {
  if (!accentSwatches) return;
  accentSwatches.innerHTML = "";
  for (const theme of ACCENT_THEMES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "swatch-btn" + (game.accent === theme.id ? " active" : "");
    btn.innerHTML =
      '<span class="swatch-dot" style="background:' + theme.hex + '"></span>' +
      '<span>' + theme.name + '</span>';
    btn.addEventListener("click", function () {
      applyAccent(theme.id);
      saveGame();
    });
    accentSwatches.appendChild(btn);
  }
}

function switchTab(tabId) {
  if (activeTab === "arcade" && tabId !== "arcade") {
    DailyArcade.closeGame();
  }
  activeTab = tabId;

  const views = document.querySelectorAll ? document.querySelectorAll(".tab-view") : [];
  for (const v of views) {
    v.className = "tab-view" + (v.id === "tab-" + tabId ? " active" : "");
  }

  const navBtns = document.querySelectorAll ? document.querySelectorAll(".nav-btn") : [];
  for (const b of navBtns) {
    b.className = "nav-btn" + (b.dataset && b.dataset.tab === tabId ? " active" : "");
  }
}

// Builds one card per server in the shop using real 3D studio renders
function createShop() {
  for (let i = 0; i < servers.length; i++) {
    const server = servers[i];

    const card = document.createElement("section");
    card.className = "shop-item";
    card.id = "card-" + server.id;
    card.innerHTML =
      '<img class="hw-thumb" src="assets/' + server.id + '.jpg" alt="' + server.name + '">' +
      '<div class="shop-text">' +
        '<p class="item-name">' + server.name + '</p>' +
        '<p class="item-info" id="info-' + server.id + '"></p>' +
        '<p class="item-owned" id="owned-' + server.id + '"></p>' +
      '</div>' +
      '<button id="buy-' + server.id + '"></button>';

    shop.appendChild(card);

    document.getElementById("buy-" + server.id).addEventListener("click", function () {
      buyServer(server);
    });
  }
}

// Builds one card per upgrade (hidden until available)
function createUpgrades() {
  for (const upgrade of upgrades) {
    const card = document.createElement("section");
    card.className = "shop-item upgrade";
    card.id = "card-" + upgrade.id;
    card.innerHTML =
      '<div class="shop-text">' +
        '<p class="item-name">' + upgrade.name + '</p>' +
        '<p class="item-info">' + getUpgradeText(upgrade) + '</p>' +
      '</div>' +
      '<button id="buy-' + upgrade.id + '">' + formatNumber(upgrade.cost) + ' $</button>';

    upgradeList.appendChild(card);

    document.getElementById("buy-" + upgrade.id).addEventListener("click", function () {
      buyUpgrade(upgrade);
    });
  }
}

// Buys an upgrade if you have enough money
function buyUpgrade(upgrade) {
  if (game.money >= upgrade.cost && isUpgradeAvailable(upgrade)) {
    game.money = game.money - upgrade.cost;
    game.upgrades.push(upgrade.id);
    saveGame();
    updateScreen();
  }
}

// Shows the current numbers on the screen
function updateScreen() {
  const inc = getIncome();
  moneyText.textContent = formatNumber(game.money) + " $";
  incomeText.textContent = "+" + formatNumber(inc) + " $ / sec";
  if (topMoneyText) topMoneyText.textContent = formatNumber(game.money) + " $";
  if (topIncomeText) topIncomeText.textContent = "+" + formatNumber(inc) + "/s";
  if (roomTierText) roomTierText.textContent = getRoomTier();

  const units = getTotalUnits();
  const unitLabel = units + (units === 1 ? " unit online" : " units online");
  if (opsSummaryText) opsSummaryText.textContent = unitLabel;
  if (hardwareCountText) hardwareCountText.textContent = unitLabel;
  if (upgradesCountText) upgradesCountText.textContent = game.upgrades.length + " / " + upgrades.length + " owned";

  if (boostBadge) {
    const remainingMs = (game.boostUntil || 0) - Date.now();
    if (remainingMs > 0) {
      const mult = getBoostMultiplier();
      boostBadge.textContent = mult + "x Daily Boost · " + formatDuration(Math.ceil(remainingMs / 1000)) + " left";
      boostBadge.hidden = false;
    } else {
      boostBadge.hidden = true;
    }
  }

  for (let i = 0; i < servers.length; i++) {
    const server = servers[i];
    const cost = getCost(server);

    document.getElementById("card-" + server.id).hidden = !isUnlocked(i);
    document.getElementById("owned-" + server.id).textContent = "Owned: " + getOwned(server);
    document.getElementById("info-" + server.id).textContent = "+" + formatNumber(getServerIncome(server)) + " $ / sec each";

    const button = document.getElementById("buy-" + server.id);
    button.textContent = formatNumber(cost) + " $";
    button.disabled = game.money < cost;
  }

  let availableCount = 0;
  let affordableUpgrades = 0;
  for (const upgrade of upgrades) {
    const available = isUpgradeAvailable(upgrade);
    document.getElementById("card-" + upgrade.id).hidden = !available;
    document.getElementById("buy-" + upgrade.id).disabled = game.money < upgrade.cost;
    if (available) {
      availableCount = availableCount + 1;
      if (game.money >= upgrade.cost) {
        affordableUpgrades = affordableUpgrades + 1;
      }
    }
  }
  noUpgradesText.hidden = availableCount > 0;

  if (opsUpgradesVal) opsUpgradesVal.textContent = String(availableCount);
  if (badgeUpgrades) {
    badgeUpgrades.textContent = String(affordableUpgrades);
    badgeUpgrades.hidden = affordableUpgrades === 0;
  }

  const dailySummary = DailyArcade.getTodaySummary(game.daily);
  const remainingDailies = dailySummary.total - dailySummary.wins;
  if (opsArcadeVal) opsArcadeVal.textContent = dailySummary.wins + " / " + dailySummary.total;
  if (badgeArcade) {
    badgeArcade.textContent = String(remainingDailies);
    badgeArcade.hidden = remainingDailies === 0;
  }
}

// Buys one server if you have enough money
function buyServer(server) {
  const cost = getCost(server);

  if (game.money >= cost) {
    game.money = game.money - cost;
    game.owned[server.id] = getOwned(server) + 1;
    saveGame();
    updateScreen();
  }
}

// Saves the game in the browser
function saveGame() {
  game.lastSaved = Date.now();
  localStorage.setItem("uptime-save-v3", JSON.stringify(game));
}

// Loads the saved game and pays out the offline earnings
function loadGame() {
  const save = localStorage.getItem("uptime-save-v3");

  if (save !== null) {
    game = JSON.parse(save);

    // Saves from earlier phases don't have upgrades or daily data yet
    if (game.upgrades === undefined) {
      game.upgrades = [];
    }
    if (game.boostUntil === undefined) {
      game.boostUntil = 0;
    }
    if (!game.accent || game.accent === "amber") {
      game.accent = "ice";
    }
    game.daily = DailyArcade.syncToday(game.daily);

    let secondsAway = Math.floor((Date.now() - game.lastSaved) / 1000);
    if (secondsAway > maxOfflineSeconds) {
      secondsAway = maxOfflineSeconds;
    }

    const earned = secondsAway * getBaseIncome();

    if (earned > 0) {
      game.money = game.money + earned;
      offlineText.textContent = "You were away for " + secondsAway + " sec and earned " + formatNumber(earned) + " $";
      offlineCard.hidden = false;
    }
  }
}

// Deletes the save and starts from zero
function resetGame() {
  if (confirm("Really delete your progress?")) {
    localStorage.removeItem("uptime-save-v3");
    location.reload();
  }
}

// Runs every second: every server earns money
function tick() {
  game.money = game.money + getIncome();
  saveGame();
  updateScreen();
}

// The old phase 2 save doesn't fit the new structure anymore
localStorage.removeItem("uptime-save");

resetButton.addEventListener("click", resetGame);
offlineCard.addEventListener("click", function () {
  offlineCard.hidden = true;
});

createShop();
createUpgrades();
loadGame();
applyAccent(game.accent);

// Start interactive 3D Server Room
if (typeof ServerRoom3D !== "undefined") {
  ServerRoom3D.init("room-canvas", {
    getOwnedMap: function () { return game.owned; },
    onTap: function () {
      const clickGain = Math.max(1, Math.ceil(getIncome() * 0.5));
      game.money = game.money + clickGain;
      updateScreen();
      return "+" + formatNumber(clickGain) + " $";
    }
  });

  const camIn = document.getElementById("cam-in");
  const camOut = document.getElementById("cam-out");
  const camReset = document.getElementById("cam-reset");
  if (camIn) camIn.addEventListener("click", function () { ServerRoom3D.zoomBy(-1.8); });
  if (camOut) camOut.addEventListener("click", function () { ServerRoom3D.zoomBy(1.8); });
  if (camReset) camReset.addEventListener("click", function () { ServerRoom3D.resetCamera(); });
}

// Wire bottom navigation & quick cards
const navButtons = document.querySelectorAll ? document.querySelectorAll(".nav-btn") : [];
for (const btn of navButtons) {
  btn.addEventListener("click", function () {
    switchTab(btn.dataset.tab);
  });
}
const quickArcade = document.getElementById("quick-arcade");
if (quickArcade) {
  quickArcade.addEventListener("click", function () { switchTab("arcade"); });
}
const quickUpgrades = document.getElementById("quick-upgrades");
if (quickUpgrades) {
  quickUpgrades.addEventListener("click", function () { switchTab("upgrades"); });
}

if (exportSaveBtn) {
  exportSaveBtn.addEventListener("click", function () {
    saveGame();
    const raw = localStorage.getItem("uptime-save-v3") || "";
    prompt("Copy your save code:", raw);
  });
}
if (importSaveBtn) {
  importSaveBtn.addEventListener("click", function () {
    const raw = prompt("Paste your saved JSON code:");
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (typeof parsed.money !== "number" || !parsed.owned) {
        alert("That doesn't look like a valid UPTIME save.");
        return;
      }
      localStorage.setItem("uptime-save-v3", JSON.stringify(parsed));
      location.reload();
    } catch (e) {
      alert("Invalid JSON save code.");
    }
  });
}

DailyArcade.init({
  getDailyState: function () {
    return game.daily;
  },
  save: saveGame,
  onDailyWin: function (info) {
    const now = Date.now();
    const boostMinutes = info.allWon ? 90 : 30;
    const baseTime = Math.max(now, game.boostUntil || 0);
    game.boostUntil = baseTime + boostMinutes * 60 * 1000;

    const cashBonus = Math.max(25, Math.floor(getBaseIncome() * (info.allWon ? 300 : 60)));
    game.money = game.money + cashBonus;

    saveGame();
    updateScreen();

    if (info.allWon) {
      showRewardBanner("All 6 dailies cleared! +" + boostMinutes + "m " + info.multiplier + "x boost and +" + formatNumber(cashBonus) + " $!");
    } else {
      showRewardBanner("Daily win! +" + boostMinutes + "m " + info.multiplier + "x boost and +" + formatNumber(cashBonus) + " $!");
    }
  },
  onPracticeWin: function () {
    const cashBonus = Math.max(10, Math.floor(getBaseIncome() * 15));
    game.money = game.money + cashBonus;
    saveGame();
    updateScreen();
    showRewardBanner("Practice solved! +" + formatNumber(cashBonus) + " $ bonus");
  }
});

setInterval(tick, 1000);
updateScreen();
