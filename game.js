// All numbers of the game in one place
let game = {
  money: 0,
  servers: 1,
  incomePerServer: 1,
  serverCost: 10
};

// Elements from index.html
const moneyText = document.getElementById("money");
const incomeText = document.getElementById("income");
const serversText = document.getElementById("servers");
const buyButton = document.getElementById("buy-button");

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
    updateScreen();
  }
}

// Runs every second: every server earns money
function tick() {
  game.money = game.money + game.servers * game.incomePerServer;
  updateScreen();
}

buyButton.addEventListener("click", buyServer);
setInterval(tick, 1000);
updateScreen();
