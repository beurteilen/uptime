// All numbers of the game in one place
let game = {
  money: 0,
  servers: 1,
  incomePerServer: 1,
  serverCost: 10,
  lastSaved: Date.now()
};

// Elements from index.html
const moneyText = document.getElementById("money");
const incomeText = document.getElementById("income");
const serversText = document.getElementById("servers");
const buyButton = document.getElementById("buy-button");
const offlineCard = document.getElementById("offline-card");
const offlineText = document.getElementById("offline-text");
const resetButton = document.getElementById("reset-button");

// Saves the game in the browser
function saveGame() {
  game.lastSaved = Date.now();
  localStorage.setItem("uptime-save", JSON.stringify(game));
}

// Loads the saved game and pays out the offline earnings
function loadGame() {
  const save = localStorage.getItem("uptime-save");

  if (save !== null) {
    game = JSON.parse(save);

    const secondsAway = Math.floor((Date.now() - game.lastSaved) / 1000);
    const earned = secondsAway * game.servers * game.incomePerServer;

    if (earned > 0) {
      game.money = game.money + earned;
      offlineText.textContent = "You were away for " + secondsAway + " sec and earned " + earned + " $";
      offlineCard.hidden = false;
    }
  }
}

// Deletes the save and starts from zero
function resetGame() {
  if (confirm("Really delete your progress?")) {
    localStorage.removeItem("uptime-save");
    location.reload();
  }
}

// Shows the current numbers on the screen
function updateScreen() {
  const income = game.servers * game.incomePerServer;

  moneyText.textContent = game.money + " $";
  incomeText.textContent = "+" + income + " $ / sec";
  serversText.textContent = game.servers;
  buyButton.textContent = "Buy for " + game.serverCost + " $";

  // Button is grey when you don't have enough money
  buyButton.disabled = game.money < game.serverCost;
}

// Buys one server if you have enough money
function buyServer() {
  if (game.money >= game.serverCost) {
    game.money = game.money - game.serverCost;
    game.servers = game.servers + 1;
    saveGame();
    updateScreen();
  }
}

// Runs every second: every server earns money
function tick() {
  game.money = game.money + game.servers * game.incomePerServer;
  saveGame();
  updateScreen();
}

buyButton.addEventListener("click", buyServer);
resetButton.addEventListener("click", resetGame);
offlineCard.addEventListener("click", function () {
  offlineCard.hidden = true;
});

loadGame();
setInterval(tick, 1000);
updateScreen();
