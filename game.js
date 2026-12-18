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

// Every purchase makes the next one 15% more expensive
const costGrowth = 1.15;

// Offline earnings are paid for 8 hours max
const maxOfflineSeconds = 8 * 60 * 60;

// All numbers of the game in one place
let game = {
  money: 0,
  owned: { pi: 1 },
  lastSaved: Date.now()
};

// Elements from index.html
const moneyText = document.getElementById("money");
const incomeText = document.getElementById("income");
const shop = document.getElementById("shop");
const offlineCard = document.getElementById("offline-card");
const offlineText = document.getElementById("offline-text");
const resetButton = document.getElementById("reset-button");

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

// Total money per second from all servers
function getIncome() {
  let total = 0;
  for (const server of servers) {
    total = total + getOwned(server) * server.income;
  }
  return total;
}

// A server is visible if it's the first one or you own the one before it
function isUnlocked(index) {
  return index === 0 || getOwned(servers[index - 1]) > 0;
}

// Builds one card per server in the shop
function createShop() {
  for (let i = 0; i < servers.length; i++) {
    const server = servers[i];

    const card = document.createElement("section");
    card.className = "card shop-item";
    card.id = "card-" + server.id;
    card.innerHTML =
      '<div class="shop-text">' +
        '<p class="item-name">' + server.name + '</p>' +
        '<p class="item-info">+' + formatNumber(server.income) + ' $ / sec each</p>' +
        '<p class="item-owned" id="owned-' + server.id + '"></p>' +
      '</div>' +
      '<button id="buy-' + server.id + '"></button>';

    shop.appendChild(card);

    document.getElementById("buy-" + server.id).addEventListener("click", function () {
      buyServer(server);
    });
  }
}

// Shows the current numbers on the screen
function updateScreen() {
  moneyText.textContent = formatNumber(game.money) + " $";
  incomeText.textContent = "+" + formatNumber(getIncome()) + " $ / sec";

  for (let i = 0; i < servers.length; i++) {
    const server = servers[i];
    const cost = getCost(server);

    document.getElementById("card-" + server.id).hidden = !isUnlocked(i);
    document.getElementById("owned-" + server.id).textContent = "Owned: " + getOwned(server);

    const button = document.getElementById("buy-" + server.id);
    button.textContent = formatNumber(cost) + " $";
    button.disabled = game.money < cost;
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

    let secondsAway = Math.floor((Date.now() - game.lastSaved) / 1000);
    if (secondsAway > maxOfflineSeconds) {
      secondsAway = maxOfflineSeconds;
    }

    const earned = secondsAway * getIncome();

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
loadGame();
setInterval(tick, 1000);
updateScreen();
